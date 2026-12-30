const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const HEX = 16;

// what: a short fingerprint of a text, to remember it was seen without storing what it said.
export const hashText = (text: string): string => {
  let hash = FNV_OFFSET;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  return `${text.length.toString(HEX)}-${hash.toString(HEX)}`;
};
