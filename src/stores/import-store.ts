// what: the import in progress and its Draft, which the Check screen reads and edits; neither is persisted.
import { observable } from "@legendapp/state";

import { clipHtml, fetchPage, isBlockedPage } from "@/lib/fetch-page";
import { storePhoto } from "@/lib/photos";
import { TRANSCRIPT_BUDGET_MS } from "@/lib/transcript-script";
import { t } from "@/modules/lang";
import {
  classifyLink,
  metaContent,
  pageMainText,
  readRecipePage,
  readTranscriptAnswer,
  readYouTubePage,
  siteName,
  transcriptPageUrl,
  transcriptToText,
  type YouTubeVideo,
} from "@/modules/readers";
import { draftToRecipe, recipeToRows, type Recipe } from "@/modules/recipe";
import { looksLikeRecipe, splitText, type Draft } from "@/modules/splitter";
import { recipesActions } from "@/stores/recipes-store";
import { cloneJson } from "@/utils/clone-json";
import { newId } from "@/utils/new-id";

export type ImportState = "idle" | "working" | "ready" | "noRecipe" | "social" | "unavailable" | "failed";
export type ImportFrom = "web" | "youtube" | "text";

interface ImportStatus {
  state: ImportState;
  from: ImportFrom | null;
  // why: set while a blocked page loads in the hidden WebView.
  webViewUrl: string | null;
  // why: set while a video's transcript is read in the hidden WebView.
  transcriptUrl: string | null;
}

const idle = (): ImportStatus => ({ state: "idle", from: null, webViewUrl: null, transcriptUrl: null });

export const import$ = observable<ImportStatus>(idle());
export const draft$ = observable<Draft | null>(null);

export const checkUi$ = observable<{ editingRowId: string | null; menuRowId: string | null; saving: boolean }>({
  editingRowId: null,
  menuRowId: null,
  saving: false,
});

// why: the Draft as Edit or the Recipe editor opened it, so leaving with changes can ask first; null on Check.
const pristine$ = observable<string | null>(null);

export const readUnsavedEdits = (): boolean => {
  const pristine = pristine$.get();
  return pristine !== null && JSON.stringify(draft$.get()) !== pristine;
};

// why: each start gets a number, so the answer to an import the person has moved past is dropped.
let currentRun = 0;
let pendingPage: { run: number; url: string; kind: "web" | "youtube" } | null = null;
let lastInput: string | null = null;
let pendingTranscript: { run: number; url: string; video: YouTubeVideo } | null = null;
let transcriptTimer: ReturnType<typeof setTimeout> | null = null;
// why: set while the Draft edits a saved recipe, so Save keeps its id, photo, date and Next-time note.
let editing: Recipe | null = null;

// why: whatever a hidden WebView is still doing belongs to an import that has ended or moved on.
const stopWebViews = () => {
  pendingPage = null;
  if (transcriptTimer !== null) clearTimeout(transcriptTimer);
  transcriptTimer = null;
  pendingTranscript = null;
};

// why: an edit is written on every keystroke, so its spaces are trimmed here and an emptied line is dropped.
const cleanRows = (draft: Draft): Draft => ({
  ...draft,
  rows: draft.rows.map(row => ({ ...row, text: row.text.trim() })).filter(row => row.text !== ""),
});

const finish = (run: number, state: ImportState, from: ImportFrom, draft: Draft | null = null) => {
  if (run !== currentRun) return;
  stopWebViews();
  draft$.set(draft);
  import$.set({ state, from, webViewUrl: null, transcriptUrl: null });
};

const isUsable = (draft: Draft | null): draft is Draft => draft !== null && draft.rows.length > 0;

const finishUsable = (run: number, from: ImportFrom, draft: Draft | null) => {
  if (isUsable(draft)) finish(run, "ready", from, draft);
  else finish(run, "noRecipe", from);
};

