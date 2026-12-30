import { afterAll, beforeEach, describe, expect, jest, test } from "bun:test";
import { readFileSync } from "node:fs";

import { observe } from "@legendapp/state";

import type { FetchPageResult } from "@/lib/fetch-page";
import { TRANSCRIPT_BUDGET_MS } from "@/lib/transcript-script";
import { draftActions, readRowIdsKey, readRowKind, readRowText } from "@/stores/draft-rows";
import { draft$, import$, importActions, readUnsavedEdits } from "@/stores/import-store";
import { recipes$, recipesActions } from "@/stores/recipes-store";
import { deletedFiles, fakeNative } from "@/test/deleted-files";

const readerFixture = (name: string) =>
  readFileSync(`${import.meta.dir}/../../modules/readers/test/fixtures/${name}`, "utf8");
const jsonLdPage = readerFixture("plain-recipe.html");
const noRecipePage = readerFixture("no-recipe.html");
const youtubePage = readerFixture("youtube-watch.html");
const noDescriptionPage = youtubePage.replace(
  /"shortDescription":"(?:[^"\\]|\\.)*"/,
  '"shortDescription":"Thanks for watching!"'
);
const transcriptMessage = JSON.stringify({
  type: "transcript",
  segments: [
    { text: "[Music]", start: 0 },
    { text: "Today we make shakshuka. You need 4 eggs and a tin of tomatoes.", start: 2 },
    { text: "Simmer the tomatoes for ten minutes. Crack in four eggs.", start: 9 },
    { text: "Cover and cook until set.", start: 15 },
  ],
});
const caption = readFileSync(`${import.meta.dir}/../../modules/splitter/test/fixtures/whatsapp-caption.txt`, "utf8");

const fetched: string[] = [];
let answer: (url: string) => Promise<FetchPageResult> = () => Promise.resolve({ ok: false, reason: "network" });

// why: the real fetchPage runs against a fake network, so its status and bot-check handling are part of each test.
const asResponse = async (result: FetchPageResult): Promise<Response> => {
  if (result.ok) return new Response(result.html, { status: 200 });
  if (result.reason === "blocked") return new Response("", { status: 403 });
  if (result.reason === "unavailable") return new Response("gone", { status: 404 });
  throw new TypeError("offline");
};

const hrefOf = (url: string | URL | Request): string => {
  if (typeof url === "string") return url;
  return url instanceof URL ? url.href : url.url;
};

const realFetch = globalThis.fetch;
globalThis.fetch = Object.assign(
  async (url: string | URL | Request) => {
    const href = hrefOf(url);
    fetched.push(href);
    return asResponse(await answer(href));
  },
  { preconnect: realFetch.preconnect }
);
afterAll(() => {
  globalThis.fetch = realFetch;
});

const page = (html: string) => () => Promise.resolve<FetchPageResult>({ ok: true, html });
const fails = (reason: "blocked" | "network" | "unavailable") => () =>
  Promise.resolve<FetchPageResult>({ ok: false, reason });

const mainTextPage = `<html><head><title>Lemon chicken</title><meta property="og:image" content="https://img.example/chicken.jpg"></head>
<body><nav>Home</nav><article>${caption
  .split("\n")
  .map(line => `<p>${line}</p>`)
  .join("")}</article></body></html>`;

beforeEach(() => {
  fetched.length = 0;
  answer = fails("network");
  importActions.reset();
  recipesActions.reset();
  fakeNative.reset();
});

