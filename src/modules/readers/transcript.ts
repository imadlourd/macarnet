// what: turns a video's caption segments into plain text for the Splitter, one sentence per line.
import { lang } from "@/modules/lang";

export interface TranscriptSegment {
  text: string;
  // why: seconds from the start of the video, when the transcript panel shows them.
  start?: number;
}

// why: segments only carry their start, so the time a segment takes to say is guessed from its words.
const WORDS_PER_SECOND = 2.5;
const PAUSE_SECONDS = 2;
// why: speech is full of one-word sentences ("Pasta.", "Now."), which make useless rows on their own.
const SHORT_WORDS = 2;
const SHORT_CHARS = 12;

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SQUARE_TAG = /\[[^\]]*\]/g;
const ROUND_TAG = /\(([^)]*)\)/g;
const MUSIC_NOTES = /[♪♫♬]/g;
const FILLERS = new RegExp(`\\b(?:${lang.spokenFillers.map(escape).join("|")})\\b`, "gi");
const SENTENCE_BREAK = /([.!?]["')\]]?)\s+(?=\S)/g;

const dropRoundTag = (whole: string, inner: string): string =>
  lang.captionTags.includes(inner.trim().toLowerCase()) ? " " : whole;

const clean = (text: string): string =>
  text
    .replace(SQUARE_TAG, " ")
    .replace(ROUND_TAG, dropRoundTag)
    .replace(MUSIC_NOTES, " ")
    .replace(FILLERS, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/([,;:])(?:\s*[,;:])+/g, "$1")
    .trim();

const wordCount = (text: string): number => text.split(" ").length;

const pausedAfter = (segment: TranscriptSegment, text: string, next: TranscriptSegment | undefined): boolean => {
  if (segment.start === undefined || next?.start === undefined) return false;
  return next.start - segment.start - wordCount(text) / WORDS_PER_SECOND >= PAUSE_SECONDS;
};

const tidyLine = (line: string): string => line.replace(/^[\s,;:]+/, "").trim();

const INTERJECTIONS = new Set(lang.spokenInterjections);

const isInterjection = (line: string): boolean => {
  const words = line
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .split(/\s+/)
    .filter(word => word !== "");
  return words.length > 0 && words.every(word => INTERJECTIONS.has(word));
};

const isShort = (line: string): boolean => wordCount(line) <= SHORT_WORDS || line.length <= SHORT_CHARS;

const joinLines = (first: string, second: string): string => (first === "" ? second : `${first} ${second}`);

// why: a short line waits for the next one; a short line left at the end joins the line before it.
const joinShortLines = (lines: string[]): string[] => {
  const out: string[] = [];
  let carry = "";
  for (const line of lines) {
    const joined = joinLines(carry, line);
    carry = isShort(joined) ? joined : "";
    if (carry === "") out.push(joined);
  }
  if (carry !== "") out.push(joinLines(out.pop() ?? "", carry));
  return out;
};

export const transcriptToText = (segments: TranscriptSegment[]): string => {
  let joined = "";
  segments.forEach((segment, i) => {
    const text = clean(segment.text);
    if (text === "") return;
    joined += `${joined === "" || joined.endsWith("\n") ? "" : " "}${text}`;
    if (pausedAfter(segment, text, segments[i + 1])) joined += "\n";
  });
  const lines = joined
    .replace(SENTENCE_BREAK, "$1\n")
    .split("\n")
    .map(tidyLine)
    .filter(line => line !== "" && !isInterjection(line));
  return joinShortLines(lines).join("\n");
};

// why: on the phone's user agent www.youtube.com redirects to m.youtube.com, whose page has no transcript panel.
export const transcriptPageUrl = (videoId: string): string =>
  `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&app=desktop`;

// why: the WebView channel carries whatever the page posts, so only a well-formed answer is taken.
export type TranscriptAnswer =
  | { type: "transcript"; segments: TranscriptSegment[] }
  | { type: "transcript-failed"; reason: string };

const isSegment = (value: unknown): value is TranscriptSegment =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { text?: unknown }).text === "string" &&
  ["number", "undefined"].includes(typeof (value as { start?: unknown }).start);

export const readTranscriptAnswer = (data: string): TranscriptAnswer | null => {
  try {
    const parsed: unknown = JSON.parse(data);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { type, segments, reason } = parsed as { type?: unknown; segments?: unknown; reason?: unknown };
    if (type === "transcript-failed") return { type, reason: typeof reason === "string" ? reason : "unknown" };
    if (type === "transcript" && Array.isArray(segments) && segments.every(isSegment)) return { type, segments };
    return null;
  } catch {
    return null;
  }
};