const readWebPage = (html: string, url: string): Draft | null => {
  const fromData = readRecipePage(html, url);
  if (isUsable(fromData)) return fromData;
  const text = pageMainText(html);
  if (!looksLikeRecipe(text)) return null;
  const draft = splitText(text, { kind: "web", url, site: siteName(html, url) });
  const image = metaContent(html, "og:image");
  return {
    ...draft,
    title: metaContent(html, "og:title") ?? draft.title,
    imageUrl: image !== null && /^https?:\/\//i.test(image) ? image : null,
  };
};

const videoDraft = (video: YouTubeVideo, text: string, url: string, from: "description" | "transcript"): Draft => {
  const draft = splitText(text, { kind: "youtube", url, from });
  return { ...draft, title: video.title, imageUrl: video.thumbnail === "" ? null : video.thumbnail };
};

const startTranscript = (run: number, url: string, video: YouTubeVideo) => {
  stopWebViews();
  pendingTranscript = { run, url, video };
  transcriptTimer = setTimeout(() => finish(run, "noRecipe", "youtube"), TRANSCRIPT_BUDGET_MS);
  import$.assign({ webViewUrl: null, transcriptUrl: transcriptPageUrl(video.videoId) });
};

const readVideoPage = (run: number, html: string, url: string) => {
  const video = readYouTubePage(html);
  if (video === null) finish(run, "noRecipe", "youtube");
  else if (looksLikeRecipe(video.description))
    finish(run, "ready", "youtube", videoDraft(video, video.description, url, "description"));
  else startTranscript(run, url, video);
};

// why: a reader that throws must not escape an event handler (a fatal error in release) or leave Check spinning.
const guarded = (run: number, kind: ImportFrom, read: () => void) => {
  try {
    read();
  } catch {
    finish(run, "noRecipe", kind);
  }
};

const readPage = (run: number, kind: "web" | "youtube", html: string, url: string) => {
  guarded(run, kind, () =>
    kind === "youtube" ? readVideoPage(run, html, url) : finishUsable(run, kind, readWebPage(html, url))
  );
};

const hasRecipeRows = (draft: Draft): boolean =>
  draft.rows.some(row => row.kind === "ingredient" || row.kind === "step");

const readText = (run: number, text: string) => {
  guarded(run, "text", () => {
    finishUsable(run, "text", splitText(text, { kind: "text" }));
  });
};

// why: every way into the Draft starts a new run, so whatever the last one was still doing is dropped.
const beginRun = (): number => {
  const run = ++currentRun;
  stopWebViews();
  editing = null;
  pristine$.set(null);
  checkUi$.assign({ editingRowId: null, menuRowId: null, saving: false });
  return run;
};

const openDraft = (draft: Draft) => {
  lastInput = null;
  draft$.set(draft);
  pristine$.set(JSON.stringify(draft));
  import$.set({ state: "ready", from: "text", webViewUrl: null, transcriptUrl: null });
};

