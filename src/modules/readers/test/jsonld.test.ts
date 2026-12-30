import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { decodeEntities, pageMainText, parseIsoDuration, readRecipePage } from "@/modules/readers";

const fixture = (name: string) => readFileSync(`${import.meta.dir}/fixtures/${name}`, "utf8");

describe("parseIsoDuration", () => {
  test("reads hours, minutes, days and seconds", () => {
    expect(parseIsoDuration("PT1H10M")).toBe(70);
    expect(parseIsoDuration("PT45M")).toBe(45);
    expect(parseIsoDuration("P0DT2H")).toBe(120);
    expect(parseIsoDuration("PT90S")).toBe(2);
    expect(parseIsoDuration("")).toBeNull();
    expect(parseIsoDuration("soon")).toBeNull();
  });
});

describe("decodeEntities", () => {
  test("decodes typographic entities", () => {
    expect(decodeEntities("&lsquo;a&rsquo; &ldquo;b&rdquo; 1&ndash;2 &mdash; wait&hellip;")).toBe(
      "\u2018a\u2019 \u201cb\u201d 1\u20132 \u2014 wait\u2026"
    );
  });

  test("decodes named and numeric entities", () => {
    expect(decodeEntities("a &amp; b &lt;c&gt; &quot;d&quot; it&#39;s &apos;x&apos;")).toBe(`a & b <c> "d" it's 'x'`);
    expect(decodeEntities("&frac12; cup 180&deg;C&nbsp;oven &#x1F600; &#65;")).toBe(
      "½ cup 180°C\u00a0oven \u{1F600} A"
    );
  });
});

describe("readRecipePage", () => {
  test("reads a Recipe from an @graph with HowToSections", () => {
    const draft = readRecipePage(
      fixture("graph-howtosection.html"),
      "https://www.spiceandtable.example/chicken-curry/"
    );
    expect(draft).not.toBeNull();
    if (!draft) return;
    expect(draft.title).toBe("Weeknight Chicken Curry");
    expect(draft.servings).toBe(6);
    expect(draft.prepMin).toBe(20);
    expect(draft.cookMin).toBe(50);
    expect(draft.totalMin).toBe(70);
    expect(draft.imageUrl).toBe("https://img.example/curry-1200.jpg");
    expect(draft.tags).toEqual(["Dinner", "Curry"]);
    expect(draft.source).toEqual({
      kind: "web",
      url: "https://www.spiceandtable.example/chicken-curry/",
      site: "Spice & Table",
    });
    expect(draft.rows.map(row => row.kind)).toEqual([
      "ingredient",
      "ingredient",
      "ingredient",
      "ingredient",
      "section",
      "step",
      "step",
      "section",
      "step",
      "step",
    ]);
    expect(draft.rows.filter(row => row.kind === "section").map(row => row.text)).toEqual(["Make the base", "Finish"]);
    expect(draft.rows[4 + 1]?.text).toBe("Fry the onion until soft.");
    expect(new Set(draft.rows.map(row => row.id)).size).toBe(draft.rows.length);
    expect(draft.rows.some(row => row.kind === "unsure")).toBe(false);
  });

  test("reads a multi-type Recipe with string instructions", () => {
    const draft = readRecipePage(fixture("plain-recipe.html"), "https://www.pancakes.example/x");
    expect(draft?.title).toBe("Fluffy Pancakes");
    expect(draft?.servings).toBe(4);
    expect(draft?.totalMin).toBe(12);
    expect(draft?.cookMin).toBe(2);
    expect(draft?.imageUrl).toBe("https://img.example/pancakes.jpg");
    expect(draft?.source).toEqual({ kind: "web", url: "https://www.pancakes.example/x", site: "pancakes.example" });
    const steps = draft?.rows.filter(row => row.kind === "step").map(row => row.text);
    expect(steps).toEqual([
      "Whisk the flour, egg and milk.",
      "Heat a pan with butter.",
      "Pour in a ladle of batter.",
      "Flip when bubbles appear.",
    ]);
  });

  test("survives a broken block and decodes text", () => {
    const draft = readRecipePage(fixture("broken-blocks.html"), "https://mac.example/");
    expect(draft?.title).toBe("Mom's Mac & Cheese");
    expect(draft?.rows.map(row => row.text)).toContain("100 g cheddar & gruyere");
    expect(draft?.rows.filter(row => row.kind === "step").map(row => row.text)).toEqual([
      "Boil the pasta.\nDrain well.",
      "Stir in the cheese.",
    ]);
  });

  test("finds a Recipe under mainEntity, cleans markup and keeps array steps whole", () => {
    const draft = readRecipePage(fixture("main-entity.html"), "https://www.soup.example/tomato/");
    expect(draft?.title).toBe("Tomato Soup");
    expect(draft?.imageUrl).toBe("https://cdn.soup.example/img/small.jpg");
    expect(draft?.source).toEqual({ kind: "web", url: "https://www.soup.example/tomato/", site: "soup.example" });
    expect(draft?.cookMin).toBe(30);
    expect(draft?.totalMin).toBe(30);
    expect(draft?.rows.filter(row => row.kind === "ingredient").map(row => row.text)).toEqual([
      "2 tbsp. olive oil",
      "1 kg tomatoes\nripe",
    ]);
    expect(draft?.rows.filter(row => row.kind === "step").map(row => row.text)).toEqual([
      "Mix\nthen bake",
      "Add 1 tsp. salt. Stir well.",
      "Bake at 180\u00b0C. Cool.",
    ]);
  });

  test("strips CDATA wrappers and resolves root-relative images", () => {
    const html = `<script type="application/ld+json">//<![CDATA[
{"@type":"Recipe","name":"Wrapped","image":"/img/wrapped.jpg","prepTime":"PT15M"}
//]]></script>`;
    const draft = readRecipePage(html, "https://www.wrap.example/a/b");
    expect(draft?.title).toBe("Wrapped");
    expect(draft?.imageUrl).toBe("https://www.wrap.example/img/wrapped.jpg");
    expect(draft?.totalMin).toBe(15);
    const commented = `<script type="application/ld+json"><!-- {"@type":"Recipe","name":"C"} --></script>`;
    expect(readRecipePage(commented, "https://c.example/")?.title).toBe("C");
  });

  test("leaves totalMin null when no times exist", () => {
    const html = `<script type="application/ld+json">{"@type":"Recipe","name":"T"}</script>`;
    expect(readRecipePage(html, "https://t.example/")?.totalMin).toBeNull();
  });

  test("returns null without a Recipe and never throws", () => {
    expect(readRecipePage(fixture("no-recipe.html"), "https://news.example/")).toBeNull();
    expect(readRecipePage("<script type=application/ld+json>{{{", "https://x.example/")).toBeNull();
    expect(readRecipePage("", "not a url")).toBeNull();
  });
});

describe("pageMainText", () => {
  test("returns the article text without chrome", () => {
    const text = pageMainText(fixture("no-recipe.html"));
    expect(text).toBe(
      "Town opens library\nThe new library opened on Monday & drew crowds.\nDoors open at 9\u00a0am.\nFree for everyone."
    );
    expect(text).not.toContain("Menu");
    expect(text).not.toContain("tracking");
  });
});
