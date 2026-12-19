import type { ProductCategory } from '../types/consultation';

export const BRAND_ASSETS = {
  headerLogoPrimary: '/images/soie-transparent-logo.png',
  headerLogoFallback: 'https://i.ibb.co/6RBmTZJg/Soie-Logo.png',
  receiptLogoPrimary: '/images/soie-receipt-logo.png',
  receiptLogoFallback: 'https://i.ibb.co/LdCMFB0P/Whats-App-Image-2026-10-08-at-2-09-01-PM.jpg',
  guideBraUnderbust: '/src/assets/images/guide_bra_underbust_1797587567164.jpg',
  guideBraOverbust: '/src/assets/images/guide_bra_overbust_1797587569469.jpg',
  guidePantyHip: '/src/assets/images/guide_panty_hip_1797587565114.jpg',
  guideShapewearHip: '/src/assets/images/guide_shapewear_hip_1797587571799.jpg',
  guideSwimwear: '/src/assets/images/guide_swimwear_1797588298584.jpg',
  guideActivewear: '/src/assets/images/guide_activewear_1797588301085.jpg',
  guideCycling: '/src/assets/images/guide_cycling_1797588299034.jpg',
  catBra3d: '/src/assets/images/cat_bra_real_1797615296486.jpg',
  catPanty3d: '/src/assets/images/cat_panty_real_1797615296564.jpg',
  catShapewear3d: '/src/assets/images/cat_shapewear_real_1797615296953.jpg',
  catSwimwear3d: '/src/assets/images/cat_swimwear_real_1797615297242.jpg',
  catActivewear3d: '/src/assets/images/cat_activewear_real_1797615298313.jpg',
  catCycling3d: '/assets/aistudio/image_1c4ba8fb_e78244c1.jpg',
  welcomeHero: '/src/assets/images/soie_welcome_hero_1797597653287.jpg',
  clientStudioBanner: '/assets/aistudio/image_d42af8f1.png',
};

export const PRODUCT_OPTIONS: {
  id: ProductCategory;
  index: number;
  label: string;
  description: string;
  image: string;
}[] = [
  { id: 'Bra', index: 1, label: 'Bra', description: 'Band, cup & support profile', image: BRAND_ASSETS.catBra3d },
  { id: 'Panty', index: 2, label: 'Panty', description: 'Cut, rise & hip sizing', image: BRAND_ASSETS.catPanty3d },
  { id: 'Shapewear', index: 3, label: 'Shapewear', description: 'Silhouette & compression fit', image: BRAND_ASSETS.catShapewear3d },
  { id: 'Swimwear', index: 4, label: 'Swimwear', description: 'Resort cut, coverage & fit', image: BRAND_ASSETS.catSwimwear3d },
  { id: 'Activewear', index: 5, label: 'Activewear', description: 'Training support & flexibility', image: BRAND_ASSETS.catActivewear3d },
  { id: 'Cycling', index: 6, label: 'Cycling', description: 'Chamois pad & aero fit', image: BRAND_ASSETS.catCycling3d },
];

export const BRA_TYPE_OPTIONS = [
  { label: 'T-Shirt Bra', chipBg: 'bg-rose-50', chipText: 'text-rose-900', chipBorder: 'border-rose-200' },
  { label: 'Push Up Bra', chipBg: 'bg-amber-50', chipText: 'text-amber-900', chipBorder: 'border-amber-200' },
  { label: 'Minimizer Bra', chipBg: 'bg-stone-100', chipText: 'text-stone-800', chipBorder: 'border-stone-300' },
  { label: 'Sports Bra', chipBg: 'bg-teal-50', chipText: 'text-teal-900', chipBorder: 'border-teal-200' },
  { label: 'Multiway/Strapless Bra', chipBg: 'bg-slate-100', chipText: 'text-slate-800', chipBorder: 'border-slate-300' },
];

export const BRA_PADDING_OPTIONS = ['Padded', 'Non Padded', 'Padded and Non Padded'];
export const BRA_WIRE_OPTIONS = ['Wired', 'Non Wired', 'Wired and Non Wired'];

