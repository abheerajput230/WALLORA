import { useEffect, useState } from 'react';
import type {
  CouponValidationResult,
  WallStoriesCampaignSettings,
  WallStoryCoupon,
  WallStoryReviewSubmission,
  WallRewardTierRule,
  WalloraOrderRecord,
} from '@/types/wallStories';

const SETTINGS_KEY = 'wallora_wall_stories_settings_v1';
const SUBMISSIONS_KEY = 'wallora_wall_stories_reviews_v1';
const ORDERS_KEY = 'wallora_orders_v1';
const UPDATE_EVENT = 'wallora_wall_stories_updated';

export const DEFAULT_WALL_STORIES_SETTINGS: WallStoriesCampaignSettings = {
  campaignName: 'WALLORA WALL STORIES',
  campaignSubtitle: 'Share Your Wall, Earn Rewards',
  enabled: true,
  defaultExpiryDays: 45,
  globalMaxDiscountCap: null,
  oneRewardPerOrder: true,
  tiers: [
    {
      id: 'tier-below-1000',
      label: 'Below ₹1,000',
      minAmount: 0,
      maxAmount: 999,
      discountPercent: 10,
      maxDiscountCap: null,
    },
    {
      id: 'tier-1000-1999',
      label: '₹1,000 – ₹1,999',
      minAmount: 1000,
      maxAmount: 1999,
      discountPercent: 7,
      maxDiscountCap: null,
    },
    {
      id: 'tier-2000-plus',
      label: '₹2,000 and above',
      minAmount: 2000,
      maxAmount: null,
      discountPercent: 5,
      maxDiscountCap: null,
    },
  ],
};

function notifyStoreUpdate() {
  try {
    window.dispatchEvent(new Event(UPDATE_EVENT));
  } catch {
    // Ignore dispatch errors
  }
}

export function normalizeOrderId(orderId: string): string {
  return orderId.trim().toUpperCase();
}

export function loadWallStoriesSettings(): WallStoriesCampaignSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_WALL_STORIES_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<WallStoriesCampaignSettings>;
    return {
      ...DEFAULT_WALL_STORIES_SETTINGS,
      ...parsed,
      tiers:
        Array.isArray(parsed.tiers) && parsed.tiers.length === 3
          ? parsed.tiers
          : DEFAULT_WALL_STORIES_SETTINGS.tiers,
    };
  } catch {
    return DEFAULT_WALL_STORIES_SETTINGS;
  }
}

export function saveWallStoriesSettings(settings: WallStoriesCampaignSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    notifyStoreUpdate();
  } catch (err) {
    console.error('Failed to save Wall Stories settings', err);
  }
}

export function loadWallStorySubmissions(): WallStoryReviewSubmission[] {
  try {
    const raw = localStorage.getItem(SUBMISSIONS_KEY);
    return raw ? (JSON.parse(raw) as WallStoryReviewSubmission[]) : [];
  } catch {
    return [];
  }
}

export function saveWallStorySubmissions(list: WallStoryReviewSubmission[]): void {
  try {
    localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(list));
    notifyStoreUpdate();
  } catch (err) {
    console.error('Failed to save Wall Stories submissions', err);
    throw new Error('Browser storage is full. Please use a smaller photo or clear old records.');
  }
}

export function loadWalloraOrders(): WalloraOrderRecord[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? (JSON.parse(raw) as WalloraOrderRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveWalloraOrders(orders: WalloraOrderRecord[]): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    notifyStoreUpdate();
  } catch (err) {
    console.error('Failed to save orders', err);
  }
}

export function recordCompletedOrder(
  order: Omit<WalloraOrderRecord, 'orderId' | 'createdAt'> & { orderId?: string }
): WalloraOrderRecord {
  const existing = loadWalloraOrders();
  const orderId =
    order.orderId && order.orderId.trim()
      ? normalizeOrderId(order.orderId)
      : `WLR-${Math.floor(100000 + Math.random() * 900000)}`;

  const record: WalloraOrderRecord = {
    ...order,
    orderId,
    createdAt: new Date().toISOString(),
  };

  saveWalloraOrders([record, ...existing.filter((o) => o.orderId !== orderId)]);
  return record;
}