describe("a website link", () => {
  test("a page with recipe data goes to the Check screen with its rows", async () => {
    answer = page(jsonLdPage);
    await importActions.start("Look at this https://example.com/pancakes");

    expect(fetched).toEqual(["https://example.com/pancakes"]);
    expect(import$.state.peek()).toBe("ready");
    const draft = draft$.peek();
    expect(draft?.title).toBe("Fluffy Pancakes");
    expect(draft?.source).toEqual({ kind: "web", url: "https://example.com/pancakes", site: "example.com" });
    expect(draft?.rows.filter(row => row.kind === "unsure")).toEqual([]);
  });

  test("a page without recipe data falls back to the page's main text", async () => {
    answer = page(mainTextPage);
    await importActions.start("https://blog.example/lemon-chicken");

    expect(import$.state.peek()).toBe("ready");
    const draft = draft$.peek();
    expect(draft?.source).toEqual({ kind: "web", url: "https://blog.example/lemon-chicken", site: "blog.example" });
    expect(draft?.imageUrl).toBe("https://img.example/chicken.jpg");
    expect(draft?.rows.some(row => row.kind === "ingredient" && row.text === "500 g chicken thighs")).toBe(true);
  });

  test("a page with no recipe at all says so", async () => {
    answer = page(noRecipePage);
    await importActions.start("https://example.com/news");

    expect(import$.state.peek()).toBe("noRecipe");
    expect(import$.from.peek()).toBe("web");
    expect(draft$.peek()).toBeNull();
  });

  test("a blocked page is handed to the hidden WebView, and its HTML is read the same way", async () => {
    answer = fails("blocked");
    await importActions.start("https://example.com/pancakes");

    expect(import$.state.peek()).toBe("working");
    expect(import$.webViewUrl.peek()).toBe("https://example.com/pancakes");

    importActions.pageLoaded("<html><head><title>Just a moment...</title></head></html>");
    expect(import$.state.peek()).toBe("working");

    importActions.pageLoaded(jsonLdPage);
    expect(import$.state.peek()).toBe("ready");
    expect(import$.webViewUrl.peek()).toBeNull();
    expect(draft$.peek()?.title).toBe("Fluffy Pancakes");
  });

  test("a WebView that gives up ends in failed", async () => {
    answer = fails("blocked");
    await importActions.start("https://example.com/pancakes");
    importActions.pageFailed();

    expect(import$.state.peek()).toBe("failed");
    expect(import$.webViewUrl.peek()).toBeNull();
  });

  test("a page that answers with an error says it could not be opened", async () => {
    answer = fails("unavailable");
    await importActions.start("https://example.com/gone");

    expect(import$.state.peek()).toBe("unavailable");
    expect(import$.webViewUrl.peek()).toBeNull();
  });

  test("no network ends in failed without a WebView", async () => {
    await importActions.start("https://example.com/pancakes");

    expect(import$.state.peek()).toBe("failed");
    expect(import$.webViewUrl.peek()).toBeNull();
  });
});

describe("a YouTube link", () => {
  test("a description with a recipe goes to the Check screen with the video's title and thumbnail", async () => {
    answer = page(youtubePage);
    await importActions.start("https://youtu.be/abc123");

    expect(import$.state.peek()).toBe("ready");
    const draft = draft$.peek();
    expect(draft?.title).toBe("Easy Shakshuka Recipe Without Onion | Healthy Tomato & Egg Skillet");
    expect(draft?.source).toEqual({ kind: "youtube", url: "https://youtu.be/abc123", from: "description" });
    expect(draft?.imageUrl?.startsWith("https://")).toBe(true);
    expect(draft?.rows.some(row => row.kind === "ingredient")).toBe(true);
  });

  test("a video without a written recipe tries its transcript in the hidden WebView", async () => {
    answer = page(noDescriptionPage);
    await importActions.start("https://www.youtube.com/watch?v=abc123");

    expect(import$.state.peek()).toBe("working");
    expect(import$.transcriptUrl.peek()).toBe("https://www.youtube.com/watch?v=6ts4LbLwt6Q&app=desktop");
    expect(import$.webViewUrl.peek()).toBeNull();
  });

  test("a transcript with a recipe goes to the Check screen, marked as from the transcript", async () => {
    answer = page(noDescriptionPage);
    await importActions.start("https://youtu.be/abc123");
    importActions.transcriptMessage(transcriptMessage);

    expect(import$.state.peek()).toBe("ready");
    expect(import$.transcriptUrl.peek()).toBeNull();
    const draft = draft$.peek();
    expect(draft?.source).toEqual({ kind: "youtube", url: "https://youtu.be/abc123", from: "transcript" });
    expect(draft?.title).toBe("Easy Shakshuka Recipe Without Onion | Healthy Tomato & Egg Skillet");
    expect(draft?.imageUrl?.startsWith("https://")).toBe(true);
    expect(draft?.rows.some(row => row.kind === "step" && row.text === "Crack in four eggs.")).toBe(true);
  });

  test("a transcript the page could not read says the video has no written recipe", async () => {
    answer = page(noDescriptionPage);
    await importActions.start("https://youtu.be/abc123");
    importActions.transcriptMessage(JSON.stringify({ type: "transcript-failed", reason: "no-button" }));

    expect(import$.state.peek()).toBe("noRecipe");
    expect(import$.from.peek()).toBe("youtube");
    expect(import$.transcriptUrl.peek()).toBeNull();
  });

  test("a transcript of nothing but sounds says so too", async () => {
    answer = page(noDescriptionPage);
    await importActions.start("https://youtu.be/abc123");
    importActions.transcriptMessage(JSON.stringify({ type: "transcript", segments: [{ text: "[Music]" }] }));

    expect(import$.state.peek()).toBe("noRecipe");
  });

  test("a message that is not a transcript answer is ignored", async () => {
    answer = page(noDescriptionPage);
    await importActions.start("https://youtu.be/abc123");
    importActions.transcriptMessage("<html></html>");
    importActions.transcriptMessage(JSON.stringify({ type: "transcript", segments: "nope" }));

    expect(import$.state.peek()).toBe("working");
  });

  test("a transcript that runs past its budget is given up quietly", async () => {
    answer = page(noDescriptionPage);
    jest.useFakeTimers();
    try {
      await importActions.start("https://youtu.be/abc123");
      jest.advanceTimersByTime(TRANSCRIPT_BUDGET_MS - 1);
      expect(import$.state.peek()).toBe("working");
      jest.advanceTimersByTime(1);
    } finally {
      jest.useRealTimers();
    }

    expect(import$.state.peek()).toBe("noRecipe");
    expect(import$.transcriptUrl.peek()).toBeNull();
    importActions.transcriptMessage(transcriptMessage);
    expect(import$.state.peek()).toBe("noRecipe");
  });

  test("a watch page without player data says so", async () => {
    answer = page(noRecipePage);
    await importActions.start("https://www.youtube.com/shorts/abc123");

    expect(import$.state.peek()).toBe("noRecipe");
    expect(import$.from.peek()).toBe("youtube");
  });
});

