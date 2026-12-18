export interface LevelConfig {
  colorCount: number;
  extraEmpty: number;
}

// Gradual ramp: every 2 levels early on, then slower. Caps out to keep boards fair.
export function levelConfig(level: number): LevelConfig {
  let colorCount: number;
  if (level <= 4) colorCount = 2 + Math.ceil(level / 2) - 1;
  else if (level <= 10) colorCount = 3 + Math.floor((level - 5) / 3);
  else if (level <= 24) colorCount = 5 + Math.floor((level - 11) / 5);
  else if (level <= 49) colorCount = 8 + Math.floor((level - 25) / 9);
  else colorCount = 11 + Math.floor((level - 50) / 20);
  colorCount = Math.min(colorCount, 12);

  let extraEmpty = level <= 2 ? 2 : 1;
  if (colorCount >= 9) extraEmpty = 2;
  if (colorCount >= 11) extraEmpty = 3;

  return { colorCount, extraEmpty };
}

export function tubeCount(level: number): number {
  return levelConfig(level).colorCount + levelConfig(level).extraEmpty;
}

export const UNITS_PER_TUBE = 4;

// Generates a solvable board by shuffling full color sets into tubes.
// Any full-set shuffle is solvable: pouring in reverse (fill sorted tubes from
// the empties) can always undo the shuffle, so the forward direction is solvable.
export function generateLevel(level: number): number[][] {
  const { colorCount, extraEmpty } = levelConfig(level);
  const pool: number[] = [];
  for (let c = 0; c < colorCount; c++) {
    for (let u = 0; u < UNITS_PER_TUBE; u++) pool.push(c);
  }
  // Fisher-Yates
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const tubes: number[][] = [];
  for (let t = 0; t < colorCount; t++) {
    tubes.push(pool.slice(t * UNITS_PER_TUBE, (t + 1) * UNITS_PER_TUBE));
  }
  for (let e = 0; e < extraEmpty; e++) tubes.push([]);

  // Avoid trivially pre-solved tubes: reshuffle once if any tube starts complete.
  if (tubes.some((t) => t.length === UNITS_PER_TUBE && isComplete(t))) {
    return generateLevel(level);
  }
  return tubes;
}

export function isComplete(tube: number[]): boolean {
  return (
    tube.length === UNITS_PER_TUBE &&
    tube.every((c) => c === tube[0])
  );
}

export function isWin(tubes: number[][]): boolean {
  const filled = tubes.filter((t) => t.length > 0);
  return filled.length > 0 && filled.every((t) => isComplete(t));
}

export function canPour(from: number[], to: number[]): boolean {
  if (from.length === 0) return false;
  if (to.length >= UNITS_PER_TUBE) return false;
  if (to.length === 0) return true;
  return from[from.length - 1] === to[to.length - 1];
}

// Returns the moved segment [..] poured on top of `to`, mutating copies.
export function pour(from: number[], to: number[]): { from: number[]; to: number[] } {
  const color = from[from.length - 1];
  const src = [...from];
  const dst = [...to];
  while (src.length > 0 && src[src.length - 1] === color && dst.length < UNITS_PER_TUBE) {
    src.pop();
    dst.push(color);
  }
  return { from: src, to: dst };
}

export function tubeLocked(tubes: number[][], index: number): boolean {
  return isComplete(tubes[index]);
}

// How many contiguous same-color units sit on top
export function topRun(tube: number[]): number {
  if (tube.length === 0) return 0;
  const color = tube[tube.length - 1];
  let n = 0;
  for (let i = tube.length - 1; i >= 0 && tube[i] === color; i--) n++;
  return n;
}

// Shuffle: rearrange liquids across unlocked, non-complete tubes so the board
// stays winnable (total units stay the same, redistributed in runs).
export function shuffleTubes(tubes: number[][]): number[][] {
  const movable = tubes
    .map((t, i) => ({ t, i }))
    .filter(({ t, i }) => !isComplete(t) || t.length === 0);
  const pool: number[] = [];
  for (const { t } of movable) {
    for (const c of t) pool.push(c);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const result = tubes.map((t) => [...t]);
  let k = 0;
  for (const { i } of movable) {
    const target = result[i].length;
    result[i] = pool.slice(k, k + target);
    k += target;
  }
  return result;
}
