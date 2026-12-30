import crypto from 'crypto';

// Server-only passcode verification, HMAC tokens, internal frame costs & offline/bulk rates.
// NEVER import this module from `src/` client code.

export type FrameSizeId = '9x13' | '9x11' | '7x9' | '6x8' | '13x19';
export type BorderWidthId = '0.75' | '1';

export interface ServerBorderSheetRateSpec {
  onlineGlass: number;
  onlineAcrylic: number;
  offlineGlass: number;
  offlineAcrylic: number;
  bulkQty: number;
  bulkOfflineGlass: number;
  bulkOfflineAcrylic: number;
}

export interface ServerFrameSizeRateEntry {
  id: FrameSizeId;
  frameSize: string;
  shortLabel: string;
  posterSize: string;
  paperSpec: string;
  aspectClass: string;
  aspectRatio: string;
  comparePrice: number;
  posterAddon: number;
  borders: Record<BorderWidthId, ServerBorderSheetRateSpec>;
}

export interface ServerOfflineExtraRateRow {
  id: string;
  name: string;
  spec: string;
  onlineGlass: number;
  onlineAcrylic: number;
  offlineGlass: number;
  offlineAcrylic: number;
  bulkMinQty: number;
}

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;
const SESSION_TTL_MS = 15 * 60 * 1000;

// Legacy FNV hash used for default passcode until WALLORA_ADMIN_PASSCODE env var is configured
const DEFAULT_SERVER_FNV_HASH = '59b8f44e';
let runtimePasscodeOverride: string | null = null;

const PROCESS_SECRET =
  process.env.WALLORA_SESSION_SECRET ||
  crypto.createHash('sha256').update(`${DEFAULT_SERVER_FNV_HASH}:${process.cwd()}`).digest('hex');

const attemptTracker = new Map<string, { failedAttempts: number; lockedUntil: number | null }>();

function fnv1aHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPasscode(candidate: string): boolean {
  const clean = (candidate || '').trim();
  if (!clean) return false;

  if (runtimePasscodeOverride !== null) {
    return constantTimeMatch(clean, runtimePasscodeOverride);
  }
  const envPass = process.env.WALLORA_ADMIN_PASSCODE?.trim();
  if (envPass) {
    return constantTimeMatch(clean, envPass);
  }
  const envHash = process.env.WALLORA_ADMIN_PASS_HASH?.trim();
  const targetHash = envHash || DEFAULT_SERVER_FNV_HASH;
  return constantTimeMatch(fnv1aHash(clean), targetHash);
}

function signToken(payload: { role: 'admin'; exp: number; nonce: string }): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', PROCESS_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(authHeader?: string | null): boolean {
  if (!authHeader) return false;
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', PROCESS_SECRET).update(body).digest('base64url');
  if (!constantTimeMatch(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && Date.now() < parsed.exp;
  } catch {
    return false;
  }
}

export function handleAdminLogin(
  password: string,
  ownerEmailInput?: string,
  clientKey: string = 'default'
): { status: number; body: Record<string, unknown> } {
  const now = Date.now();
  const tracker = attemptTracker.get(clientKey) || { failedAttempts: 0, lockedUntil: null };

  if (tracker.lockedUntil && now < tracker.lockedUntil) {
    const mins = Math.ceil((tracker.lockedUntil - now) / 60000);
    return {
      status: 429,
      body: {
        ok: false,
        lockedRemainingMs: tracker.lockedUntil - now,
        error: `Too many failed attempts. Portal locked for ~${mins} min.`,
      },
    };
  }
  if (tracker.lockedUntil && now >= tracker.lockedUntil) {
    attemptTracker.delete(clientKey);
  }

  const requiredEmail = (process.env.WALLORA_ADMIN_EMAIL || '').trim().toLowerCase();
  const emailOk = !requiredEmail || (ownerEmailInput || '').trim().toLowerCase() === requiredEmail;
  const passOk = verifyPasscode(password);

  if (emailOk && passOk) {
    attemptTracker.delete(clientKey);
    const exp = now + SESSION_TTL_MS;
    const token = signToken({
      role: 'admin',
      exp,
      nonce: crypto.randomBytes(8).toString('hex'),
    });
    return {
      status: 200,
      body: {
        ok: true,
        token,
        expiresAt: exp,
      },
    };
  }

  const nextFailed = (tracker.failedAttempts || 0) + 1;
  if (nextFailed >= MAX_ATTEMPTS) {
    attemptTracker.set(clientKey, { failedAttempts: nextFailed, lockedUntil: now + LOCKOUT_MS });
    return {
      status: 429,
      body: {
        ok: false,
        lockedRemainingMs: LOCKOUT_MS,
        error: '5 incorrect attempts. Admin access locked for 5 minutes.',
      },
    };
  }

  attemptTracker.set(clientKey, { failedAttempts: nextFailed, lockedUntil: null });
  const left = MAX_ATTEMPTS - nextFailed;
  return {
    status: 401,
    body: {
      ok: false,
      error: `Invalid owner credentials. ${left} attempt${left === 1 ? '' : 's'} left before temporary lock.`,
    },
  };
}