describe("social links and text", () => {
  test("a social link asks for the caption without fetching", async () => {
    await importActions.start("https://www.instagram.com/reel/xyz/");

    expect(fetched).toEqual([]);
    expect(import$.state.peek()).toBe("social");
  });

  test("a caption that carries a social link is read as text", async () => {
    await importActions.start(`${caption}\nhttps://www.instagram.com/reel/xyz/`);

    expect(fetched).toEqual([]);
    expect(import$.state.peek()).toBe("ready");
    expect(draft$.peek()?.source).toEqual({ kind: "text" });
    expect(draft$.peek()?.title).toBe("Quick lemon chicken");
  });

  test("pasted text without a link is split straight away", async () => {
    await importActions.start(caption);

    expect(fetched).toEqual([]);
    expect(import$.state.peek()).toBe("ready");
    expect(draft$.peek()?.source).toEqual({ kind: "text" });
  });

  test("blank input changes nothing", async () => {
    await importActions.start("   \n ");

    expect(import$.state.peek()).toBe("idle");
    expect(draft$.peek()).toBeNull();
  });
});

describe("overlapping imports", () => {
  test("a slow earlier import never overwrites a later one", async () => {
    let release: (value: FetchPageResult) => void = () => undefined;
    answer = () =>
      new Promise(resolve => {
        release = resolve;
      });
    const slow = importActions.start("https://example.com/pancakes");
    await importActions.start(caption);
    release({ ok: true, html: noRecipePage });
    await slow;

    expect(import$.state.peek()).toBe("ready");
    expect(draft$.peek()?.source).toEqual({ kind: "text" });
  });

  test("a transcript from an earlier import is ignored", async () => {
    answer = page(noDescriptionPage);
    await importActions.start("https://youtu.be/abc123");
    await importActions.start(caption);
    importActions.transcriptMessage(transcriptMessage);

    expect(import$.state.peek()).toBe("ready");
    expect(draft$.peek()?.source).toEqual({ kind: "text" });
  });

  test("leaving the import cancels its transcript", async () => {
    answer = page(noDescriptionPage);
    await importActions.start("https://youtu.be/abc123");
    importActions.reset();
    importActions.transcriptMessage(transcriptMessage);

    expect(import$.state.peek()).toBe("idle");
    expect(import$.transcriptUrl.peek()).toBeNull();
    expect(draft$.peek()).toBeNull();
  });

  test("a WebView page from an earlier import is ignored", async () => {
    answer = fails("blocked");
    await importActions.start("https://example.com/pancakes");
    await importActions.start(caption);
    importActions.pageLoaded(noRecipePage);

    expect(import$.state.peek()).toBe("ready");
    expect(draft$.peek()?.source).toEqual({ kind: "text" });
  });
});

