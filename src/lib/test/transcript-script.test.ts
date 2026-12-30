import { describe, expect, test } from "bun:test";
import { runInNewContext } from "node:vm";

import { READ_TRANSCRIPT, TRANSCRIPT_BUDGET_MS } from "@/lib/transcript-script";

interface FakePage {
  hostname: string;
  pathname?: string;
  selectors?: Record<string, unknown[]>;
  data?: unknown;
}

// why: the script is a string for the WebView; it runs here against a stand-in window, document and location.
const runScript = (page: FakePage): string[] => {
  const posted: string[] = [];
  const window = { ReactNativeWebView: { postMessage: (m: string) => posted.push(m) }, ytInitialData: page.data };
  const document = {
    querySelector: (sel: string) => page.selectors?.[sel]?.[0] ?? null,
    querySelectorAll: (sel: string) => page.selectors?.[sel] ?? [],
  };
  const location = { hostname: page.hostname, pathname: page.pathname ?? "/watch" };
  runInNewContext(READ_TRANSCRIPT, { window, document, location, setTimeout: () => 0 });
  return posted;
};

const reasonOf = (posted: string[]) => (JSON.parse(posted[0] ?? "{}") as { reason?: string }).reason;

const transcriptPanels = {
  engagementPanels: [{ engagementPanelSectionListRenderer: { targetId: "engagement-panel-searchable-transcript" } }],
};

describe("the transcript script", () => {
  test("does nothing on a page that is not YouTube or Google's consent and sign-in pages", () => {
    expect(runScript({ hostname: "evil.example" })).toEqual([]);
    expect(runScript({ hostname: "youtube.com.evil.example" })).toEqual([]);
  });

  test("gives up at once on a consent page, without touching it", () => {
    expect(reasonOf(runScript({ hostname: "consent.youtube.com" }))).toBe("consent");
    expect(reasonOf(runScript({ hostname: "consent.google.com" }))).toBe("consent");
    expect(reasonOf(runScript({ hostname: "www.youtube.com", pathname: "/consent" }))).toBe("consent");
    expect(
      reasonOf(runScript({ hostname: "www.youtube.com", selectors: { "ytd-consent-bump-v2-lightbox": [{}] } }))
    ).toBe("consent");
  });

  test("gives up at once on a sign-in page", () => {
    expect(reasonOf(runScript({ hostname: "accounts.google.com" }))).toBe("sign-in");
  });

  test("gives up at once on a video whose panels hold no transcript", () => {
    const data = { engagementPanels: [{ engagementPanelSectionListRenderer: { targetId: "comments" } }] };
    expect(reasonOf(runScript({ hostname: "www.youtube.com", data }))).toBe("no-transcript");
  });

  test("on a video with a transcript, presses its button and waits", () => {
    let pressed = 0;
    const button = { click: () => pressed++ };
    const posted = runScript({
      hostname: "www.youtube.com",
      data: transcriptPanels,
      selectors: { "ytd-video-description-transcript-section-renderer button": [button] },
    });
    expect(posted).toEqual([]);
    expect(pressed).toBe(1);
  });

  test("stops by itself before the store's budget ends", () => {
    expect(READ_TRANSCRIPT).toContain(`var LIMIT_MS = ${TRANSCRIPT_BUDGET_MS - 2000};`);
  });
});
