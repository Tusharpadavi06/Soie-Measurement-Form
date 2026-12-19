import {
  ACTIVEWEAR_SIZE_OPTIONS,
  CYCLING_SIZE_OPTIONS,
  PANTY_HIP_OPTIONS,
  SHAPEWEAR_HIP_OPTIONS,
  SWIMWEAR_SIZE_OPTIONS,
  UNDERBUST_OPTIONS,
  getOverbustOptionsForBand,
  type HipSizeOption,
  type OverbustOption,
  type UnderbustOption,
} from '../data/sizingData';

export type MeasurementUnit = 'cm' | 'in';

export function cmToInches(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function inchesToCm(inches: number): number {
  return Math.round(inches * 2.54 * 10) / 10;
}

export function parseRangeBounds(range: string): { low: number; high: number; mid: number } {
  const parts = range.split('-').map((p) => Number(p.trim()));
  const low = Number.isFinite(parts[0]) ? parts[0] : 0;
  const high = Number.isFinite(parts[1]) ? parts[1] : low;
  return { low, high, mid: Math.round(((low + high) / 2) * 10) / 10 };
}

export function matchUnderbustCm(cm: number): UnderbustOption {
  let best = UNDERBUST_OPTIONS[0];
  let bestDist = Infinity;
  for (const opt of UNDERBUST_OPTIONS) {
    const { mid } = parseRangeBounds(opt.range);
    const dist = Math.abs(cm - mid);
    if (dist < bestDist) {
      bestDist = dist;
      best = opt;
    }
  }
  return best;
}

export function matchOverbustCm(cm: number, band: number | null): OverbustOption {
  const list = getOverbustOptionsForBand(band);
  let best = list[0];
  let bestDist = Infinity;
  for (const opt of list) {
    const { mid } = parseRangeBounds(opt.range);
    const dist = Math.abs(cm - mid);
    if (dist < bestDist) {
      bestDist = dist;
      best = opt;
    }
  }
  return best;
}

export function matchRangeOptionCm<T extends HipSizeOption>(cm: number, options: T[]): T {
  let best = options[0];
  let bestDist = Infinity;
  for (const opt of options) {
    const { mid } = parseRangeBounds(opt.range);
    const dist = Math.abs(cm - mid);
    if (dist < bestDist) {
      bestDist = dist;
      best = opt;
    }
  }
  return best;
}

export function matchCyclingWaistCm(waistCm: number) {
  let best = CYCLING_SIZE_OPTIONS[0];
  let bestDist = Infinity;
  for (const opt of CYCLING_SIZE_OPTIONS) {
    const dist = Math.abs(waistCm - Number(opt.waistCm));
    if (dist < bestDist) {
      bestDist = dist;
      best = opt;
    }
  }
  return best;
}

export function getRangeBoundsForList(options: { range: string }[]): { min: number; max: number } {
  const first = parseRangeBounds(options[0].range);
  const last = parseRangeBounds(options[options.length - 1].range);
  return { min: first.low, max: last.high };
}

export function getBraSisterSizes(band: number | null, cup: string): string[] {
  if (!band || !cup) return [];
  const fullCupScale = ['A', 'B', 'C', 'D', 'DD', 'E', 'F'];
  const idx = fullCupScale.indexOf(cup);
  if (idx === -1) return [];

  const sisters: string[] = [];
  // Tighter band (-2), 1 cup up
  if (band - 2 >= 30 && idx + 1 < fullCupScale.length) {
    sisters.push(`${band - 2}${fullCupScale[idx + 1]}`);
  }
  // Looser band (+2), 1 cup down
  if (band + 2 <= 44 && idx - 1 >= 0) {
    sisters.push(`${band + 2}${fullCupScale[idx - 1]}`);
  }
  return sisters;
}

export function formatMeasurementDisplay(cm: number, unit: MeasurementUnit): string {
  if (unit === 'in') {
    return `${cmToInches(cm)} in`;
  }
  return `${Math.round(cm * 10) / 10} cm`;
}

export const CATEGORY_RANGES = {
  underbust: getRangeBoundsForList(UNDERBUST_OPTIONS),
  pantyHip: getRangeBoundsForList(PANTY_HIP_OPTIONS),
  shapewearHip: getRangeBoundsForList(SHAPEWEAR_HIP_OPTIONS),
  swimwear: getRangeBoundsForList(SWIMWEAR_SIZE_OPTIONS),
  activewear: getRangeBoundsForList(ACTIVEWEAR_SIZE_OPTIONS),
  cycling: getRangeBoundsForList(CYCLING_SIZE_OPTIONS),
  cyclingWaist: {
    min: Number(CYCLING_SIZE_OPTIONS[0].waistCm),
    max: Number(CYCLING_SIZE_OPTIONS[CYCLING_SIZE_OPTIONS.length - 1].waistCm),
  },
};
