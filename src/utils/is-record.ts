export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const filterEntries = <T>(value: unknown, isEntry: (entry: unknown) => entry is T): Record<string, T> => {
  const kept: Record<string, T> = {};
  if (!isRecord(value)) return kept;
  for (const [key, entry] of Object.entries(value)) if (isEntry(entry)) kept[key] = entry;
  return kept;
};
