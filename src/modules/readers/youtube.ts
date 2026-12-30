// what: reads a YouTube watch page's embedded player data: title, full description, largest thumbnail.
export interface YouTubeVideo {
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
}

type Obj = Record<string, unknown>;

const isObj = (value: unknown): value is Obj => typeof value === "object" && value !== null && !Array.isArray(value);

const MARKER = "ytInitialPlayerResponse";
const ASSIGNMENT = /^["'\]\s]*=\s*\{/;
const ASSIGNMENT_WINDOW = 16;

interface Scan {
  depth: number;
  inString: boolean;
  escaped: boolean;
}

const step = (scan: Scan, ch: string): boolean => {
  if (scan.inString) {
    scan.inString = scan.escaped || ch !== '"';
    scan.escaped = !scan.escaped && ch === "\\";
    return false;
  }
  if (ch === '"') scan.inString = true;
  else if (ch === "{") scan.depth += 1;
  else if (ch === "}") scan.depth -= 1;
  return ch === "}" && scan.depth === 0;
};

const objectEnd = (text: string, start: number): number => {
  const scan: Scan = { depth: 0, inString: false, escaped: false };
  for (let i = start; i < text.length; i += 1) {
    if (step(scan, text[i] ?? "")) return i + 1;
  }
  return -1;
};

const playerJson = (html: string): string | null => {
  for (let from = html.indexOf(MARKER); from >= 0; from = html.indexOf(MARKER, from + MARKER.length)) {
    const after = from + MARKER.length;
    const head = ASSIGNMENT.exec(html.slice(after, after + ASSIGNMENT_WINDOW));
    if (!head) continue;
    const start = after + head[0].length - 1;
    const end = objectEnd(html, start);
    if (end > 0) return html.slice(start, end);
  }
  return null;
};

const areaOf = (thumb: Obj): number => {
  const width = typeof thumb.width === "number" ? thumb.width : 0;
  const height = typeof thumb.height === "number" ? thumb.height : 0;
  return width * height;
};

const largestThumbnail = (details: Obj): string => {
  const thumbs = isObj(details.thumbnail) ? details.thumbnail.thumbnails : undefined;
  const candidates = Array.isArray(thumbs) ? (thumbs as unknown[]).filter(isObj) : [];
  let best = "";
  let bestArea = -1;
  for (const thumb of candidates) {
    if (typeof thumb.url === "string" && areaOf(thumb) > bestArea) {
      best = thumb.url;
      bestArea = areaOf(thumb);
    }
  }
  return best;
};

export const readYouTubePage = (html: string): YouTubeVideo | null => {
  try {
    const raw = playerJson(html);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    const details = isObj(parsed) ? parsed.videoDetails : undefined;
    if (!isObj(details) || typeof details.videoId !== "string" || typeof details.title !== "string") return null;
    const description = typeof details.shortDescription === "string" ? details.shortDescription : "";
    return { videoId: details.videoId, title: details.title, description, thumbnail: largestThumbnail(details) };
  } catch {
    return null;
  }
};