/**
 * Resolves the exact tier based on the customer's completed purchase amount:
 * - Below ₹1,000 => 10% OFF
 * - ₹1,000 – ₹1,999 => 7% OFF
 * - ₹2,000 and above => 5% OFF (fixed 5% regardless of whether order is ₹2,500 or ₹10,000)
 */
export function resolveRewardTierForAmount(
  purchaseAmount: number,
  settings: WallStoriesCampaignSettings = loadWallStoriesSettings()
): WallRewardTierRule {
  const safeAmount = Math.max(0, Number.isFinite(purchaseAmount) ? purchaseAmount : 0);

  const sorted = [...settings.tiers].sort((a, b) => a.minAmount - b.minAmount);
  for (const tier of sorted) {
    const fitsMin = safeAmount >= tier.minAmount;
    const fitsMax = tier.maxAmount === null ? true : safeAmount <= tier.maxAmount;
    if (fitsMin && fitsMax) return tier;
  }
  return sorted[sorted.length - 1] || DEFAULT_WALL_STORIES_SETTINGS.tiers[2];
}

export function computeEffectiveMaxCap(
  tier: WallRewardTierRule,
  settings: WallStoriesCampaignSettings,
  customCapOverride?: number | null
): number | null {
  if (typeof customCapOverride === 'number' && customCapOverride > 0) {
    return customCapOverride;
  }
  if (tier.maxDiscountCap && tier.maxDiscountCap > 0 && settings.globalMaxDiscountCap && settings.globalMaxDiscountCap > 0) {
    return Math.min(tier.maxDiscountCap, settings.globalMaxDiscountCap);
  }
  if (tier.maxDiscountCap && tier.maxDiscountCap > 0) return tier.maxDiscountCap;
  if (settings.globalMaxDiscountCap && settings.globalMaxDiscountCap > 0) return settings.globalMaxDiscountCap;
  return null;
}

export function generateWallStoryCouponCode(orderId: string): string {
  const cleanSuffix = normalizeOrderId(orderId).replace(/[^A-Z0-9]/g, '').slice(-4) || 'WLR';
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `WALL-${cleanSuffix}-${rand}`;
}

