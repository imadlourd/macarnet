// what: the small amount of HTML reading the readers need, without a DOM library: entities, meta tags, main text.
const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  frac12: "½",
  frac14: "¼",
  frac34: "¾",
  frac13: "⅓",
  frac23: "⅔",
  deg: "°",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201c",
  rdquo: "\u201d",
  ndash: "\u2013",
  mdash: "\u2014",
  hellip: "\u2026",
};

const ENTITY = /&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([a-zA-Z][a-zA-Z0-9]{1,7}));/g;
const MAX_CODE_POINT = 0x10ffff;
const HEX = 16;

const fromCode = (code: number, whole: string): string =>
  code > 0 && code <= MAX_CODE_POINT ? String.fromCodePoint(code) : whole;

export const decodeEntities = (s: string): string =>
  s.replace(ENTITY, (whole, dec: string | undefined, hex: string | undefined, name: string | undefined) => {
    if (dec !== undefined) return fromCode(Number(dec), whole);
    if (hex !== undefined) return fromCode(Number.parseInt(hex, HEX), whole);
    return (name === undefined ? undefined : NAMED[name]) ?? whole;
  });

const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
const ATTR = /([a-zA-Z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;

const attrsOf = (tag: string): Record<string, string> => {
  const out: Record<string, string> = {};
  ATTR.lastIndex = 0;
  for (let hit = ATTR.exec(tag); hit; hit = ATTR.exec(tag)) {
    out[(hit[1] ?? "").toLowerCase()] = hit[2] ?? hit[3] ?? hit[4] ?? "";
  }
  return out;
};

export const jsonLdBlocks = (html: string): string[] => {
  const out: string[] = [];
  const lower = html.toLowerCase();
  let from = 0;
  for (;;) {
    const open = lower.indexOf("<script", from);
    if (open < 0) break;
    const tagEnd = lower.indexOf(">", open);
    if (tagEnd < 0) break;
    const close = lower.indexOf("</script", tagEnd);
    const end = close < 0 ? html.length : close;
    const type = (attrsOf(html.slice(open, tagEnd + 1)).type ?? "").toLowerCase();
    if (type === "application/ld+json") out.push(html.slice(tagEnd + 1, end));
    from = end + 1;
  }
  return out;
};

export const metaContent = (html: string, key: string): string | null => {
  const lower = html.toLowerCase();
  let from = 0;
  for (;;) {
    const open = lower.indexOf("<meta", from);
    if (open < 0) return null;
    const end = lower.indexOf(">", open);
    if (end < 0) return null;
    const attrs = attrsOf(html.slice(open, end + 1));
    const id = (attrs.property ?? attrs.name ?? "").toLowerCase();
    if (id === key && attrs.content !== undefined) return decodeEntities(attrs.content).trim();
    from = end + 1;
  }
};

const DROPPED = new Set([
  "head",
  "script",
  "style",
  "noscript",
  "nav",
  "header",
  "footer",
  "aside",
  "form",
  "template",
  "svg",
]);
const BLOCKS = new Set([
  "p",
  "div",
  "br",
  "li",
  "ul",
  "ol",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "tr",
  "section",
  "article",
  "main",
  "table",
  "blockquote",
  "pre",
  "hr",
  "dd",
  "dt",
  "figure",
  "figcaption",
]);

interface DropState {
  parts: string[];
  skipping: string | null;
  depth: number;
  last: number;
}

const startsDrop = (state: DropState, html: string, hit: RegExpExecArray) => {
  const name = (hit[2] ?? "").toLowerCase();
  if (!DROPPED.has(name) || hit[1] === "/" || hit[0].endsWith("/>")) return;
  state.parts.push(html.slice(state.last, hit.index));
  state.skipping = name;
  state.depth = 1;
};

const continuesDrop = (state: DropState, hit: RegExpExecArray) => {
  if ((hit[2] ?? "").toLowerCase() !== state.skipping) return;
  state.depth += hit[1] === "/" ? -1 : 1;
  if (state.depth > 0) return;
  state.skipping = null;
  state.last = hit.index + hit[0].length;
};

const dropElements = (html: string): string => {
  const state: DropState = { parts: [], skipping: null, depth: 0, last: 0 };
  TAG.lastIndex = 0;
  for (let hit = TAG.exec(html); hit; hit = TAG.exec(html)) {
    if (state.skipping === null) startsDrop(state, html, hit);
    else continuesDrop(state, hit);
  }
  if (state.skipping === null) state.parts.push(html.slice(state.last));
  return state.parts.join("");
};

const sectionContent = (html: string, name: string): string | null => {
  const lower = html.toLowerCase();
  const open = lower.indexOf(`<${name}`);
  if (open < 0) return null;
  const tagEnd = lower.indexOf(">", open);
  if (tagEnd < 0) return null;
  const close = lower.lastIndexOf(`</${name}`);
  return html.slice(tagEnd + 1, close > tagEnd ? close : html.length);
};

const tagsToText = (html: string): string => {
  TAG.lastIndex = 0;
  return html.replace(TAG, (_whole, _slash: string, name: string) => (BLOCKS.has(name.toLowerCase()) ? "\n" : ""));
};

const COMMENT = /<!--[\s\S]*?-->/g;

export const pageMainText = (html: string): string => {
  const scoped = sectionContent(html, "article") ?? sectionContent(html, "main") ?? html;
  const text = decodeEntities(tagsToText(dropElements(scoped.replace(COMMENT, ""))));
  return text
    .split("\n")
    .map(line => line.replace(/[ \t\r\f]+/g, " ").trim())
    .filter(line => line !== "")
    .join("\n");
};

const LINE_BREAKING_TAG = /<(?:br|\/p|\/li|\/div|\/h[1-6])\b[^>]*>/gi;
const ANY_TAG = /<\/?[a-zA-Z][^>]*>/g;

export const cleanFieldText = (s: string): string =>
  decodeEntities(s.replace(LINE_BREAKING_TAG, "\n").replace(ANY_TAG, ""))
    .split("\n")
    .map(line => line.trim())
    .filter(line => line !== "")
    .join("\n");