export const PANTY_TYPE_OPTIONS = [
  { label: 'Hipster', chipBg: 'bg-rose-50', chipText: 'text-rose-900', chipBorder: 'border-rose-200' },
  { label: 'Brief', chipBg: 'bg-stone-100', chipText: 'text-stone-800', chipBorder: 'border-stone-300' },
  { label: 'Boy shorts', chipBg: 'bg-amber-50', chipText: 'text-amber-900', chipBorder: 'border-amber-200' },
  { label: 'Bikini', chipBg: 'bg-pink-50', chipText: 'text-pink-900', chipBorder: 'border-pink-200' },
  { label: 'Thong', chipBg: 'bg-slate-100', chipText: 'text-slate-800', chipBorder: 'border-slate-300' },
];

export const PANTY_RISE_OPTIONS = [
  { label: 'High', chipBg: 'bg-stone-100', chipText: 'text-stone-800', chipBorder: 'border-stone-300' },
  { label: 'Mid', chipBg: 'bg-rose-50', chipText: 'text-rose-900', chipBorder: 'border-rose-200' },
  { label: 'Low', chipBg: 'bg-amber-50', chipText: 'text-amber-900', chipBorder: 'border-amber-200' },
];

export const SHAPEWEAR_TYPE_OPTIONS = [
  { label: 'Tummy and Thigh Shaper', chipBg: 'bg-rose-50', chipText: 'text-rose-900', chipBorder: 'border-rose-200' },
  { label: 'Tummy Shaper', chipBg: 'bg-stone-100', chipText: 'text-stone-800', chipBorder: 'border-stone-300' },
];

export const SWIMWEAR_TYPE_OPTIONS = [
  { label: 'Swimsuit / Swim dress', chipBg: 'bg-rose-50', chipText: 'text-rose-900', chipBorder: 'border-rose-200' },
  { label: 'Cover-UP', chipBg: 'bg-amber-50', chipText: 'text-amber-900', chipBorder: 'border-amber-200' },
  { label: 'Bikini Set', chipBg: 'bg-pink-50', chipText: 'text-pink-900', chipBorder: 'border-pink-200' },
  { label: 'Sarong', chipBg: 'bg-teal-50', chipText: 'text-teal-900', chipBorder: 'border-teal-200' },
];

export const ACTIVEWEAR_TYPE_OPTIONS = [
  { label: 'Leggings', chipBg: 'bg-stone-100', chipText: 'text-stone-800', chipBorder: 'border-stone-300' },
  { label: 'T-shirt', chipBg: 'bg-amber-50', chipText: 'text-amber-900', chipBorder: 'border-amber-200' },
  { label: 'Sport bras', chipBg: 'bg-rose-50', chipText: 'text-rose-900', chipBorder: 'border-rose-200' },
  { label: 'Shorts', chipBg: 'bg-teal-50', chipText: 'text-teal-900', chipBorder: 'border-teal-200' },
  { label: 'Crop tops', chipBg: 'bg-pink-50', chipText: 'text-pink-900', chipBorder: 'border-pink-200' },
  { label: 'Fit and flare pants', chipBg: 'bg-slate-100', chipText: 'text-slate-800', chipBorder: 'border-slate-300' },
  { label: 'Athleisure set', chipBg: 'bg-stone-100', chipText: 'text-stone-800', chipBorder: 'border-stone-300' },
  { label: 'Bestseller', chipBg: 'bg-amber-50', chipText: 'text-amber-900', chipBorder: 'border-amber-200' },
];

export const CYCLING_TYPE_OPTIONS = [
  { label: 'Cycling Shorts', chipBg: 'bg-rose-50', chipText: 'text-rose-900', chipBorder: 'border-rose-200' },
];

export interface UnderbustOption {
  range: string;
  band: number;
}

export const UNDERBUST_OPTIONS: UnderbustOption[] = [
  { range: '63-67', band: 30 },
  { range: '68-72', band: 32 },
  { range: '73-77', band: 34 },
  { range: '78-82', band: 36 },
  { range: '83-87', band: 38 },
  { range: '88-92', band: 40 },
  { range: '93-97', band: 42 },
  { range: '98-102', band: 44 },
];

