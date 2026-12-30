// what: ISO 8601 durations ("PT1H10M") as whole minutes, rounding leftover seconds up.
const ISO_DURATION = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i;

const MIN_PER_DAY = 1440;
const MIN_PER_HOUR = 60;
const SEC_PER_MIN = 60;

export const parseIsoDuration = (text: string): number | null => {
  const hit = ISO_DURATION.exec(text.trim());
  if (!hit || hit[0].length <= 1 || /T$/i.test(hit[0])) return null;
  const days = Number(hit[1] ?? 0);
  const hours = Number(hit[2] ?? 0);
  const minutes = Number(hit[3] ?? 0);
  const seconds = Number(hit[4] ?? 0);
  return days * MIN_PER_DAY + hours * MIN_PER_HOUR + minutes + Math.ceil(seconds / SEC_PER_MIN);
};
