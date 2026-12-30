// what: finds the link in shared text and sorts it as a YouTube video, a social post or a web page.
export type LinkKind = "youtube" | "social" | "web";
export interface ClassifiedLink {
  url: string;
  kind: LinkKind;
}

const YOUTUBE_HOSTS = new Set(["youtube.com", "youtu.be"]);
const SOCIAL_HOSTS = new Set([
  "instagram.com",
  "tiktok.com",
  "facebook.com",
  "fb.watch",
  "fb.com",
  "x.com",
  "twitter.com",
  "pinterest.com",
  "pin.it",
]);
const LEADING_SUBDOMAINS = new Set(["www", "m", "vm", "vt", "mobile"]);

const URL_IN_TEXT = /https?:\/\/[^\s<>"]+/i;
const TRAILING_PUNCTUATION = ".,;:!?'\"";
const CLOSERS: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
const HOST_AND_PATH = /^https?:\/\/(?:[^/?#@]*@)?([^/?#:]+)(?::\d+)?([^?#]*)(\?[^#]*)?/i;
const SHORTS_PATH = /^\/shorts\/[^/]+/;

const count = (s: string, ch: string): number => s.split(ch).length - 1;

const trimTrailing = (raw: string): string => {
  let url = raw;
  for (;;) {
    const last = url.slice(-1);
    const opener = CLOSERS[last];
    const unmatched = opener !== undefined && count(url, last) > count(url, opener);
    if (!TRAILING_PUNCTUATION.includes(last) && !unmatched) return url;
    url = url.slice(0, -1);
  }
};

const baseHost = (host: string): string => {
  const labels = host.toLowerCase().split(".");
  while (labels.length > 2 && LEADING_SUBDOMAINS.has(labels[0] ?? "")) labels.shift();
  return labels.join(".");
};

const isYouTubeVideo = (host: string, path: string, query: string): boolean => {
  if (host === "youtu.be") return path.length > 1;
  if (path === "/watch") return /(?:^\?|&)v=[^&]+/.test(query);
  return SHORTS_PATH.test(path);
};

const kindOf = (url: string): LinkKind => {
  const hit = HOST_AND_PATH.exec(url);
  if (!hit) return "web";
  const host = baseHost(hit[1] ?? "");
  if (YOUTUBE_HOSTS.has(host)) return isYouTubeVideo(host, hit[2] ?? "", hit[3] ?? "") ? "youtube" : "web";
  return SOCIAL_HOSTS.has(host) ? "social" : "web";
};

export const classifyLink = (text: string): ClassifiedLink | null => {
  const found = URL_IN_TEXT.exec(text);
  if (!found) return null;
  const url = trimTrailing(found[0]);
  return HOST_AND_PATH.test(url) ? { url, kind: kindOf(url) } : null;
};
