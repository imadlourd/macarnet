// what: fetches a recipe page the way the phone's browser would.
import { ApiError } from "@/api/lib/client";
import { fetchPageHtml } from "@/api/pages";

// what: blocked can be retried in a WebView, unavailable is the site's own error page, network is no answer at all.
export type FetchPageResult = { ok: true; html: string } | { ok: false; reason: "blocked" | "unavailable" | "network" };

export const PAGE_TIMEOUT_MS = 15_000;

// why: the readers scan the HTML on the JS thread; a capped page cannot stall it, and recipe data sits in the head.
export const MAX_HTML_CHARS = 3_000_000;

export const PHONE_USER_AGENT =
  "Mozilla/5.0 (Linux; Android 11; SM-A205F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

const BLOCKED_STATUSES = new Set([401, 403, 429, 503]);

// why: bot checks answer 200 with a challenge page; these markers only appear on such pages.
const BOT_CHECK = /cf-chl|_cf_chl_opt|<title>\s*(?:just a moment|attention required|access denied)/i;

export const clipHtml = (html: string): string => (html.length > MAX_HTML_CHARS ? html.slice(0, MAX_HTML_CHARS) : html);

export const isBlockedPage = (html: string): boolean => html.trim() === "" || BOT_CHECK.test(html);

// why: a page is read once into a Draft and never cached or refetched, so it is a plain request, not a query.
export const fetchPage = async (url: string): Promise<FetchPageResult> => {
  try {
    const html = clipHtml(
      await fetchPageHtml(url, {
        headers: {
          "User-Agent": PHONE_USER_AGENT,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-GB,en;q=0.9",
        },
        timeoutMs: PAGE_TIMEOUT_MS,
      })
    );
    return isBlockedPage(html) ? { ok: false, reason: "blocked" } : { ok: true, html };
  } catch (error) {
    if (!(error instanceof ApiError)) return { ok: false, reason: "network" };
    return { ok: false, reason: BLOCKED_STATUSES.has(error.status) ? "blocked" : "unavailable" };
  }
};