describe("editing the draft", () => {
  test("a new label pins the row, text edits and deletes apply by id", async () => {
    await importActions.start(caption);
    const [first, second] = draft$.peek()?.rows ?? [];

    draftActions.setKind(first?.id ?? "", "section");
    draftActions.setText(second?.id ?? "", "600 g chicken thighs");
    draftActions.setTitle("Lemon chicken");

    const rows = draft$.peek()?.rows ?? [];
    expect(rows[0]).toEqual({ id: first?.id ?? "", kind: "section", text: first?.text ?? "", pinned: true });
    expect(rows[1]?.text).toBe("600 g chicken thighs");
    expect(draft$.peek()?.title).toBe("Lemon chicken");

    draftActions.deleteRow(first?.id ?? "");
    expect(draft$.peek()?.rows.map(row => row.id)).not.toContain(first?.id);
  });
});

describe("retrying", () => {
  test("try again repeats the last import", async () => {
    await importActions.start("https://example.com/pancakes");
    expect(import$.state.peek()).toBe("failed");

    answer = page(jsonLdPage);
    await importActions.retry();

    expect(fetched).toEqual(["https://example.com/pancakes", "https://example.com/pancakes"]);
    expect(import$.state.peek()).toBe("ready");
  });
});

describe("saving", () => {
  test("saves the Recipe without unsure rows, with its photo stored on the phone", async () => {
    answer = page(jsonLdPage);
    await importActions.start("https://example.com/pancakes");
    const firstRow = draft$.peek()?.rows[0]?.id ?? "";
    draftActions.setKind(firstRow, "unsure");
    draftActions.setTitle("  ");

    const id = (await importActions.save())?.id;

    const saved = recipes$.byId.peek()[id ?? ""];
    expect(saved?.title).toBe("Untitled recipe");
    expect(saved?.photo?.startsWith("file:///data/document/photos/")).toBe(true);
    expect(fakeNative.downloaded[0]?.startsWith("https://img.example/pancakes.jpg ->")).toBe(true);
    expect(saved?.ingredients.flatMap(section => section.items).map(item => item.id)).not.toContain(firstRow);
    expect(saved?.source).toEqual({ kind: "web", url: "https://example.com/pancakes", site: "example.com" });
  });

  test("the Check screen keeps its Draft while the saved recipe opens", async () => {
    await importActions.start(caption);
    await importActions.save();

    expect(import$.state.peek()).toBe("ready");
    expect(draft$.peek()).not.toBeNull();
  });

  test("an edit still being typed is saved, trimmed, and an emptied line is dropped", async () => {
    await importActions.start(caption);
    const [first, second] = draft$.peek()?.rows ?? [];
    draftActions.editRow(second?.id ?? "");
    draftActions.setText(second?.id ?? "", "  600 g chicken thighs ");
    draftActions.setText(first?.id ?? "", "   ");

    const id = (await importActions.save())?.id;

    const saved = recipes$.byId.peek()[id ?? ""];
    const raws = saved?.ingredients.flatMap(section => section.items).map(item => item.raw) ?? [];
    expect(raws).toContain("600 g chicken thighs");
    expect(saved?.ingredients.flatMap(section => section.items).map(item => item.id)).not.toContain(first?.id);
    expect(saved?.steps.flatMap(section => section.items).map(item => item.id)).not.toContain(first?.id);
  });

  test("a stalled photo download saves without the photo after 20 seconds", async () => {
    answer = page(jsonLdPage);
    await importActions.start("https://example.com/pancakes");
    fakeNative.hangDownload = true;
    jest.useFakeTimers();
    try {
      const saving = importActions.save();
      jest.advanceTimersByTime(20_000);
      const result = await saving;

      expect(result?.photoLost).toBe(true);
      expect(recipes$.byId.peek()[result?.id ?? ""]?.photo).toBeNull();
      expect(recipes$.byId.peek()[result?.id ?? ""]?.title).toBe("Fluffy Pancakes");
    } finally {
      jest.useRealTimers();
    }
  });

  test("a photo that arrives after the save gave up on it is deleted", async () => {
    answer = page(jsonLdPage);
    await importActions.start("https://example.com/pancakes");
    fakeNative.hangDownload = true;
    jest.useFakeTimers();
    try {
      const saving = importActions.save();
      jest.advanceTimersByTime(20_000);
      await saving;
    } finally {
      jest.useRealTimers();
    }

    fakeNative.finishDownload?.();
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(deletedFiles.some(uri => uri.startsWith("file:///data/document/photos/"))).toBe(true);
  });

  test("an edit made while the photo downloads is saved", async () => {
    answer = page(jsonLdPage);
    await importActions.start("https://example.com/pancakes");
    const rowId = draft$.peek()?.rows[0]?.id ?? "";
    fakeNative.hangDownload = true;
    const saving = importActions.save();
    draftActions.setText(rowId, "250 g flour");
    fakeNative.finishDownload?.();
    const id = (await saving)?.id;

    const saved = recipes$.byId.peek()[id ?? ""];
    const raws = saved?.ingredients.flatMap(section => section.items).map(item => item.raw);
    expect(raws).toContain("250 g flour");
  });

  test("a save that outlives its Check screen keeps the recipe but opens nothing", async () => {
    answer = page(jsonLdPage);
    await importActions.start("https://example.com/pancakes");
    fakeNative.hangDownload = true;
    jest.useFakeTimers();
    try {
      const saving = importActions.save();
      importActions.reset();
      jest.advanceTimersByTime(20_000);

      expect(await saving).toBeNull();
      expect(Object.values(recipes$.byId.peek()).map(recipe => recipe.title)).toEqual(["Fluffy Pancakes"]);
    } finally {
      jest.useRealTimers();
    }
  });

  test("a photo that cannot be stored does not stop the save", async () => {
    answer = page(jsonLdPage);
    await importActions.start("https://example.com/pancakes");
    fakeNative.failSave = true;

    const result = await importActions.save();

    expect(result?.photoLost).toBe(true);
    const id = result?.id;
    expect(recipes$.byId.peek()[id ?? ""]?.photo).toBeNull();
    expect(recipes$.byId.peek()[id ?? ""]?.title).toBe("Fluffy Pancakes");
  });

  test("nothing to save returns null", async () => {
    expect(await importActions.save()).toBeNull();
  });
});