export function handleUpdatePasscode(
  authHeader: string | null | undefined,
  nextPassword: string
): { status: number; body: Record<string, unknown> } {
  if (!verifySessionToken(authHeader)) {
    return { status: 401, body: { ok: false, error: 'Unauthorized session.' } };
  }
  const clean = (nextPassword || '').trim();
  if (clean.length < 6) {
    return {
      status: 400,
      body: { ok: false, error: 'Use at least 6 characters for strong admin security.' },
    };
  }
  runtimePasscodeOverride = clean;
  return {
    status: 200,
    body: {
      ok: true,
      message:
        'Backend passcode updated for active server instance. Set WALLORA_ADMIN_PASSCODE env var on Vercel for permanent persistence.',
    },
  };
}

// Private Offline & Bulk Rate Sheet (served only after authenticated /api/admin/data call)
export const SERVER_FRAME_SIZE_RATES: ServerFrameSizeRateEntry[] = [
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
        onlineGlass: 749,
        onlineAcrylic: 749,
        offlineGlass: 489,
        offlineAcrylic: 439,
        bulkQty: 10,
        bulkOfflineGlass: 449,
        bulkOfflineAcrylic: 399,
      },
      '1': {
        onlineGlass: 799,
        onlineAcrylic: 799,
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
        onlineGlass: 220,
        onlineAcrylic: 220,
        offlineGlass: 200,
        offlineAcrylic: 179,
        bulkQty: 10,
        bulkOfflineGlass: 175,
        bulkOfflineAcrylic: 155,
      },
      '1': {
        onlineGlass: 240,
        onlineAcrylic: 240,
        offlineGlass: 229,
        offlineAcrylic: 199,
        bulkQty: 10,
        bulkOfflineGlass: 199,
        bulkOfflineAcrylic: 179,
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
        onlineGlass: 199,
        onlineAcrylic: 199,
        offlineGlass: 169,
        offlineAcrylic: 139,
        bulkQty: 10,
        bulkOfflineGlass: 149,
        bulkOfflineAcrylic: 120,
      },
      '1': {
        onlineGlass: 219,
        onlineAcrylic: 219,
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
    posterAddon: 20,
    borders: {
      '0.75': {
        onlineGlass: 170,
        onlineAcrylic: 170,
        offlineGlass: 149,
        offlineAcrylic: 119,
        bulkQty: 10,
        bulkOfflineGlass: 129,
        bulkOfflineAcrylic: 105,
      },
      '1': {
        onlineGlass: 190,
        onlineAcrylic: 190,
        offlineGlass: 169,
        offlineAcrylic: 139,
        bulkQty: 10,
        bulkOfflineGlass: 149,
        bulkOfflineAcrylic: 119,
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
        onlineGlass: 159,
        onlineAcrylic: 159,
        offlineGlass: 119,
        offlineAcrylic: 99,
        bulkQty: 10,
        bulkOfflineGlass: 99,
        bulkOfflineAcrylic: 85,
      },
      '1': {
        onlineGlass: 179,
        onlineAcrylic: 179,
        offlineGlass: 139,
        offlineAcrylic: 119,
        bulkQty: 10,
        bulkOfflineGlass: 119,
        bulkOfflineAcrylic: 99,
      },
    },
  },
];

