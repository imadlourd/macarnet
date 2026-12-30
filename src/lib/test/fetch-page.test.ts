import { afterEach, describe, expect, test } from "bun:test";

import { fetchPage, MAX_HTML_CHARS, PHONE_USER_AGENT } from "@/lib/fetch-page";

const hrefOf = (url: string | URL | Request): string => {
  if (typeof url === "string") return url;
  return url instanceof URL ? url.href : url.url;
};

const realFetch = globalThis.fetch;
let seen: { url: string; init: RequestInit | undefined } | null = null;

const answer = (respond: (init: RequestInit | undefined) => Promise<Response>) => {
  globalThis.fetch = Object.assign(
    (url: string | URL | Request, init?: RequestInit) => {
      seen = { url: hrefOf(url), init };
      return respond(init);
    },
    { preconnect: realFetch.preconnect }
  );
};

afterEach(() => {
  globalThis.fetch = realFetch;
  seen = null;
});

describe("fetchPage", () => {
  test("asks like the phone's browser and returns the page", async () => {
    answer(() => Promise.resolve(new Response("<html>recipe</html>", { status: 200 })));

    expect(await fetchPage("https://example.com/a")).toEqual({ ok: true, html: "<html>recipe</html>" });
    expect(seen?.url).toBe("https://example.com/a");
    expect(new Headers(seen?.init?.headers).get("User-Agent")).toBe(PHONE_USER_AGENT);
  });

  test("a refusal or a bot check is blocked, an error page is unavailable, no answer is network", async () => {
    answer(() => Promise.resolve(new Response("no", { status: 403 })));
    expect(await fetchPage("https://example.com/a")).toEqual({ ok: false, reason: "blocked" });

    answer(() => Promise.resolve(new Response("<title>Just a moment...</title>", { status: 200 })));
    expect(await fetchPage("https://example.com/a")).toEqual({ ok: false, reason: "blocked" });

    answer(() => Promise.resolve(new Response("", { status: 200 })));
    expect(await fetchPage("https://example.com/a")).toEqual({ ok: false, reason: "blocked" });

    answer(() => Promise.resolve(new Response("gone", { status: 404 })));
    expect(await fetchPage("https://example.com/a")).toEqual({ ok: false, reason: "unavailable" });

    answer(() => Promise.reject(new TypeError("offline")));
    expect(await fetchPage("https://example.com/a")).toEqual({ ok: false, reason: "network" });
  });

  test("a huge page is cut to the cap", async () => {
    answer(() => Promise.resolve(new Response("a".repeat(MAX_HTML_CHARS + 10), { status: 200 })));

    const result = await fetchPage("https://example.com/a");
    expect(result.ok && result.html.length).toBe(MAX_HTML_CHARS);
  });
});