describe("what the Check screen subscribes to", () => {
  test("typing in a row re-runs neither the list's ids nor another row, only that row's text", async () => {
    await importActions.start(caption);
    const [first, second] = draft$.peek()?.rows ?? [];
    const runs = { ids: 0, firstText: 0, secondText: 0 };
    const stops = [
      observe(() => {
        readRowIdsKey();
        runs.ids++;
      }),
      observe(() => {
        readRowText(first?.id ?? "");
        runs.firstText++;
      }),
      observe(() => {
        readRowText(second?.id ?? "");
        runs.secondText++;
      }),
    ];

    draftActions.setText(second?.id ?? "", "600 g chicken thighs");
    draftActions.setText(second?.id ?? "", "700 g chicken thighs");

    expect(runs).toEqual({ ids: 1, firstText: 1, secondText: 3 });
    expect(readRowText(second?.id ?? "")).toBe("700 g chicken thighs");
    for (const stop of stops) stop();
  });

  test("the list's ids follow deletes, and each row reads its own kind", async () => {
    await importActions.start(caption);
    const [first, second] = draft$.peek()?.rows ?? [];
    const before = readRowIdsKey();

    draftActions.setKind(second?.id ?? "", "section");
    expect(readRowIdsKey()).toBe(before);
    expect(readRowKind(second?.id ?? "")).toBe("section");

    draftActions.deleteRow(first?.id ?? "");
    expect(readRowIdsKey().split("\n")).not.toContain(first?.id);
    expect(readRowText(first?.id ?? "")).toBe("");
  });
});

const savedRecipe = async () => {
  answer = page(jsonLdPage);
  await importActions.start("https://example.com/pancakes");
  const id = (await importActions.save())?.id ?? "";
  importActions.reset();
  const recipe = recipes$.byId.peek()[id];
  if (recipe === undefined) throw new Error("no recipe saved");
  recipesActions.saveRecipe({ ...recipe, nextTimeNote: "Less sugar", tags: ["Breakfast"] });
  return recipes$.byId.peek()[id] ?? recipe;
};

