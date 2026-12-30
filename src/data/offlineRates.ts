import { useEffect, useState } from 'react';

export type FrameSizeId = '9x13' | '9x11' | '7x9' | '6x8' | '13x19';
export type BorderWidthId = '0.75' | '1';
export type SheetTypeId = 'glass' | 'acrylic';

export interface BorderSheetRateSpec {
  onlineGlass: number;
  onlineAcrylic: number;
  offlineGlass: number;
  offlineAcrylic: number;
  bulkQty: number;
  bulkOfflineGlass: number;
  bulkOfflineAcrylic: number;
}

export interface FrameSizeRateEntry {
  id: FrameSizeId;
  frameSize: string;
  shortLabel: string;
  posterSize: string;
  paperSpec: string;
  aspectClass: string;
  aspectRatio: string;
  comparePrice: number;
  /** Discount subtracted when ordering Frame Only (Without Poster) */
  posterAddon: number;
  borders: Record<BorderWidthId, BorderSheetRateSpec>;
}

export interface OfflineExtraRateRow {
  id: string;
  name: string;
  spec: string;
  onlineGlass: number;
  onlineAcrylic: number;
  offlineGlass: number;
  offlineAcrylic: number;
  bulkMinQty: number;
}

export const DEFAULT_FRAME_SIZE_RATES: FrameSizeRateEntry[] = [
  {
    id: '13x19',
    frameSize: '13 × 19 inch',
    shortLabel: '13×19"',
    posterSize: 'A3 (12 × 18 inch)',
    paperSpec: '300 GSM',
    aspectClass: 'aspect-[13/19]',
    aspectRatio: '13 / 19',
    comparePrice: 1199,
    posterAddon: 50,
    borders: {
      '0.75': {
        onlineGlass: 849,
        onlineAcrylic: 699,
        offlineGlass: 489,
        offlineAcrylic: 439,
        bulkQty: 10,
        bulkOfflineGlass: 449,
        bulkOfflineAcrylic: 399,
      },
      '1': {
        onlineGlass: 1099,
        onlineAcrylic: 949,
        offlineGlass: 589,
        offlineAcrylic: 529,
        bulkQty: 10,
        bulkOfflineGlass: 549,
        bulkOfflineAcrylic: 489,
      },
    },
  },
  {
    id: '9x13',
    frameSize: '9 × 13 inch',
    shortLabel: '9×13"',
    posterSize: 'A4 (8 × 12 inch)',
    paperSpec: '300 GSM',
    aspectClass: 'aspect-[9/13]',
    aspectRatio: '9 / 13',
    comparePrice: 499,
    posterAddon: 30,
    borders: {
      '0.75': {
        onlineGlass: 369,
        onlineAcrylic: 349,
        offlineGlass: 200,
        offlineAcrylic: 179,
        bulkQty: 10,
        bulkOfflineGlass: 175,
        bulkOfflineAcrylic: 155,
      },
      '1': {
        onlineGlass: 409,
        onlineAcrylic: 389,
        offlineGlass: 229,
        offlineAcrylic: 199,
        bulkQty: 10,
        bulkOfflineGlass: 199,
        bulkOfflineAcrylic: 175,
      },
    },
  },
  {
    id: '9x11',
    frameSize: '9 × 11 inch',
    shortLabel: '9×11"',
    posterSize: '8 × 10 inch',
    paperSpec: '300 GSM',
    aspectClass: 'aspect-[9/11]',
    aspectRatio: '9 / 11',
    comparePrice: 449,
    posterAddon: 20,
    borders: {
      '0.75': {
        onlineGlass: 339,
        onlineAcrylic: 319,
        offlineGlass: 169,
        offlineAcrylic: 139,
        bulkQty: 10,
        bulkOfflineGlass: 149,
        bulkOfflineAcrylic: 119,
      },
      '1': {
        onlineGlass: 379,
        onlineAcrylic: 359,
        offlineGlass: 189,
        offlineAcrylic: 159,
        bulkQty: 10,
        bulkOfflineGlass: 169,
        bulkOfflineAcrylic: 139,
      },
    },
  },
  {
    id: '7x9',
    frameSize: '7 × 9 inch',
    shortLabel: '7×9"',
    posterSize: '6 × 8 inch',
    paperSpec: '300 GSM',
    aspectClass: 'aspect-[7/9]',
    aspectRatio: '7 / 9',
    comparePrice: 379,
    posterAddon: 25,
    borders: {
      '0.75': {
        onlineGlass: 299,
        onlineAcrylic: 279,
        offlineGlass: 149,
        offlineAcrylic: 129,
        bulkQty: 10,
        bulkOfflineGlass: 129,
        bulkOfflineAcrylic: 109,
      },
      '1': {
        onlineGlass: 339,
        onlineAcrylic: 319,
        offlineGlass: 169,
        offlineAcrylic: 149,
        bulkQty: 10,
        bulkOfflineGlass: 149,
        bulkOfflineAcrylic: 129,
      },
    },
  },
  {
    id: '6x8',
    frameSize: '6 × 8 inch',
    shortLabel: '6×8"',
    posterSize: '5 × 7 inch',
    paperSpec: '300 GSM',
    aspectClass: 'aspect-[6/8]',
    aspectRatio: '6 / 8',
    comparePrice: 329,
    posterAddon: 20,
    borders: {
      '0.75': {
        onlineGlass: 269,
        onlineAcrylic: 249,
        offlineGlass: 119,
        offlineAcrylic: 99,
        bulkQty: 10,
        bulkOfflineGlass: 99,
        bulkOfflineAcrylic: 85,
      },
      '1': {
        onlineGlass: 309,
        onlineAcrylic: 289,
        offlineGlass: 139,
        offlineAcrylic: 119,
        bulkQty: 10,
        bulkOfflineGlass: 119,
        bulkOfflineAcrylic: 99,
      },
    },
  },
];

