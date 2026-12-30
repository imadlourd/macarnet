import { describe, expect, test } from "bun:test";

import { classifyLink } from "@/modules/readers";

describe("classifyLink", () => {
  test("recognises YouTube videos", () => {
    expect(classifyLink("https://youtu.be/abc123")).toEqual({ url: "https://youtu.be/abc123", kind: "youtube" });
    expect(classifyLink("https://www.youtube.com/watch?v=abc123&t=4")?.kind).toBe("youtube");
    expect(classifyLink("https://youtube.com/shorts/abc123")?.kind).toBe("youtube");
    expect(classifyLink("https://m.youtube.com/watch?v=abc123")?.kind).toBe("youtube");
  });

  test("a YouTube host without a video is a web page", () => {
    expect(classifyLink("https://www.youtube.com/@somechannel")?.kind).toBe("web");
    expect(classifyLink("https://youtu.be/")?.kind).toBe("web");
  });

  test("recognises social links", () => {
    for (const url of [
      "https://www.instagram.com/p/xyz/",
      "https://tiktok.com/@a/video/1",
      "https://vm.tiktok.com/ZM123/",
      "https://vt.tiktok.com/ZS123/",
      "https://www.facebook.com/share/r/abc",
      "https://fb.watch/abc",
      "https://x.com/a/status/1",
      "https://twitter.com/a/status/1",
      "https://pin.it/abc",
      "https://www.pinterest.com/pin/1/",
    ]) {
      expect(classifyLink(url)?.kind).toBe("social");
    }
  });

  test("everything else is web, matched on hostname only", () => {
    expect(classifyLink("https://www.bbcgoodfood.com/recipes/x")?.kind).toBe("web");
    expect(classifyLink("https://site.com/instagram.com/x")?.kind).toBe("web");
    expect(classifyLink("https://notinstagram.com/x")?.kind).toBe("web");
    expect(classifyLink("https://site.com/?u=https://youtu.be/abc123")?.kind).toBe("web");
  });

  test("returns null without a link", () => {
    expect(classifyLink("hello")).toBeNull();
    expect(classifyLink("")).toBeNull();
    expect(classifyLink("ftp://x.com/a")).toBeNull();
  });

  test("pulls the link out of shared text and keeps the query", () => {
    expect(classifyLink("Shakshuka https://site.com/x?utm=1")).toEqual({
      url: "https://site.com/x?utm=1",
      kind: "web",
    });
    expect(classifyLink("first http://a.com/1 then https://b.com/2")?.url).toBe("http://a.com/1");
  });

  test("trims trailing punctuation and unmatched closing brackets", () => {
    expect(classifyLink("see https://site.com/x).")?.url).toBe("https://site.com/x");
    expect(classifyLink("(https://site.com/x)")?.url).toBe("https://site.com/x");
    expect(classifyLink('"https://site.com/x?a=1",')?.url).toBe("https://site.com/x?a=1");
    expect(classifyLink("wow https://site.com/x!?")?.url).toBe("https://site.com/x");
    expect(classifyLink("https://en.wikipedia.org/wiki/Dish_(food)")?.url).toBe(
      "https://en.wikipedia.org/wiki/Dish_(food)"
    );
  });
});
