// what: the clipboard text Home offers to import, and the fingerprint of the last one the person dismissed.
import { observable } from "@legendapp/state";

import { persist } from "@/lib/storage";
import { classifyLink } from "@/modules/readers";
import { looksLikeRecipe } from "@/modules/splitter";
import { hashText } from "@/utils/hash-text";
import { isRecord } from "@/utils/is-record";

interface ClipboardMemory {
  dismissedHash: string | null;
}

export const clipboardMemory$ = observable<ClipboardMemory>({ dismissedHash: null });
export const clipboardOffer$ = observable<string | null>(null);

export const migrateClipboardMemory = (stored: unknown): ClipboardMemory => ({
  dismissedHash: isRecord(stored) && typeof stored.dismissedHash === "string" ? stored.dismissedHash : null,
});

persist(clipboardMemory$, "clipboard", migrateClipboardMemory);

const LINK_KINDS_TO_OFFER = new Set(["youtube", "web"]);

export const isWorthOffering = (text: string): boolean => {
  if (looksLikeRecipe(text)) return true;
  const link = classifyLink(text);
  return link !== null && LINK_KINDS_TO_OFFER.has(link.kind);
};

const forget = () => {
  const offer = clipboardOffer$.peek();
  if (offer !== null) clipboardMemory$.dismissedHash.set(hashText(offer));
  clipboardOffer$.set(null);
};

export const clipboardActions = {
  // why: Android reads an empty clipboard until the window has focus, so an empty read changes nothing.
  consider: (text: string) => {
    if (text.trim() === "") return;
    const offer = isWorthOffering(text) && hashText(text) !== clipboardMemory$.dismissedHash.peek();
    clipboardOffer$.set(offer ? text : null);
  },

  dismiss: forget,

  // why: once used, the same clipboard text is not offered again.
  take: (): string | null => {
    const offer = clipboardOffer$.peek();
    forget();
    return offer;
  },
};
