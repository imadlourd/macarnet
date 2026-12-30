import { beforeEach, describe, expect, test } from "bun:test";

import { clipboardActions, clipboardMemory$, clipboardOffer$ } from "@/stores/clipboard-store";

const recipe = "Pancakes\n200 g flour\n300 ml milk\n1 egg\nWhisk and fry.";

beforeEach(() => {
  clipboardMemory$.set({ dismissedHash: null });
  clipboardOffer$.set(null);
});

describe("the Paste this recipe banner", () => {
  test("offers recipe-like text and recipe or video links, not social links or chat", () => {
    clipboardActions.consider(recipe);
    expect(clipboardOffer$.peek()).toBe(recipe);

    clipboardActions.consider("https://www.bbcgoodfood.com/recipes/pancakes");
    expect(clipboardOffer$.peek()).toBe("https://www.bbcgoodfood.com/recipes/pancakes");

    clipboardActions.consider("https://youtu.be/abc");
    expect(clipboardOffer$.peek()).toBe("https://youtu.be/abc");

    clipboardActions.consider("https://www.instagram.com/reel/xyz/");
    expect(clipboardOffer$.peek()).toBeNull();

    clipboardActions.consider("see you at 8");
    expect(clipboardOffer$.peek()).toBeNull();
  });

  test("an empty read keeps the current offer", () => {
    clipboardActions.consider(recipe);
    clipboardActions.consider("");

    expect(clipboardOffer$.peek()).toBe(recipe);
  });

  test("a dismissed text stays hidden, and a different one is offered again", () => {
    clipboardActions.consider(recipe);
    clipboardActions.dismiss();
    expect(clipboardOffer$.peek()).toBeNull();

    clipboardActions.consider(recipe);
    expect(clipboardOffer$.peek()).toBeNull();
    expect(clipboardMemory$.dismissedHash.peek()).not.toContain("flour");

    clipboardActions.consider(`${recipe}\nServe hot.`);
    expect(clipboardOffer$.peek()).not.toBeNull();
  });

  test("taking the offer hands back the text and does not offer it again", () => {
    clipboardActions.consider(recipe);
    expect(clipboardActions.take()).toBe(recipe);

    clipboardActions.consider(recipe);
    expect(clipboardOffer$.peek()).toBeNull();
  });
});