export const SERVER_EXTRA_OFFLINE_RATES: ServerOfflineExtraRateRow[] = [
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
    onlineGlass: 2049,
    onlineAcrylic: 2049,
    offlineGlass: 1299,
    offlineAcrylic: 1099,
    bulkMinQty: 5,
  },
  {
    id: 'off-3layer-9x13',
    name: '3-Layer Triptych Set (3× 9×13")',
    spec: '3 Frames (9×13") • Poster: A4 (8 × 12 in each)',
    onlineGlass: 440,
    onlineAcrylic: 440,
    offlineGlass: 349,
    offlineAcrylic: 299,
    bulkMinQty: 5,
  },
];

export const SERVER_GLOBAL_SETTINGS = {
  defaultOnlineMarginPct: 35,
  defaultOfflineMarginPct: 30,
  minAcceptableMarginPct: 20,
  onlinePackingCost: 22,
  offlinePackingCost: 10,
  acrylicPackingCost: 8,
  glassPackingSurcharge: 28,
  shippingCost: 65,
  homeDeliveryCost: 0,
  platformCommissionPct: 5,
  paymentFeePct: 2,
  rtoReservePct: 3,
  roundingRule: 'nearest5',
  comboPerItemPackCost: 14,
  comboBaseShippingCost: 85,
};

const THUMB_BLACK_FRAME =
  'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500&auto=format&fit=crop&q=80';
const THUMB_MINIMAL_ART =
  'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&auto=format&fit=crop&q=80';
const THUMB_LARGE_WALL =
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500&auto=format&fit=crop&q=80';
const THUMB_ACCENT_SMALL =
  'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=500&auto=format&fit=crop&q=80';