export const DEFAULT_EXTRA_OFFLINE_RATES: OfflineExtraRateRow[] = [
  {
    id: 'off-poster-a3',
    name: 'A3 (12 × 18 in) Single Poster Only',
    spec: '300 GSM Unframed Print (Fits 13×19" Frame)',
    onlineGlass: 149,
    onlineAcrylic: 149,
    offlineGlass: 99,
    offlineAcrylic: 99,
    bulkMinQty: 10,
  },
  {
    id: 'off-poster-8x12',
    name: 'A4 (8 × 12 in) Single Poster Only',
    spec: '300 GSM Unframed Print (Fits 9×13" Frame)',
    onlineGlass: 30,
    onlineAcrylic: 30,
    offlineGlass: 20,
    offlineAcrylic: 20,
    bulkMinQty: 25,
  },
  {
    id: 'off-3layer-13x19',
    name: '3-Layer Triptych Set (3× 13×19")',
    spec: '3 Frames (13×19") • Poster: A3 (12 × 18 in each)',
    onlineGlass: 1699,
    onlineAcrylic: 1399,
    offlineGlass: 1299,
    offlineAcrylic: 1099,
    bulkMinQty: 5,
  },
  {
    id: 'off-3layer-9x13',
    name: '3-Layer Triptych Set (3× 9×13")',
    spec: '3 Frames (9×13") • Poster: A4 (8 × 12 in each)',
    onlineGlass: 749,
    onlineAcrylic: 599,
    offlineGlass: 549,
    offlineAcrylic: 479,
    bulkMinQty: 5,
  },
];

const STORAGE_SIZE_RATES_KEY = 'wallora_admin_size_rates_v7';
const STORAGE_EXTRA_RATES_KEY = 'wallora_admin_extra_rates_v4';
const STORAGE_PASS_HASH_KEY = 'wallora_admin_pass_hash_v1';
const DEFAULT_ADMIN_PASS_HASH = '59b8f44e';
const RATES_UPDATED_EVENT = 'wallora-rates-updated';

export function hashAdminPasscode(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function verifyAdminPasscode(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (!trimmed) return false;
  let storedHash = DEFAULT_ADMIN_PASS_HASH;
  try {
    const custom = localStorage.getItem(STORAGE_PASS_HASH_KEY);
    if (custom) storedHash = custom;
  } catch {
    // ignore storage access issues
  }
  return hashAdminPasscode(trimmed) === storedHash;
}

export function saveAdminPasscode(nextPassword: string): void {
  const trimmed = nextPassword.trim();
  if (trimmed.length < 4) return;
  try {
    localStorage.setItem(STORAGE_PASS_HASH_KEY, hashAdminPasscode(trimmed));
  } catch {
    // ignore storage errors
  }
}

export function loadFrameSizeRates(): FrameSizeRateEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_SIZE_RATES_KEY);
    if (!raw) return DEFAULT_FRAME_SIZE_RATES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length < DEFAULT_FRAME_SIZE_RATES.length) {
      return DEFAULT_FRAME_SIZE_RATES;
    }
    return parsed;
  } catch {
    return DEFAULT_FRAME_SIZE_RATES;
  }
}

export function loadExtraOfflineRates(): OfflineExtraRateRow[] {
  try {
    const raw = localStorage.getItem(STORAGE_EXTRA_RATES_KEY);
    if (!raw) return DEFAULT_EXTRA_OFFLINE_RATES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_EXTRA_OFFLINE_RATES;
    return parsed;
  } catch {
    return DEFAULT_EXTRA_OFFLINE_RATES;
  }
}

function notifyRatesUpdated(): void {
  try {
    window.dispatchEvent(new Event(RATES_UPDATED_EVENT));
  } catch {
    // ignore SSR/test edge cases
  }
}

export function saveFrameSizeRates(rows: FrameSizeRateEntry[]): void {
  try {
    localStorage.setItem(STORAGE_SIZE_RATES_KEY, JSON.stringify(rows));
    notifyRatesUpdated();
  } catch {
    // ignore storage errors
  }
}

