// what: turns proximity readings into hand waves: covered then uncovered quickly, at most one per quiet second.
export interface ProximityReading {
  near: boolean;
  t: number;
}

const MAX_COVER_MS = 1500;
const QUIET_MS = 1000;

// why: a long cover is a pocket or a face-down phone, not a hand passing over.
export const detectWave = (readings: ProximityReading[]): number[] => {
  const waves: number[] = [];
  let coveredAt: number | null = null;
  for (const reading of readings) {
    if (reading.near) {
      coveredAt ??= reading.t;
      continue;
    }
    const last = waves.at(-1);
    const quick = coveredAt !== null && reading.t - coveredAt <= MAX_COVER_MS;
    if (quick && (last === undefined || reading.t - last >= QUIET_MS)) waves.push(reading.t);
    coveredAt = null;
  }
  return waves;
};