describe("editing a saved recipe", () => {
  test("opens its rows pinned, and Save keeps its id, photo, date, note and tags", async () => {
    const recipe = await savedRecipe();
    const downloads = fakeNative.downloaded.length;
    importActions.edit(recipe);

    expect(import$.state.peek()).toBe("ready");
    expect(draft$.peek()?.title).toBe(recipe.title);
    expect(draft$.peek()?.rows.every(row => row.pinned)).toBe(true);

    const first = draft$.peek()?.rows[0];
    draftActions.setKind(first?.id ?? "", "step");
    const result = await importActions.save();

    expect(result).toEqual({ id: recipe.id, photoLost: false });
    const saved = recipes$.byId.peek()[recipe.id];
    expect(saved?.photo).toBe(recipe.photo);
    expect(saved?.createdAt).toBe(recipe.createdAt);
    expect(saved?.nextTimeNote).toBe("Less sugar");
    expect(saved?.tags).toEqual(["Breakfast"]);
    expect(saved?.steps[0]?.items.map(step => step.id)).toContain(first?.id);
    expect(fakeNative.downloaded.length).toBe(downloads);
    expect(Object.keys(recipes$.byId.peek())).toEqual([recipe.id]);
  });

  test("a pinned label survives a save and opening the editor again", async () => {
    const recipe = await savedRecipe();
    importActions.edit(recipe);
    const first = draft$.peek()?.rows[0];
    draftActions.setKind(first?.id ?? "", "step");
    await importActions.save();
    importActions.reset();

    importActions.edit(recipes$.byId.peek()[recipe.id] ?? recipe);
    expect(draft$.peek()?.rows.find(row => row.id === first?.id)?.kind).toBe("step");
  });

  test("a new row is added at the end and opened for typing", async () => {
    importActions.edit(await savedRecipe());
    const id = draftActions.addRow();

    expect(draft$.peek()?.rows.at(-1)).toEqual({ id, kind: "ingredient", text: "", pinned: true });
    expect(readRowIdsKey().split("\n").at(-1)).toBe(id);
  });
});

describe("typing a recipe", () => {
  test("rows follow the text box, and a label the person fixed is not re-guessed", async () => {
    importActions.startTyping();
    expect(import$.state.peek()).toBe("ready");
    expect(draft$.peek()?.source).toEqual({ kind: "typed" });

    draftActions.typeText("Lemon cake\n200 g flour\n2 eggs");
    expect(draft$.peek()?.title).toBe("Lemon cake");
    const eggs = draft$.peek()?.rows.find(row => row.text === "2 eggs");
    expect(eggs?.kind).toBe("ingredient");

    draftActions.setKind(eggs?.id ?? "", "step");
    draftActions.typeText("Lemon cake\n200 g flour\n2 eggs\n100 g sugar");

    const rows = draft$.peek()?.rows ?? [];
    expect(rows.find(row => row.id === eggs?.id)?.kind).toBe("step");
    expect(rows.map(row => row.text)).toEqual(["200 g flour", "2 eggs", "100 g sugar"]);
  });

  test("a picked photo is stored on the phone when saved", async () => {
    importActions.startTyping();
    draftActions.typeText("Lemon cake\n200 g flour\n2 eggs\nMix and bake.");
    draftActions.setPhoto("file:///cache/ImagePicker/pick.jpg");

    const result = await importActions.save();
    const id = result?.id;

    expect(result?.photoLost).toBe(false);
    expect(recipes$.byId.peek()[id ?? ""]?.photo?.startsWith("file:///data/document/photos/")).toBe(true);
    expect(fakeNative.downloaded).toEqual([]);
  });
});

describe("unsaved edits", () => {
  test("an opened recipe is clean until something changes, and clean again once saved", async () => {
    const recipe = await savedRecipe();
    importActions.edit(recipe);
    expect(readUnsavedEdits()).toBe(false);

    draftActions.setTitle("Better pancakes");
    expect(readUnsavedEdits()).toBe(true);

    await importActions.save();
    expect(readUnsavedEdits()).toBe(false);
  });

  test("typing makes the editor dirty; leaving anyway clears it", () => {
    importActions.startTyping();
    expect(readUnsavedEdits()).toBe(false);
    draftActions.typeText("Toast\n2 slices bread");
    expect(readUnsavedEdits()).toBe(true);

    importActions.markClean();
    expect(readUnsavedEdits()).toBe(false);
  });

  test("an import on the Check screen never asks", async () => {
    await importActions.start(caption);
    draftActions.setTitle("Lemon chicken");
    expect(readUnsavedEdits()).toBe(false);
  });
});