export function saveExtraOfflineRates(rows: OfflineExtraRateRow[]): void {
  try {
    localStorage.setItem(STORAGE_EXTRA_RATES_KEY, JSON.stringify(rows));
    notifyRatesUpdated();
  } catch {
    // ignore storage errors
  }
}

export function resetAllAdminRates(): {
  sizeRates: FrameSizeRateEntry[];
  extraRates: OfflineExtraRateRow[];
} {
  try {
    localStorage.removeItem(STORAGE_SIZE_RATES_KEY);
    localStorage.removeItem(STORAGE_EXTRA_RATES_KEY);
    notifyRatesUpdated();
  } catch {
    // ignore storage errors
  }
  return {
    sizeRates: DEFAULT_FRAME_SIZE_RATES,
    extraRates: DEFAULT_EXTRA_OFFLINE_RATES,
  };
}

export function mapSizeStringToFrameSizeId(sizeStr: string): FrameSizeId | null {
  const s = sizeStr.replace(/\s+/g, '').toLowerCase();
  if (s === 'a4' || s.includes('9×13') || s.includes('9x13')) {
    return '9x13';
  }
  if (s.includes('13×19') || s.includes('13x19') || s === '12×18' || s === '12x18') {
    return '13x19';
  }
  if (s.includes('9×11') || s.includes('9x11')) {
    return '9x11';
  }
  if (s.includes('7×9') || s.includes('7x9')) {
    return '7x9';
  }
  if (s.includes('6×8') || s.includes('6x8')) {
    return '6x8';
  }
  return null;
}

export function getOnlineFramePriceForSpec(
  sizeStr: string,
  borderWidth: BorderWidthId,
  sheetType: SheetTypeId,
  sizeRates: FrameSizeRateEntry[] = loadFrameSizeRates(),
  extraRates: OfflineExtraRateRow[] = loadExtraOfflineRates(),
  withPoster: boolean = true
): number | null {
  const mapped = mapSizeStringToFrameSizeId(sizeStr);
  if (mapped) {
    const entry = sizeRates.find((r) => r.id === mapped);
    if (!entry) return null;
    const bSpec = entry.borders[borderWidth] || entry.borders['0.75'] || Object.values(entry.borders)[0];
    if (!bSpec) return null;
    const withPosterPrice =
      sheetType === 'acrylic' ? bSpec.onlineAcrylic : bSpec.onlineGlass;
    return withPoster ? withPosterPrice : Math.max(0, withPosterPrice - (entry.posterAddon || 0));
  }

  const s = sizeStr.replace(/\s+/g, '').toLowerCase();
  if (s === 'a3') {
    const extra = extraRates.find((r) => r.id === 'off-a3-frame');
    if (extra) {
      const base = sheetType === 'acrylic' ? extra.onlineAcrylic : extra.onlineGlass;
      return borderWidth === '1' ? base + 50 : base;
    }
  }
  if (s === '18×24' || s === '18x24') {
    const base = sheetType === 'acrylic' ? 1049 : 1199;
    return borderWidth === '1' ? base + 100 : base;
  }
  return null;
}

/**
 * Reactive hook so every storefront component updates immediately whenever Admin edits rates.
 */
export function useSignatureRates() {
  const [sizeRates, setSizeRates] = useState<FrameSizeRateEntry[]>(() => loadFrameSizeRates());
  const [extraRates, setExtraRates] = useState<OfflineExtraRateRow[]>(() =>
    loadExtraOfflineRates()
  );

  useEffect(() => {
    const sync = () => {
      setSizeRates(loadFrameSizeRates());
      setExtraRates(loadExtraOfflineRates());
    };
    window.addEventListener(RATES_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(RATES_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const updateSizeRate = (
    id: FrameSizeId,
    border: BorderWidthId,
    field: keyof BorderSheetRateSpec,
    value: number
  ) => {
    const next = sizeRates.map((entry) => {
      if (entry.id !== id) return entry;
      return {
        ...entry,
        borders: {
          ...entry.borders,
          [border]: {
            ...entry.borders[border],
            [field]: Math.max(0, value),
          },
        },
      };
    });
    setSizeRates(next);
    saveFrameSizeRates(next);
  };

  const updatePosterAddon = (id: FrameSizeId, value: number) => {
    const next = sizeRates.map((entry) =>
      entry.id === id ? { ...entry, posterAddon: Math.max(0, value) } : entry
    );
    setSizeRates(next);
    saveFrameSizeRates(next);
  };

  const updateExtraRate = (
    id: string,
    field: 'onlineGlass' | 'onlineAcrylic' | 'offlineGlass' | 'offlineAcrylic' | 'bulkMinQty',
    value: number
  ) => {
    const next = extraRates.map((row) =>
      row.id === id ? { ...row, [field]: Math.max(0, value) } : row
    );
    setExtraRates(next);
    saveExtraOfflineRates(next);
  };

  const resetAll = () => {
    const fresh = resetAllAdminRates();
    setSizeRates(fresh.sizeRates);
    setExtraRates(fresh.extraRates);
  };

  return { sizeRates, extraRates, updateSizeRate, updatePosterAddon, updateExtraRate, resetAll };
}
