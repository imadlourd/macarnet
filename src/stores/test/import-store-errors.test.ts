import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";

import * as readers from "@/modules/readers";
import * as splitter from "@/modules/splitter";
import { draft$, import$, importActions } from "@/stores/import-store";
import { recipesActions } from "@/stores/recipes-store";
import { fakeNative } from "@/test/deleted-files";

const boom = () => {
  throw new Error("reader exploded");
};

const spies: { mockRestore: () => void }[] = [];

beforeEach(() => {
  importActions.reset();
  recipesActions.reset();
  fakeNative.reset();
});

afterEach(() => {
  for (const spy of spies.splice(0)) spy.mockRestore();
});

describe("a reader that throws", () => {
  test("pasted text ends as noRecipe instead of throwing out of start", async () => {
    spies.push(spyOn(splitter, "splitText").mockImplementation(boom));

    await importActions.start("2 eggs\n1 cup flour\nMix well. Bake 20 minutes.");

    expect(import$.state.peek()).toBe("noRecipe");
    expect(import$.from.peek()).toBe("text");
    expect(draft$.peek()).toBeNull();
  });

  test("a page the WebView hands over ends as noRecipe instead of throwing out of the message handler", () => {
    spies.push(spyOn(readers, "readRecipePage").mockImplementation(boom));
    const originalFetch = globalThis.fetch;
    globalThis.fetch = Object.assign(() => Promise.resolve(new Response("", { status: 403 })), {
      preconnect: originalFetch.preconnect,
    });
    return importActions.start("https://example.com/pancakes").then(() => {
      globalThis.fetch = originalFetch;
      expect(import$.webViewUrl.peek()).toBe("https://example.com/pancakes");

      expect(() => importActions.pageLoaded("<html><body>real page</body></html>")).not.toThrow();

      expect(import$.state.peek()).toBe("noRecipe");
      expect(import$.from.peek()).toBe("web");
    });
  });
});