export const SERVER_STUDIO_PRODUCTS = [
  {
    id: 'wlr-6x8-acr-050',
    name: 'Small Accent Frame 6×8" (Glass)',
    sku: 'WLR-6X8-GLS-075',
    frameSize: '6×8',
    dimensions: '6×8" Outer • 5×7" Poster',
    material: 'Engineered Pine Wood',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_ACCENT_SMALL,
    rawFrameCost: 42,
    rawIncludesMdf: false,
    mdfCost: 12,
    acrylicCost: 16,
    glassCost: 22,
    posterCost: 8,
    otherExpenses: 4,
    overrideGlobals: true,
    onlinePackingCost: 18,
    offlinePackingCost: 8,
    onlineShippingCost: 40,
    offlineDeliveryCost: 0,
    platformCommissionPct: 4,
    paymentFeePct: 2,
    rtoReservePct: 2,
    desiredOnlineMarginPct: 26,
    desiredOfflineMarginPct: 28,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-7x9-acr-050',
    name: 'Compact Desk Frame 7×9" (Glass)',
    sku: 'WLR-7X9-GLS-075',
    frameSize: '7×9',
    dimensions: '7×9" Outer • 6×8" Poster',
    material: 'Engineered Pine Wood',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_MINIMAL_ART,
    rawFrameCost: 52,
    rawIncludesMdf: false,
    mdfCost: 14,
    acrylicCost: 20,
    glassCost: 28,
    posterCost: 10,
    otherExpenses: 5,
    overrideGlobals: true,
    onlinePackingCost: 20,
    offlinePackingCost: 10,
    onlineShippingCost: 45,
    offlineDeliveryCost: 0,
    platformCommissionPct: 5,
    paymentFeePct: 2,
    rtoReservePct: 2,
    desiredOnlineMarginPct: 28,
    desiredOfflineMarginPct: 30,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-9x11-acr-050',
    name: 'Medium Wall Frame 9×11" (Glass)',
    sku: 'WLR-9X11-GLS-075',
    frameSize: '9×11',
    dimensions: '9×11" Outer • 8×10" Poster',
    material: 'Engineered Pine Wood',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_MINIMAL_ART,
    rawFrameCost: 58,
    rawIncludesMdf: false,
    mdfCost: 16,
    acrylicCost: 24,
    glassCost: 34,
    posterCost: 12,
    otherExpenses: 6,
    overrideGlobals: true,
    onlinePackingCost: 22,
    offlinePackingCost: 12,
    onlineShippingCost: 50,
    offlineDeliveryCost: 0,
    platformCommissionPct: 5,
    paymentFeePct: 2,
    rtoReservePct: 2,
    desiredOnlineMarginPct: 30,
    desiredOfflineMarginPct: 32,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-9x13-acr-050',
    name: 'Signature A4 Frame 9×13" (0.75" Glass)',
    sku: 'WLR-9X13-GLS-075',
    frameSize: '9×13',
    dimensions: '9×13" Outer • A4 8×12" Poster',
    material: 'Engineered Pine Wood',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_BLACK_FRAME,
    rawFrameCost: 65,
    rawIncludesMdf: false,
    mdfCost: 18,
    acrylicCost: 26,
    glassCost: 38,
    posterCost: 14,
    otherExpenses: 7,
    overrideGlobals: true,
    onlinePackingCost: 25,
    offlinePackingCost: 12,
    onlineShippingCost: 55,
    offlineDeliveryCost: 0,
    platformCommissionPct: 5,
    paymentFeePct: 2,
    rtoReservePct: 3,
    desiredOnlineMarginPct: 30,
    desiredOfflineMarginPct: 32,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-9x13-gls-075',
    name: 'Gallery Wide Frame 9×13" (1" Clear Glass)',
    sku: 'WLR-9X13-GLS-100',
    frameSize: '9×13',
    dimensions: '9×13" Outer • A4 8×12" Poster',
    material: 'Engineered Pine Wood',
    borderWidth: '1"',
    activeSheet: 'glass',
    thumbnail: THUMB_BLACK_FRAME,
    rawFrameCost: 82,
    rawIncludesMdf: false,
    mdfCost: 18,
    acrylicCost: 26,
    glassCost: 40,
    posterCost: 14,
    otherExpenses: 8,
    overrideGlobals: true,
    onlinePackingCost: 25,
    offlinePackingCost: 14,
    onlineShippingCost: 60,
    offlineDeliveryCost: 0,
    platformCommissionPct: 5,
    paymentFeePct: 2,
    rtoReservePct: 3,
    desiredOnlineMarginPct: 32,
    desiredOfflineMarginPct: 34,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-13x19-acr-050',
    name: 'Big Statement Frame 13×19" (Clear Glass)',
    sku: 'WLR-13X19-GLS-075',
    frameSize: '13×19',
    dimensions: '13×19" Outer • A3 12×18" Poster',
    material: 'Engineered Pine Wood',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_LARGE_WALL,
    rawFrameCost: 135,
    rawIncludesMdf: false,
    mdfCost: 34,
    acrylicCost: 58,
    glassCost: 85,
    posterCost: 32,
    otherExpenses: 14,
    overrideGlobals: true,
    onlinePackingCost: 45,
    offlinePackingCost: 22,
    onlineShippingCost: 110,
    offlineDeliveryCost: 0,
    platformCommissionPct: 5,
    paymentFeePct: 2,
    rtoReservePct: 3,
    desiredOnlineMarginPct: 36,
    desiredOfflineMarginPct: 34,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
];

export function handleGetAdminData(authHeader?: string | null): {
  status: number;
  body: Record<string, unknown>;
} {
  if (!verifySessionToken(authHeader)) {
    return { status: 401, body: { ok: false, error: 'Unauthorized or expired session.' } };
  }
  return {
    status: 200,
    body: {
      ok: true,
      sizeRates: SERVER_FRAME_SIZE_RATES,
      extraRates: SERVER_EXTRA_OFFLINE_RATES,
      studioProducts: SERVER_STUDIO_PRODUCTS,
      studioSettings: SERVER_GLOBAL_SETTINGS,
    },
  };
}