export interface OverbustOption {
  range: string;
  cup: string;
}

const CUP_SEQUENCE = ['B', 'C', 'D', 'DD', 'E', 'F'] as const;

const BAND_OVERBUST_START: Record<number, number> = {
  30: 79,
  32: 84,
  34: 89,
  36: 94,
  38: 99,
  40: 104,
  42: 109,
  44: 114,
};

export function getOverbustOptionsForBand(band: number | null): OverbustOption[] {
  const effectiveBand = band && BAND_OVERBUST_START[band] ? band : 34;
  const start = BAND_OVERBUST_START[effectiveBand];
  return CUP_SEQUENCE.map((cup, idx) => {
    const low = start + idx * 2;
    const high = low + 2;
    return {
      range: `${low}-${high}`,
      cup,
    };
  });
}

export interface HipSizeOption {
  range: string;
  size: string;
  waistCm?: string;
}

export const PANTY_HIP_OPTIONS: HipSizeOption[] = [
  { range: '76 - 82', size: 'XS' },
  { range: '82 - 89', size: 'S' },
  { range: '89 - 97', size: 'M' },
  { range: '97 - 104', size: 'L' },
  { range: '104 - 112', size: 'XL' },
  { range: '112 - 119', size: '2XL' },
  { range: '119 - 127', size: '3XL' },
  { range: '127 - 134', size: '4XL' },
];

export const SHAPEWEAR_HIP_OPTIONS: HipSizeOption[] = [
  { range: '83-89', size: 'S' },
  { range: '90-97', size: 'M' },
  { range: '98-104', size: 'L' },
  { range: '105-112', size: 'XL' },
  { range: '112-119', size: '2XL' },
  { range: '119-127', size: '3XL' },
];

// Provisional standard size charts for Swimwear & Activewear
export const SWIMWEAR_SIZE_OPTIONS: HipSizeOption[] = [
  { range: '82 - 88', size: 'XS' },
  { range: '89 - 95', size: 'S' },
  { range: '96 - 102', size: 'M' },
  { range: '103 - 109', size: 'L' },
  { range: '110 - 116', size: 'XL' },
  { range: '117 - 124', size: '2XL' },
];

export const ACTIVEWEAR_SIZE_OPTIONS: HipSizeOption[] = [
  { range: '80 - 86', size: 'XS' },
  { range: '87 - 93', size: 'S' },
  { range: '94 - 100', size: 'M' },
  { range: '101 - 108', size: 'L' },
  { range: '109 - 116', size: 'XL' },
  { range: '117 - 124', size: '2XL' },
];

export const CYCLING_SIZE_OPTIONS: (HipSizeOption & { waistCm: string })[] = [
  { size: 'S', waistCm: '66.04', range: '83 - 89' },
  { size: 'M', waistCm: '71.12', range: '90 - 97' },
  { size: 'L', waistCm: '76.2', range: '98 - 104' },
  { size: 'XL', waistCm: '81.28', range: '105 - 112' },
  { size: 'XXL', waistCm: '86.36', range: '113 - 119' },
  { size: '3XL', waistCm: '91.44', range: '120 - 127' },
  { size: '4XL', waistCm: '96.52', range: '128 - 134' },
  { size: '5XL', waistCm: '101.6', range: '135 - 141' },
];

export const SAMPLE_OPTIONS = [
  { id: 'Bra Sample', label: 'Bra Sample' },
  { id: 'Panty Sample', label: 'Panty Sample' },
  { id: 'Shapewear Sample', label: 'Shapewear Sample' },
  { id: 'Swimwear Sample', label: 'Swimwear Sample' },
  { id: 'Activewear Sample', label: 'Activewear Sample' },
  { id: 'Cycling Sample', label: 'Cycling Sample' },
];

export const STORAGE_KEY_SUBMISSIONS = 'soie_fit_submissions_v1';
export const STORAGE_KEY_SCRIPT_URL = 'soie_google_script_url_v1';

export function formatISTTimestamp(date = new Date()): string {
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date) + ' IST'
  );
}
