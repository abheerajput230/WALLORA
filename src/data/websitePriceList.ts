export type StandardSizeKey = '6×8' | '7×9' | '9×11' | '9×13' | '13×19';
export type PriceListSizeKey = StandardSizeKey;
export type PricePackKey = 'set3' | 'set4' | 'set5' | 'set6';
export type WebsiteBorderKey = '0.75' | '1';
export type WebsiteSheetKey = 'glass';

export interface GlassPriceRow {
  glass075: number;
  glass1: number;
}

export const STANDARD_PRICE_SIZES: StandardSizeKey[] = ['6×8', '7×9', '9×11', '9×13', '13×19'];

export const PACK_FRAME_COUNTS: Record<PricePackKey, number> = {
  set3: 3,
  set4: 4,
  set5: 5,
  set6: 6,
};

export const SIZE_POSTER_LABELS: Record<StandardSizeKey, string> = {
  '6×8': '6×8" Frame (Poster: 5×7 in • 300 GSM)',
  '7×9': '7×9" Frame (Poster: 6×8 in • 300 GSM)',
  '9×11': '9×11" Frame (Poster: 8×10 in • 300 GSM)',
  '9×13': '9×13" Frame (Poster: A4 • 8×12 in • 300 GSM)',
  '13×19': '13×19" Frame (Poster: A3 • 12×18 in • 300 GSM)',
};

const BASE_075_GLASS_SETS: Record<PricePackKey, Record<StandardSizeKey, number>> = {
  set3: { '6×8': 280, '7×9': 289, '9×11': 400, '9×13': 440, '13×19': 2049 },
  set4: { '6×8': 340, '7×9': 340, '9×11': 490, '9×13': 500, '13×19': 2699 },
  set5: { '6×8': 400, '7×9': 400, '9×11': 550, '9×13': 600, '13×19': 3249 },
  set6: { '6×8': 440, '7×9': 450, '9×11': 640, '9×13': 720, '13×19': 3849 },
};

function buildSetTable(pack: PricePackKey): Record<StandardSizeKey, GlassPriceRow> {
  const count = PACK_FRAME_COUNTS[pack];
  const base = BASE_075_GLASS_SETS[pack];
  return STANDARD_PRICE_SIZES.reduce((acc, sz) => {
    const perFrameUpgrade = sz === '13×19' ? 250 : 20;
    acc[sz] = {
      glass075: base[sz],
      glass1: base[sz] + count * perFrameUpgrade,
    };
    return acc;
  }, {} as Record<StandardSizeKey, GlassPriceRow>);
}

/**
 * Official Normal Single Frame Prices (Clear Glass + 300 GSM poster)
 */
export const NORMAL_SINGLE_PRICES: Record<StandardSizeKey, GlassPriceRow> = {
  '6×8': { glass075: 159, glass1: 179 },
  '7×9': { glass075: 170, glass1: 190 },
  '9×11': { glass075: 199, glass1: 219 },
  '9×13': { glass075: 220, glass1: 240 },
  '13×19': { glass075: 749, glass1: 799 },
};

/**
 * Official WALLORA Set Price Lists (All prices include 300 GSM poster + Clear Glass)
 */
export const WEBSITE_SET_OF_3 = buildSetTable('set3');
export const WEBSITE_SET_OF_4 = buildSetTable('set4');
export const WEBSITE_SET_OF_5 = buildSetTable('set5');
export const WEBSITE_SET_OF_6 = buildSetTable('set6');

/**
 * Personalised Single Frame Prices (Clear Glass + 300 GSM custom print)
 */
export const PERSONALISED_SINGLE_PRICES: Record<StandardSizeKey, GlassPriceRow> = {
  '6×8': { glass075: 249, glass1: 269 },
  '7×9': { glass075: 279, glass1: 299 },
  '9×11': { glass075: 319, glass1: 339 },
  '9×13': { glass075: 349, glass1: 389 },
  '13×19': { glass075: 899, glass1: 1149 },
};

export function normalizeStandardSizeKey(sizeStr: string): StandardSizeKey {
  const s = sizeStr.replace(/\s+/g, '').toLowerCase();
  if (s.includes('6×8') || s.includes('6x8')) return '6×8';
  if (s.includes('7×9') || s.includes('7x9')) return '7×9';
  if (s.includes('9×11') || s.includes('9x11')) return '9×11';
  if (s.includes('13×19') || s.includes('13x19') || s.includes('12×18') || s.includes('12x18') || s === 'a3') {
    return '13×19';
  }
  return '9×13';
}

export function getBorderLabelsForSize(): {
  thin: { key: WebsiteBorderKey; label: string };
  thick: { key: WebsiteBorderKey; label: string };
} {
  return {
    thin: { key: '0.75', label: '0.75″ Glass' },
    thick: { key: '1', label: '1″ Glass' },
  };
}

export function getAvailablePacksForSize(): {
  key: PricePackKey;
  label: string;
  count: number;
}[] {
  return [
    { key: 'set3', label: 'Set of 3 Frames', count: 3 },
    { key: 'set4', label: 'Set of 4 Frames', count: 4 },
    { key: 'set5', label: 'Set of 5 Frames', count: 5 },
    { key: 'set6', label: 'Set of 6 Frames', count: 6 },
  ];
}

export function getWebsitePrice(
  size: StandardSizeKey,
  pack: PricePackKey,
  border: WebsiteBorderKey | string
): number {
  const table =
    pack === 'set3'
      ? WEBSITE_SET_OF_3
      : pack === 'set4'
      ? WEBSITE_SET_OF_4
      : pack === 'set5'
      ? WEBSITE_SET_OF_5
      : WEBSITE_SET_OF_6;
  const row = table[size] || WEBSITE_SET_OF_3['9×13'];
  return border === '1' ? row.glass1 : row.glass075;
}

export function getNormalSinglePrice(
  sizeStr: string,
  border: WebsiteBorderKey | string
): number {
  const key = normalizeStandardSizeKey(sizeStr);
  const row = NORMAL_SINGLE_PRICES[key] || NORMAL_SINGLE_PRICES['9×13'];
  return border === '1' ? row.glass1 : row.glass075;
}

export function getPersonalisedSinglePrice(
  sizeStr: string,
  border: WebsiteBorderKey | string
): number {
  const key = normalizeStandardSizeKey(sizeStr);
  const row = PERSONALISED_SINGLE_PRICES[key] || PERSONALISED_SINGLE_PRICES['9×13'];
  return border === '1' ? row.glass1 : row.glass075;
}