export const importActions = {
  start: async (input: string) => {
    const text = input.trim();
    if (text === "") return;
    const run = beginRun();
    lastInput = text;
    draft$.set(null);
    const link = looksLikeRecipe(text) ? null : classifyLink(text);
    if (link === null) {
      readText(run, text);
      return;
    }
    if (link.kind === "social") {
      finish(run, "social", "web");
      return;
    }
    import$.set({ state: "working", from: link.kind, webViewUrl: null, transcriptUrl: null });
    const result = await fetchPage(link.url);
    if (run !== currentRun) return;
    if (result.ok) readPage(run, link.kind, result.html, link.url);
    else if (result.reason === "network") finish(run, "failed", link.kind);
    else if (result.reason === "unavailable") finish(run, "unavailable", link.kind);
    else {
      pendingPage = { run, url: link.url, kind: link.kind };
      import$.webViewUrl.set(link.url);
    }
  },

  // why: a bot-check page is skipped because the real page loads after it in the same WebView.
  pageLoaded: (html: string) => {
    const page = pendingPage;
    if (page === null || page.run !== currentRun) return;
    const clipped = clipHtml(html);
    if (isBlockedPage(clipped)) return;
    readPage(page.run, page.kind, clipped, page.url);
  },

  pageFailed: () => {
    const page = pendingPage;
    if (page === null || page.run !== currentRun) return;
    finish(page.run, "failed", page.kind);
  },

  // why: the transcript script posts one answer; anything else on the channel is not for us.
  transcriptMessage: (data: string) => {
    const pending = pendingTranscript;
    if (pending === null || pending.run !== currentRun) return;
    const answer = readTranscriptAnswer(data);
    if (answer === null) return;
    if (__DEV__ && answer.type === "transcript-failed") console.info("transcript failed:", answer.reason);
    guarded(pending.run, "youtube", () => {
      const text = answer.type === "transcript" ? transcriptToText(answer.segments) : "";
      const draft = text === "" ? null : videoDraft(pending.video, text, pending.url, "transcript");
      if (draft !== null && hasRecipeRows(draft)) finish(pending.run, "ready", "youtube", draft);
      else finish(pending.run, "noRecipe", "youtube");
    });
  },

  transcriptFailed: () => {
    const pending = pendingTranscript;
    if (pending === null || pending.run !== currentRun) return;
    finish(pending.run, "noRecipe", "youtube");
  },

  // why: a saved recipe is edited as the same rows the Check screen shows, never re-split from text.
  edit: (recipe: Recipe) => {
    beginRun();
    editing = cloneJson(recipe);
    openDraft({
      title: recipe.title,
      rows: recipeToRows(recipe),
      servings: recipe.servings,
      prepMin: recipe.prepMin,
      cookMin: recipe.cookMin,
      totalMin: recipe.totalMin,
      tags: recipe.tags.slice(),
      imageUrl: recipe.photo,
      source: cloneJson(recipe.source),
    });
  },

  startTyping: () => {
    beginRun();
    openDraft(splitText("", { kind: "typed" }));
  },

  retry: async () => {
    if (lastInput !== null) await importActions.start(lastInput);
  },

  // why: null when the Check screen closed meanwhile (the Draft stays until it leaves, so it never flashes empty);
  save: async (): Promise<{ id: string; photoLost: boolean } | null> => {
    const started = draft$.peek();
    if (started === null || checkUi$.saving.peek()) return null;
    const run = currentRun;
    const base = editing;
    checkUi$.saving.set(true);
    try {
      const id = base?.id ?? newId();
      const photo = base === null ? await storePhoto(started.imageUrl) : base.photo;
      // why: edits made while the photo downloaded count, and the Recipe must not share objects with the store.
      const draft = cloneJson(run === currentRun ? (draft$.peek() ?? started) : started);
      const title = draft.title.trim() === "" ? t.check.untitled : draft.title.trim();
      const recipe = draftToRecipe(cleanRows({ ...draft, title }), id, base?.createdAt ?? new Date().toISOString());
      recipesActions.saveRecipe({ ...recipe, photo, nextTimeNote: base?.nextTimeNote ?? "" });
      if (run === currentRun) importActions.markClean();
      const photoLost = base === null && started.imageUrl !== null && photo === null;
      return run === currentRun ? { id, photoLost } : null;
    } catch (error) {
      checkUi$.saving.set(false);
      throw error;
    }
  },

  // why: what is in the Draft now counts as kept, after a save or when the person chose to leave it.
  markClean: () => {
    if (pristine$.peek() !== null) pristine$.set(JSON.stringify(draft$.peek()));
  },

  reset: () => {
    currentRun++;
    stopWebViews();
    editing = null;
    pristine$.set(null);
    lastInput = null;
    draft$.set(null);
    import$.set(idle());
    checkUi$.assign({ editingRowId: null, menuRowId: null, saving: false });
  },
};