export function submitWallStoryReview(input: {
  orderId: string;
  customerName: string;
  customerContact: string;
  declaredPurchaseAmount: number;
  rating: number;
  roomStyle: string;
  reviewText: string;
  photoDataUrl: string;
}): { ok: boolean; error?: string; submission?: WallStoryReviewSubmission } {
  const settings = loadWallStoriesSettings();
  const cleanOrderId = normalizeOrderId(input.orderId);
  if (!cleanOrderId) {
    return { ok: false, error: 'Please enter your completed Order ID.' };
  }
  if (!input.customerName.trim() || !input.customerContact.trim()) {
    return { ok: false, error: 'Please enter your name and WhatsApp/email contact.' };
  }
  if (!input.photoDataUrl) {
    return { ok: false, error: 'Please upload a photo of your installed WALLORA frame on your wall.' };
  }
  if (!input.reviewText.trim()) {
    return { ok: false, error: 'Please write a short review about your WALLORA frames.' };
  }

  const existing = loadWallStorySubmissions();
  if (settings.oneRewardPerOrder) {
    const duplicate = existing.find(
      (s) => normalizeOrderId(s.orderId) === cleanOrderId && s.status !== 'rejected'
    );
    if (duplicate) {
      return {
        ok: false,
        error:
          duplicate.status === 'approved'
            ? `Order ${cleanOrderId} has already received a Wall Story reward coupon (${duplicate.coupon?.code}). One reward per order applies.`
            : `A Wall Story review for Order ${cleanOrderId} is already pending admin approval. One reward per order applies.`,
      };
    }
  }

  // If this order exists in local browser order records, pre-populate verified amount from order record
  const matchedOrder = loadWalloraOrders().find((o) => normalizeOrderId(o.orderId) === cleanOrderId);
  const purchaseAmt = Math.max(
    1,
    matchedOrder ? matchedOrder.finalTotal : Math.round(input.declaredPurchaseAmount || 0)
  );

  const submission: WallStoryReviewSubmission = {
    id: `ws-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    orderId: cleanOrderId,
    customerName: input.customerName.trim(),
    customerContact: input.customerContact.trim(),
    declaredPurchaseAmount: Math.round(input.declaredPurchaseAmount || purchaseAmt),
    verifiedPurchaseAmount: purchaseAmt,
    rating: Math.min(5, Math.max(1, Math.round(input.rating || 5))),
    roomStyle: input.roomStyle || 'Living Room',
    reviewText: input.reviewText.trim(),
    photoDataUrl: input.photoDataUrl,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  saveWallStorySubmissions([submission, ...existing]);
  return { ok: true, submission };
}

export function approveWallStoryReview(
  submissionId: string,
  options?: {
    verifiedPurchaseAmount?: number;
    expiryDays?: number;
    maxDiscountCap?: number | null;
    adminNote?: string;
  }
): WallStoryReviewSubmission | null {
  const settings = loadWallStoriesSettings();
  const list = loadWallStorySubmissions();
  const idx = list.findIndex((s) => s.id === submissionId);
  if (idx === -1) return null;

  const target = list[idx];
  // Enforce one reward per order even at approval time
  if (settings.oneRewardPerOrder) {
    const alreadyApprovedForOrder = list.find(
      (s) =>
        s.id !== submissionId &&
        normalizeOrderId(s.orderId) === normalizeOrderId(target.orderId) &&
        s.status === 'approved'
    );
    if (alreadyApprovedForOrder) {
      throw new Error(`Order ${target.orderId} already has an approved reward coupon.`);
    }
  }

  const verifiedAmount = Math.max(
    1,
    Math.round(options?.verifiedPurchaseAmount ?? target.verifiedPurchaseAmount)
  );
  const tier = resolveRewardTierForAmount(verifiedAmount, settings);
  const expiryDays = Math.max(1, Math.round(options?.expiryDays ?? settings.defaultExpiryDays));
  const maxCap = computeEffectiveMaxCap(tier, settings, options?.maxDiscountCap);

  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + expiryDays * 24 * 60 * 60 * 1000);

  const coupon: WallStoryCoupon = {
    code: target.coupon?.code || generateWallStoryCouponCode(target.orderId),
    orderId: target.orderId,
    customerName: target.customerName,
    customerContact: target.customerContact,
    tierId: tier.id,
    tierLabel: tier.label,
    discountPercent: tier.discountPercent,
    maxDiscountCap: maxCap,
    verifiedPurchaseAmount: verifiedAmount,
    issuedAt: issuedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    redeemedAt: target.coupon?.redeemedAt,
    redeemedOnOrderId: target.coupon?.redeemedOnOrderId,
    revoked: false,
  };

  const updated: WallStoryReviewSubmission = {
    ...target,
    verifiedPurchaseAmount: verifiedAmount,
    status: 'approved',
    adminNote: options?.adminNote?.trim() || target.adminNote,
    reviewedAt: issuedAt.toISOString(),
    coupon,
  };

  const next = [...list];
  next[idx] = updated;
  saveWallStorySubmissions(next);
  return updated;
}

export function rejectWallStoryReview(submissionId: string, adminNote?: string): void {
  const list = loadWallStorySubmissions();
  const next = list.map((s) =>
    s.id === submissionId
      ? {
          ...s,
          status: 'rejected' as const,
          adminNote: adminNote?.trim() || s.adminNote,
          reviewedAt: new Date().toISOString(),
        }
      : s
  );
  saveWallStorySubmissions(next);
}

export function revokeOrRestoreCoupon(submissionId: string, revoked: boolean): void {
  const list = loadWallStorySubmissions();
  const next = list.map((s) =>
    s.id === submissionId && s.coupon
      ? {
          ...s,
          coupon: { ...s.coupon, revoked },
        }
      : s
  );
  saveWallStorySubmissions(next);
}

export function validateWallStoryCoupon(
  rawCode: string,
  cartSubtotal: number
): CouponValidationResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, error: 'Please enter a reward coupon code.', discountAmount: 0 };
  }

  const list = loadWallStorySubmissions();
  const match = list.find(
    (s) => s.status === 'approved' && s.coupon && s.coupon.code.toUpperCase() === code
  );

  if (!match || !match.coupon) {
    return {
      valid: false,
      error: 'Coupon code not found or not yet approved by WALLORA.',
      discountAmount: 0,
    };
  }

  const coupon = match.coupon;
  if (coupon.revoked) {
    return { valid: false, error: 'This reward coupon has been deactivated by admin.', discountAmount: 0 };
  }
  if (coupon.redeemedAt) {
    return {
      valid: false,
      error: `This single-use reward coupon was already redeemed on ${new Date(
        coupon.redeemedAt
      ).toLocaleDateString('en-IN')}.`,
      discountAmount: 0,
    };
  }
  if (Date.now() > new Date(coupon.expiresAt).getTime()) {
    return {
      valid: false,
      error: `This reward coupon expired on ${new Date(coupon.expiresAt).toLocaleDateString('en-IN')}.`,
      discountAmount: 0,
    };
  }

  const rawDiscount = Math.round((Math.max(0, cartSubtotal) * coupon.discountPercent) / 100);
  const discountAmount =
    coupon.maxDiscountCap && coupon.maxDiscountCap > 0
      ? Math.min(rawDiscount, coupon.maxDiscountCap)
      : rawDiscount;

  return {
    valid: true,
    coupon,
    discountAmount,
  };
}

export function markCouponRedeemed(rawCode: string, nextOrderId: string): void {
  const code = rawCode.trim().toUpperCase();
  if (!code) return;
  const list = loadWallStorySubmissions();
  const now = new Date().toISOString();
  const next = list.map((s) =>
    s.coupon && s.coupon.code.toUpperCase() === code
      ? {
          ...s,
          coupon: {
            ...s.coupon,
            redeemedAt: now,
            redeemedOnOrderId: nextOrderId,
          },
        }
      : s
  );
  saveWallStorySubmissions(next);
}

/**
 * Compresses an uploaded image file to max 960px JPEG Data URL so multiple photo reviews persist reliably.
 */
export function compressWallReviewPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const isHeic =
      /\.heic|\.heif/i.test(file.name) ||
      file.type.includes('heic') ||
      file.type.includes('heif');
    if (isHeic) {
      reject(new Error('HEIC photo detected — please upload a JPG or PNG photo of your wall.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Empty image data.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format. Please use JPG or PNG.'));
      img.onload = () => {
        const maxDim = 960;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export function useWallStoriesStore() {
  const [settings, setSettings] = useState<WallStoriesCampaignSettings>(() =>
    loadWallStoriesSettings()
  );
  const [submissions, setSubmissions] = useState<WallStoryReviewSubmission[]>(() =>
    loadWallStorySubmissions()
  );
  const [orders, setOrders] = useState<WalloraOrderRecord[]>(() => loadWalloraOrders());

  useEffect(() => {
    const sync = () => {
      setSettings(loadWallStoriesSettings());
      setSubmissions(loadWallStorySubmissions());
      setOrders(loadWalloraOrders());
    };
    window.addEventListener(UPDATE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(UPDATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return {
    settings,
    submissions,
    orders,
    updateSettings: (next: WallStoriesCampaignSettings) => {
      setSettings(next);
      saveWallStoriesSettings(next);
    },
    updateSubmissions: (next: WallStoryReviewSubmission[]) => {
      setSubmissions(next);
      saveWallStorySubmissions(next);
    },
    updateOrders: (next: WalloraOrderRecord[]) => {
      setOrders(next);
      saveWalloraOrders(next);
    },
  };
}
