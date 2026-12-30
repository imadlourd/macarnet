import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { readYouTubePage } from "@/modules/readers";

const fixture = readFileSync(`${import.meta.dir}/fixtures/youtube-watch.html`, "utf8");

const page = (assignment: string) => `<html><script>${assignment}</script></html>`;
const details = {
  videoDetails: {
    videoId: "abc123",
    title: "Soup { not a brace",
    shortDescription: 'Line "one" }\nIngredients: } {\\',
    thumbnail: {
      thumbnails: [
        { url: "https://i/small.jpg", width: 120, height: 90 },
        { url: "https://i/big.jpg", width: 1280, height: 720 },
        { url: "https://i/wide.jpg", width: 1920, height: 100 },
      ],
    },
  },
};
const json = JSON.stringify(details);

describe("readYouTubePage", () => {
  test("reads a real watch page", () => {
    const read = readYouTubePage(fixture);
    expect(read?.videoId).toBe("6ts4LbLwt6Q");
    expect(read?.title).toBe("Easy Shakshuka Recipe Without Onion | Healthy Tomato & Egg Skillet");
    expect(read?.description).toContain("🧾 Ingredients:");
    expect(read?.description).toContain(" • 2 tbsp olive oil");
    expect(read?.description).toContain("7. Serve immediately with bread.");
    expect(read?.thumbnail).toBe("https://i.ytimg.com/vi_webp/6ts4LbLwt6Q/maxresdefault.webp");
  });

  test("accepts the assignment forms and ignores braces inside strings", () => {
    for (const assignment of [
      `var ytInitialPlayerResponse = ${json};var x = 1;`,
      `ytInitialPlayerResponse = ${json}`,
      `window["ytInitialPlayerResponse"] = ${json};`,
    ]) {
      const read = readYouTubePage(page(assignment));
      expect(read?.title).toBe("Soup { not a brace");
      expect(read?.description).toBe('Line "one" }\nIngredients: } {\\');
      expect(read?.thumbnail).toBe("https://i/big.jpg");
    }
  });

  test("falls back to an empty thumbnail when there are none", () => {
    const bare = { videoDetails: { videoId: "a", title: "t", shortDescription: "d" } };
    expect(readYouTubePage(page(`var ytInitialPlayerResponse = ${JSON.stringify(bare)};`))).toEqual({
      videoId: "a",
      title: "t",
      description: "d",
      thumbnail: "",
    });
  });

  test("never throws, returns null on anything unexpected", () => {
    expect(readYouTubePage("")).toBeNull();
    expect(readYouTubePage("<html>nothing</html>")).toBeNull();
    expect(readYouTubePage(page("var ytInitialPlayerResponse = {"))).toBeNull();
    expect(readYouTubePage(page("var ytInitialPlayerResponse = {not json};"))).toBeNull();
    expect(readYouTubePage(page("var ytInitialPlayerResponse = null;"))).toBeNull();
    expect(readYouTubePage(page(`var ytInitialPlayerResponse = {"videoDetails":{"title":"x"}};`))).toBeNull();
    expect(readYouTubePage(page(`var ytInitialPlayerResponse = {"videoDetails":{"videoId":"a"}};`))).toBeNull();
  });
});
