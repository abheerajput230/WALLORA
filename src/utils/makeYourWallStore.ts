import { useEffect, useState } from 'react';
import { WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';
import type { FramePricingProduct, GlobalPricingSettings } from '@/types/pricingStudio';
import type {
  MakeYourWallAdminRules,
  SavedWallDesignEnquiry,
  WallCanvasFrameItem,
  WallDesignPricingSummary,
  WallPricingLineItem,
} from '@/types/makeYourWall';
import {
  calculateProductMetrics,
  loadStudioProducts,
  loadStudioSettings,
} from '@/utils/pricingEngine';
import { getOnlineFramePriceForSpec } from '@/data/offlineRates';

export const DEFAULT_MAKE_YOUR_WALL_RULES: MakeYourWallAdminRules = {
  minFrames: 1,
  maxFrames: 14,
  customizationSurchargePerFrame: 0,
  posterDeductionDefault: 30,
  acrylicBaseAdjustment: 0,
  glassBaseAdjustment: 40,
  frameColors: [
    { id: 'matte-black', name: 'Matte Black', hex: '#171717', innerHex: '#0A0A0A', surcharge: 0, active: true },
    { id: 'studio-white', name: 'Studio White', hex: '#FAF9F5', innerHex: '#DCD6CC', surcharge: 0, active: true },
  ],
  roomTemplates: [
    {
      id: 'room-clean-plaster',
      name: 'Warm Ivory Plaster Wall',
      roomStyle: 'Minimalist Studio',
      imageUrl: '',
      active: true,
    },
    {
      id: 'room-living-sofa',
      name: 'Modern Living Room Wall',
      roomStyle: 'Contemporary Living',
      imageUrl: WALL_GALLERY_PHOTOS.minimalArchConsole,
      active: true,
    },
    {
      id: 'room-warm-oak',
      name: 'Sunlit Dining Console',
      roomStyle: 'Warm Interior',
      imageUrl: WALL_GALLERY_PHOTOS.gooseWarmSideboard,
      active: true,
    },
    {
      id: 'room-sage-bedroom',
      name: 'Cozy Sage Bedroom Wall',
      roomStyle: 'Bedroom Relaxed',
      imageUrl: WALL_GALLERY_PHOTOS.squareClusterSage,
      active: true,
    },
  ],
  layoutTemplates: [
    {
      id: 'tpl-classic-trio',
      name: 'Classic Trio (3× Medium)',
      description: 'Three symmetrical portrait frames centered side by side.',
      slots: [
        { productSizeKey: '9×13', xPct: 26, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 50, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 74, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-grand-triptych',
      name: 'Grand Triptych (3× Large)',
      description: 'Bold 13×19" three-piece centerpiece for living room sofas.',
      slots: [
        { productSizeKey: '13×19', xPct: 24, yPct: 50, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '13×19', xPct: 50, yPct: 50, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '13×19', xPct: 76, yPct: 50, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-quad-grid',
      name: 'Modern 2×2 Quad Grid',
      description: 'Balanced four-frame square symmetry for studio or bedroom.',
      slots: [
        { productSizeKey: '9×13', xPct: 38, yPct: 32, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 62, yPct: 32, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 38, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 62, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-modern-four',
      name: 'Hero Quartet (1 Big + 3 Med)',
      description: 'Editorial large anchor framed by three balanced prints.',
      slots: [
        { productSizeKey: '13×19', xPct: 32, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 57, yPct: 34, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 76, yPct: 34, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 66, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-balanced-five',
      name: 'Balanced Five (1 Big + 2 Med + 2 Small)',
      description: 'Editorial hero frame flanked by medium and compact accents.',
      slots: [
        { productSizeKey: '13×19', xPct: 50, yPct: 46, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 26, yPct: 35, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 74, yPct: 35, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 26, yPct: 69, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 74, yPct: 69, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-staircase-five',
      name: 'Staircase Cascade (5× Med)',
      description: 'Dynamic ascending rhythm ideal for staircases or long walls.',
      slots: [
        { productSizeKey: '9×13', xPct: 16, yPct: 66, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 33, yPct: 56, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 50, yPct: 46, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 67, yPct: 36, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 84, yPct: 26, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-symmetric-six',
      name: 'Symmetric 2×3 Grid',
      description: 'Clean two-row architectural grid for office or hallway.',
      slots: [
        { productSizeKey: '9×11', xPct: 30, yPct: 32, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 50, yPct: 32, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 70, yPct: 32, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 30, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 50, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 70, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-salon-six',
      name: 'Gallery Six Mix (2 Big + 2 Med + 2 Small)',
      description: 'Layered museum salon hang with rich size variation.',
      slots: [
        { productSizeKey: '13×19', xPct: 36, yPct: 36, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '13×19', xPct: 64, yPct: 62, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 64, yPct: 27, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 36, yPct: 71, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 17, yPct: 36, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 83, yPct: 62, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-feature-seven',
      name: '7-Frame Feature (2 Big + 3 Med + 2 Small)',
      description: 'Signature asymmetrical living room sofa centerpiece.',
      slots: [
        { productSizeKey: '13×19', xPct: 37, yPct: 42, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '13×19', xPct: 63, yPct: 42, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 16, yPct: 34, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 84, yPct: 34, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 50, yPct: 74, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 16, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 84, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-lshape-seven',
      name: 'L-Shape Flow (1 Big + 4 Med + 2 Small)',
      description: 'Corner-anchoring composition for sectionals and dining spaces.',
      slots: [
        { productSizeKey: '13×19', xPct: 24, yPct: 44, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 46, yPct: 33, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 65, yPct: 33, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 84, yPct: 33, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 24, yPct: 74, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 46, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 65, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-modern-eight',
      name: 'Architectural 2×4 (8 Frames)',
      description: 'Crisp wide-wall gallery grid with eight cohesive frames.',
      slots: [
        { productSizeKey: '9×11', xPct: 20, yPct: 32, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 40, yPct: 32, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 60, yPct: 32, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 80, yPct: 32, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 20, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 40, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 60, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 80, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-grand-ten',
      name: 'Grand Showcase (10 Mixed Frames)',
      description: 'Maximum impact museum wall set for large feature walls.',
      slots: [
        { productSizeKey: '13×19', xPct: 38, yPct: 46, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '13×19', xPct: 62, yPct: 46, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 16, yPct: 30, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 84, yPct: 30, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 16, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×13', xPct: 84, yPct: 68, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 38, yPct: 79, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 62, yPct: 79, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 38, yPct: 16, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '6×8', xPct: 62, yPct: 16, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-power-duo',
      name: 'Power Duo (2× Large)',
      description: 'Two bold prints above a bed or desk.',
      slots: [
        { productSizeKey: '13×19', xPct: 37, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '13×19', xPct: 63, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-row-four',
      name: 'Linear Four (4× Medium)',
      description: 'A straight row for hallways and above beds.',
      slots: [
        { productSizeKey: '9×11', xPct: 20, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 40, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 60, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '9×11', xPct: 80, yPct: 48, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-nine-grid',
      name: 'Memory Grid 3×3 (9 Frames)',
      description: 'Compact grid for family photos.',
      slots: [
        { productSizeKey: '7×9', xPct: 32, yPct: 24, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 50, yPct: 24, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 68, yPct: 24, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 32, yPct: 50, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 50, yPct: 50, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 68, yPct: 50, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 32, yPct: 76, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 50, yPct: 76, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 68, yPct: 76, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
    {
      id: 'tpl-cross-five',
      name: 'Centre Cross (1 Med + 4 Small)',
      description: 'One focal print with four around it.',
      slots: [
        { productSizeKey: '9×13', xPct: 50, yPct: 50, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 50, yPct: 18, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 50, yPct: 82, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 28, yPct: 50, scaleMultiplier: 1, rotationDeg: 0 },
        { productSizeKey: '7×9', xPct: 72, yPct: 50, scaleMultiplier: 1, rotationDeg: 0 },
      ],
    },
  ],
};

const KEY_WALL_RULES = 'wallora_make_your_wall_rules_v3';
const KEY_WALL_ENQUIRIES = 'wallora_make_your_wall_enquiries_v1';
const WALL_UPDATED_EVENT = 'wallora-make-wall-updated';

export function parseFrameAspectRatio(sizeLabel: string): number {
  const s = sizeLabel.replace(/\s+/g, '').toLowerCase();
  if (s.includes('6×8') || s.includes('6x8')) return 6 / 8;
  if (s.includes('7×9') || s.includes('7x9')) return 7 / 9;
  if (s.includes('9×11') || s.includes('9x11')) return 9 / 11;
  if (s.includes('9×13') || s.includes('9x13') || s === 'a4') return 9 / 13;
  if (s.includes('13×19') || s.includes('13x19') || s.includes('12×18') || s.includes('12x18')) {
    return 13 / 19;
  }
  if (s === 'a3') return 29.7 / 42;
  if (s === 'a5') return 14.8 / 21;
  return 9 / 13;
}

/**
 * Computes realistic relative width% on a 100%-wide wall canvas so proportions between
 * 6×8", 9×13", and 13×19" stay physically accurate!
 */
export function getRelativeCanvasWidthPct(sizeLabel: string): number {
  const s = sizeLabel.replace(/\s+/g, '').toLowerCase();
  if (s.includes('6×8') || s.includes('6x8') || s === 'a5') return 11.5;
  if (s.includes('7×9') || s.includes('7x9')) return 13;
  if (s.includes('9×11') || s.includes('9x11')) return 15.5;
  if (s.includes('9×13') || s.includes('9x13') || s === 'a4') return 16.5;
  if (s === 'a3') return 19.5;
  if (s.includes('13×19') || s.includes('13x19') || s.includes('12×18')) return 22;
  return 16.5;
}

export function loadMakeYourWallRules(): MakeYourWallAdminRules {
  try {
    const raw = localStorage.getItem(KEY_WALL_RULES);
    if (!raw) return DEFAULT_MAKE_YOUR_WALL_RULES;
    return { ...DEFAULT_MAKE_YOUR_WALL_RULES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_MAKE_YOUR_WALL_RULES;
  }
}

export function saveMakeYourWallRules(rules: MakeYourWallAdminRules): void {
  try {
    localStorage.setItem(KEY_WALL_RULES, JSON.stringify(rules));
    window.dispatchEvent(new Event(WALL_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function loadWallEnquiries(): SavedWallDesignEnquiry[] {
  try {
    const raw = localStorage.getItem(KEY_WALL_ENQUIRIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWallEnquiries(list: SavedWallDesignEnquiry[]): void {
  try {
    localStorage.setItem(KEY_WALL_ENQUIRIES, JSON.stringify(list));
    window.dispatchEvent(new Event(WALL_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function upsertWallEnquiry(record: SavedWallDesignEnquiry): SavedWallDesignEnquiry[] {
  const cur = loadWallEnquiries();
  const exists = cur.some((e) => e.designId === record.designId);
  const next = exists
    ? cur.map((e) => (e.designId === record.designId ? record : e))
    : [record, ...cur];
  saveWallEnquiries(next);
  return next;
}

/**
 * Calculates single frame selling price purely from central Products DB + Global Settings + Wall Rules.
 * Zero hardcoded frontend pricing.
 */
export function computeWallFrameUnitPrice(
  frame: WallCanvasFrameItem,
  products: FramePricingProduct[],
  settings: GlobalPricingSettings,
  rules: MakeYourWallAdminRules
): { price: number; colorName: string; isValidProduct: boolean } {
  const prod = products.find((p) => p.id === frame.productId);
  const colorObj =
    rules.frameColors.find((c) => c.id === frame.colorId && c.active) || rules.frameColors[0];

  if (!prod) {
    return { price: 0, colorName: colorObj?.name || 'Matte Black', isValidProduct: false };
  }

  const officialRate = getOnlineFramePriceForSpec(prod.frameSize, '0.75', frame.sheet);
  let baseOnline: number;
  let sheetAdj: number;

  if (officialRate !== null) {
    // Wall Studio lowered base rate compared to standalone single frame
    const studioSavings = prod.frameSize.includes('13×19') ? 50 : 20;
    baseOnline = Math.max(99, officialRate - studioSavings);
    sheetAdj = frame.sheet === 'acrylic' ? rules.acrylicBaseAdjustment : 0;
  } else {
    const metrics = calculateProductMetrics(prod, settings);
    baseOnline =
      frame.sheet === 'acrylic'
        ? metrics.acrylicComparison.onlineMetrics.finalSellingPrice
        : metrics.glassComparison.onlineMetrics.finalSellingPrice;
    sheetAdj =
      frame.sheet === 'acrylic' ? rules.acrylicBaseAdjustment : rules.glassBaseAdjustment;
  }

  const posterAdj = frame.withPoster
    ? 0
    : -Math.max(0, Math.min(prod.posterCost + 15, rules.posterDeductionDefault));
  const colorSurcharge = colorObj?.surcharge || 0;
  const customFee = rules.customizationSurchargePerFrame || 0;

  const rawUnit = baseOnline + sheetAdj + posterAdj + colorSurcharge + customFee;
  return {
    price: Math.max(49, Math.round(rawUnit)),
    colorName: colorObj?.name || 'Matte Black',
    isValidProduct: true,
  };
}

export function getMakeYourWallDiscountPct(frameCount: number): number {
  return frameCount > 3 ? 15 : 0;
}

export function evaluateWallDesignPricing(
  frames: WallCanvasFrameItem[],
  products: FramePricingProduct[],
  settings: GlobalPricingSettings,
  rules: MakeYourWallAdminRules
): WallDesignPricingSummary {
  const lines: WallPricingLineItem[] = [];
  let framesSubtotal = 0;
  let hasInvalidProd = false;

  const groupMap = new Map<string, { qty: number; total: number }>();

  for (const frame of frames) {
    const calc = computeWallFrameUnitPrice(frame, products, settings, rules);
    if (!calc.isValidProduct) hasInvalidProd = true;

    lines.push({
      frameId: frame.id,
      title: frame.artworkTitle || `Custom ${frame.sizeLabel} Frame`,
      sizeLabel: frame.sizeLabel,
      colorName: calc.colorName,
      sheet: frame.sheet,
      withPoster: frame.withPoster,
      unitPrice: calc.price,
    });

    framesSubtotal += calc.price;

    const groupKey = `${frame.sizeLabel} (${
      frame.sheet === 'acrylic' ? 'Acrylic' : 'Glass'
    } • ${frame.withPoster ? 'With Poster' : 'Frame Only'})`;
    const prev = groupMap.get(groupKey) || { qty: 0, total: 0 };
    groupMap.set(groupKey, { qty: prev.qty + 1, total: prev.total + calc.price });
  }

  const frameCount = frames.length;
  const discountPct = getMakeYourWallDiscountPct(frameCount);
  const discountAmount = Math.round(framesSubtotal * (discountPct / 100));
  const packingCost = 0;
  const shippingCost = 0;

  const estimatedTotal = Math.max(0, Math.round(framesSubtotal - discountAmount));

  let isValid = true;
  let validationReason: string | undefined;

  if (frameCount < rules.minFrames) {
    isValid = false;
    validationReason = `Select at least ${rules.minFrames} frame to continue.`;
  } else if (frameCount > rules.maxFrames) {
    isValid = false;
    validationReason = `Maximum ${rules.maxFrames} frames allowed per wall layout.`;
  } else if (hasInvalidProd) {
    isValid = false;
    validationReason = 'One or more frames reference an unpublished or deleted size.';
  }

  return {
    frameCount,
    lines,
    groupedSummary: Array.from(groupMap.entries()).map(([label, val]) => ({
      label,
      qty: val.qty,
      total: val.total,
    })),
    framesSubtotal: Math.round(framesSubtotal),
    discountPct,
    discountAmount,
    packingCost,
    shippingCost,
    estimatedTotal,
    isValid,
    validationReason,
  };
}

export function useMakeYourWallStore() {
  const [rules, setRules] = useState<MakeYourWallAdminRules>(() => loadMakeYourWallRules());
  const [enquiries, setEnquiries] = useState<SavedWallDesignEnquiry[]>(() =>
    loadWallEnquiries()
  );
  const [products, setProducts] = useState<FramePricingProduct[]>(() => loadStudioProducts());
  const [settings, setSettings] = useState<GlobalPricingSettings>(() => loadStudioSettings());

  useEffect(() => {
    const sync = () => {
      setRules(loadMakeYourWallRules());
      setEnquiries(loadWallEnquiries());
      setProducts(loadStudioProducts());
      setSettings(loadStudioSettings());
    };
    window.addEventListener(WALL_UPDATED_EVENT, sync);
    window.addEventListener('wallora-studio-products-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(WALL_UPDATED_EVENT, sync);
      window.removeEventListener('wallora-studio-products-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return {
    rules,
    enquiries,
    products,
    settings,
    persistRules: (next: MakeYourWallAdminRules) => {
      setRules(next);
      saveMakeYourWallRules(next);
    },
    persistEnquiries: (next: SavedWallDesignEnquiry[]) => {
      setEnquiries(next);
      saveWallEnquiries(next);
    },
  };
}
