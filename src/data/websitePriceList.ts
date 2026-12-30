export type PriceListSizeKey = '6×8' | '7×9' | '9×11' | '9×13' | '13×19' | '19×25';
export type StandardSizeKey = Exclude<PriceListSizeKey, '19×25'>;
export type PricePackKey = 'single' | 'set3' | 'set5' | 'set10';
export type WebsiteBorderKey = '0.75' | '1' | '1.5' | '2';
export type WebsiteSheetKey = 'acrylic' | 'glass';

export interface FourColumnPriceRow {
  acrylicThin: number; // 0.75" (or 1.5" for 19x25)
  glassThin: number; // 0.75" (or 1.5" for 19x25)
  acrylicThick: number; // 1" (or 2" for 19x25)
  glassThick: number; // 1" (or 2" for 19x25)
}

export const STANDARD_PRICE_SIZES: StandardSizeKey[] = ['6×8', '7×9', '9×11', '9×13', '13×19'];
export const ALL_PRICE_SIZES: PriceListSizeKey[] = ['6×8', '7×9', '9×11', '9×13', '13×19', '19×25'];

export const SIZE_POSTER_LABELS: Record<PriceListSizeKey, string> = {
  '6×8': '6×8" Frame (Poster: 5×7 in)',
  '7×9': '7×9" Frame (Poster: 6×8 in)',
  '9×11': '9×11" Frame (Poster: 8×10 in)',
  '9×13': '9×13" Frame (Poster: A4 • 8×12 in)',
  '13×19': '13×19" Frame (Poster: A3 • 12×18 in)',
  '19×25': '19×25" Frame (Grand Statement)',
};

/**
 * Official WALLORA — Website Price List (Frame with poster · Free delivery · December 2026)
 */
export const WEBSITE_SET_OF_3: Record<StandardSizeKey, FourColumnPriceRow> = {
  '6×8': { acrylicThin: 449, glassThin: 509, acrylicThick: 569, glassThick: 629 },
  '7×9': { acrylicThin: 499, glassThin: 559, acrylicThick: 619, glassThick: 679 },
  '9×11': { acrylicThin: 599, glassThin: 659, acrylicThick: 719, glassThick: 779 },
  '9×13': { acrylicThin: 649, glassThin: 709, acrylicThick: 769, glassThick: 829 },
  '13×19': { acrylicThin: 1599, glassThin: 2049, acrylicThick: 2349, glassThick: 2799 },
};

export const WEBSITE_SET_OF_5: Record<StandardSizeKey, FourColumnPriceRow> = {
  '6×8': { acrylicThin: 699, glassThin: 799, acrylicThick: 899, glassThick: 999 },
  '7×9': { acrylicThin: 799, glassThin: 899, acrylicThick: 999, glassThick: 1099 },
  '9×11': { acrylicThin: 899, glassThin: 999, acrylicThick: 1099, glassThick: 1199 },
  '9×13': { acrylicThin: 999, glassThin: 1099, acrylicThick: 1199, glassThick: 1299 },
  '13×19': { acrylicThin: 2499, glassThin: 3249, acrylicThick: 3749, glassThick: 4499 },
};

export const WEBSITE_SET_OF_10: Record<StandardSizeKey, FourColumnPriceRow> = {
  '6×8': { acrylicThin: 1299, glassThin: 1499, acrylicThick: 1699, glassThick: 1899 },
  '7×9': { acrylicThin: 1499, glassThin: 1699, acrylicThick: 1899, glassThick: 2099 },
  '9×11': { acrylicThin: 1649, glassThin: 1849, acrylicThick: 2049, glassThick: 2249 },
  '9×13': { acrylicThin: 1799, glassThin: 1999, acrylicThick: 2199, glassThick: 2399 },
  '13×19': { acrylicThin: 4799, glassThin: 6299, acrylicThick: 7299, glassThick: 8799 },
};

export const WEBSITE_CUSTOM_SINGLE: Record<StandardSizeKey, FourColumnPriceRow> = {
  '6×8': { acrylicThin: 249, glassThin: 269, acrylicThick: 289, glassThick: 309 },
  '7×9': { acrylicThin: 279, glassThin: 299, acrylicThick: 319, glassThick: 339 },
  '9×11': { acrylicThin: 319, glassThin: 339, acrylicThick: 359, glassThick: 379 },
  '9×13': { acrylicThin: 349, glassThin: 369, acrylicThick: 389, glassThick: 409 },
  '13×19': { acrylicThin: 699, glassThin: 849, acrylicThick: 949, glassThick: 1099 },
};

export const WEBSITE_19X25_PRICES: Record<'set3' | 'set5' | 'single', FourColumnPriceRow> = {
  set3: { acrylicThin: 4499, glassThin: 4799, acrylicThick: 5399, glassThick: 5699 },
  set5: { acrylicThin: 7499, glassThin: 7999, acrylicThick: 8999, glassThick: 9499 },
  single: { acrylicThin: 1599, glassThin: 1699, acrylicThick: 1899, glassThick: 1999 },
};

export function normalizeBorderForSize(
  size: PriceListSizeKey,
  border: string
): 'thin' | 'thick' {
  if (size === '19×25') {
    return border === '2' ? 'thick' : 'thin';
  }
  return border === '1' ? 'thick' : 'thin';
}

export function getBorderLabelsForSize(size: PriceListSizeKey): {
  thin: { key: WebsiteBorderKey; label: string };
  thick: { key: WebsiteBorderKey; label: string };
} {
  if (size === '19×25') {
    return {
      thin: { key: '1.5', label: '1.5″ Border' },
      thick: { key: '2', label: '2″ Border' },
    };
  }
  return {
    thin: { key: '0.75', label: '0.75″ Border' },
    thick: { key: '1', label: '1″ Border' },
  };
}

export function getAvailablePacksForSize(size: PriceListSizeKey): {
  key: PricePackKey;
  label: string;
  count: number;
}[] {
  const base: { key: PricePackKey; label: string; count: number }[] = [
    { key: 'single', label: 'Single Frame (1 pc)', count: 1 },
    { key: 'set3', label: 'Set of 3 Frames', count: 3 },
    { key: 'set5', label: 'Set of 5 Frames', count: 5 },
  ];
  if (size !== '19×25') {
    base.push({ key: 'set10', label: 'Set of 10 Frames', count: 10 });
  }
  return base;
}

export function getWebsitePrice(
  size: PriceListSizeKey,
  pack: PricePackKey,
  border: WebsiteBorderKey | string,
  sheet: WebsiteSheetKey
): number {
  const tier = normalizeBorderForSize(size, border);

  let row: FourColumnPriceRow;
  if (size === '19×25') {
    const safePack = pack === 'set10' ? 'single' : pack;
    row = WEBSITE_19X25_PRICES[safePack];
  } else {
    const table =
      pack === 'set3'
        ? WEBSITE_SET_OF_3
        : pack === 'set5'
        ? WEBSITE_SET_OF_5
        : pack === 'set10'
        ? WEBSITE_SET_OF_10
        : WEBSITE_CUSTOM_SINGLE;
    row = table[size];
  }

  if (tier === 'thin') {
    return sheet === 'acrylic' ? row.acrylicThin : row.glassThin;
  }
  return sheet === 'acrylic' ? row.acrylicThick : row.glassThick;
}
