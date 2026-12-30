import type {
  ChannelBreakdown,
  ComboEconomics,
  ComboLineEvaluation,
  ComboPackage,
  ComboSuggestion,
  FramePricingProduct,
  FrontSheetOption,
  GlobalPricingSettings,
  ProductCalculatedMetrics,
  RoundingRule,
  SheetComparisonSummary,
} from '@/types/pricingStudio';

// Public storefront shell only — real factory costs and margins load from `/api/admin/data` after verified login.
export const DEFAULT_GLOBAL_SETTINGS: GlobalPricingSettings = {
  defaultOnlineMarginPct: 0,
  defaultOfflineMarginPct: 0,
  minAcceptableMarginPct: 0,
  onlinePackingCost: 0,
  offlinePackingCost: 0,
  acrylicPackingCost: 0,
  glassPackingSurcharge: 0,
  shippingCost: 0,
  homeDeliveryCost: 0,
  platformCommissionPct: 0,
  paymentFeePct: 0,
  rtoReservePct: 0,
  roundingRule: 'nearest5',
  comboPerItemPackCost: 0,
  comboBaseShippingCost: 0,
};

const THUMB_BLACK_FRAME =
  'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500&auto=format&fit=crop&q=80';
const THUMB_MINIMAL_ART =
  'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500&auto=format&fit=crop&q=80';
const THUMB_LARGE_WALL =
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=500&auto=format&fit=crop&q=80';
const THUMB_ACCENT_SMALL =
  'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=500&auto=format&fit=crop&q=80';

export const DEFAULT_STUDIO_PRODUCTS: FramePricingProduct[] = [
  {
    id: 'wlr-6x8-acr-050',
    name: 'Small Accent Frame 6×8" (Clear Glass)',
    sku: 'WLR-6X8-GLS-075',
    frameSize: '6×8',
    dimensions: '6×8" Outer • 5×7" Poster',
    material: 'Engineered Pine Wood',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_ACCENT_SMALL,
    rawFrameCost: 0,
    rawIncludesMdf: false,
    mdfCost: 0,
    acrylicCost: 0,
    glassCost: 0,
    posterCost: 0,
    otherExpenses: 0,
    overrideGlobals: true,
    onlinePackingCost: 0,
    offlinePackingCost: 0,
    onlineShippingCost: 0,
    offlineDeliveryCost: 0,
    platformCommissionPct: 0,
    paymentFeePct: 0,
    rtoReservePct: 0,
    desiredOnlineMarginPct: 0,
    desiredOfflineMarginPct: 0,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-7x9-acr-050',
    name: 'Compact Desk Frame 7×9" (Clear Glass)',
    sku: 'WLR-7X9-GLS-075',
    frameSize: '7×9',
    dimensions: '7×9" Outer • 6×8" Poster',
    material: 'Engineered Pine Wood',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_MINIMAL_ART,
    rawFrameCost: 0,
    rawIncludesMdf: false,
    mdfCost: 0,
    acrylicCost: 0,
    glassCost: 0,
    posterCost: 0,
    otherExpenses: 0,
    overrideGlobals: true,
    onlinePackingCost: 0,
    offlinePackingCost: 0,
    onlineShippingCost: 0,
    offlineDeliveryCost: 0,
    platformCommissionPct: 0,
    paymentFeePct: 0,
    rtoReservePct: 0,
    desiredOnlineMarginPct: 0,
    desiredOfflineMarginPct: 0,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-9x11-acr-050',
    name: 'Medium Wall Frame 9×11" (Clear Glass)',
    sku: 'WLR-9X11-GLS-075',
    frameSize: '9×11',
    dimensions: '9×11" Outer • 8×10" Poster',
    material: 'Matte Black Moulding',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_MINIMAL_ART,
    rawFrameCost: 0,
    rawIncludesMdf: false,
    mdfCost: 0,
    acrylicCost: 0,
    glassCost: 0,
    posterCost: 0,
    otherExpenses: 0,
    overrideGlobals: true,
    onlinePackingCost: 0,
    offlinePackingCost: 0,
    onlineShippingCost: 0,
    offlineDeliveryCost: 0,
    platformCommissionPct: 0,
    paymentFeePct: 0,
    rtoReservePct: 0,
    desiredOnlineMarginPct: 0,
    desiredOfflineMarginPct: 0,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-9x13-acr-050',
    name: 'Signature A4 Frame 9×13" (0.75" Clear Glass)',
    sku: 'WLR-9X13-GLS-075',
    frameSize: '9×13',
    dimensions: '9×13" Outer • A4 8×12" Poster',
    material: 'Matte Black Moulding',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_BLACK_FRAME,
    rawFrameCost: 0,
    rawIncludesMdf: false,
    mdfCost: 0,
    acrylicCost: 0,
    glassCost: 0,
    posterCost: 0,
    otherExpenses: 0,
    overrideGlobals: true,
    onlinePackingCost: 0,
    offlinePackingCost: 0,
    onlineShippingCost: 0,
    offlineDeliveryCost: 0,
    platformCommissionPct: 0,
    paymentFeePct: 0,
    rtoReservePct: 0,
    desiredOnlineMarginPct: 0,
    desiredOfflineMarginPct: 0,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-9x13-gls-075',
    name: 'Gallery Wide Frame 9×13" (1" Clear Glass)',
    sku: 'WLR-9X13-GLS-100',
    frameSize: '9×13',
    dimensions: '9×13" Outer • A4 8×12" Poster',
    material: 'Heavy 1.0" Wood Moulding',
    borderWidth: '1.0"',
    activeSheet: 'glass',
    thumbnail: THUMB_BLACK_FRAME,
    rawFrameCost: 0,
    rawIncludesMdf: false,
    mdfCost: 0,
    acrylicCost: 0,
    glassCost: 0,
    posterCost: 0,
    otherExpenses: 0,
    overrideGlobals: true,
    onlinePackingCost: 0,
    offlinePackingCost: 0,
    onlineShippingCost: 0,
    offlineDeliveryCost: 0,
    platformCommissionPct: 0,
    paymentFeePct: 0,
    rtoReservePct: 0,
    desiredOnlineMarginPct: 0,
    desiredOfflineMarginPct: 0,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'wlr-13x19-acr-050',
    name: 'Big Statement Frame 13×19" (Clear Glass)',
    sku: 'WLR-13X19-GLS-075',
    frameSize: '13×19',
    dimensions: '13×19" Outer • A3 12×18" Poster',
    material: 'Solid Gallery Moulding',
    borderWidth: '0.75"',
    activeSheet: 'glass',
    thumbnail: THUMB_LARGE_WALL,
    rawFrameCost: 0,
    rawIncludesMdf: false,
    mdfCost: 0,
    acrylicCost: 0,
    glassCost: 0,
    posterCost: 0,
    otherExpenses: 0,
    overrideGlobals: true,
    onlinePackingCost: 0,
    offlinePackingCost: 0,
    onlineShippingCost: 0,
    offlineDeliveryCost: 0,
    platformCommissionPct: 0,
    paymentFeePct: 0,
    rtoReservePct: 0,
    desiredOnlineMarginPct: 0,
    desiredOfflineMarginPct: 0,
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
];

export const DEFAULT_COMBO_PACKAGES: ComboPackage[] = [
  {
    id: 'combo-699',
    name: 'WALLORA Combo – ₹699',
    customerBudget: 699,
    description: 'Starter room wall combo crafted for desks, dorms, or bedside pairs.',
    items: [
      { productId: 'wlr-9x13-acr-050', quantity: 1 },
      { productId: 'wlr-6x8-acr-050', quantity: 1 },
    ],
  },
  {
    id: 'combo-1199',
    name: 'WALLORA Combo – ₹1199',
    customerBudget: 1199,
    description: 'Our signature living room combo mixing big hero frames with small accents.',
    items: [
      { productId: 'wlr-13x19-acr-050', quantity: 1 },
      { productId: 'wlr-6x8-acr-050', quantity: 2 },
    ],
  },
  {
    id: 'combo-1599',
    name: 'WALLORA Combo – ₹1599',
    customerBudget: 1599,
    description: 'Complete multi-frame sofa feature set with balanced hierarchy.',
    items: [
      { productId: 'wlr-13x19-acr-050', quantity: 1 },
      { productId: 'wlr-9x13-acr-050', quantity: 2 },
    ],
  },
  {
    id: 'combo-1899',
    name: 'WALLORA Combo – ₹1899',
    customerBudget: 1899,
    description: 'Full gallery collector bundle covering focal & accent dimensions.',
    items: [
      { productId: 'wlr-13x19-acr-050', quantity: 2 },
      { productId: 'wlr-9x11-acr-050', quantity: 1 },
    ],
  },
];

const KEY_SETTINGS = 'wallora_studio_settings_v1';
const KEY_PRODUCTS = 'wallora_studio_products_v1';
const KEY_COMBOS = 'wallora_studio_combos_v1';

export function loadStudioSettings(): GlobalPricingSettings {
  try {
    const raw = localStorage.getItem(KEY_SETTINGS);
    if (!raw) return DEFAULT_GLOBAL_SETTINGS;
    return { ...DEFAULT_GLOBAL_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_GLOBAL_SETTINGS;
  }
}

export function saveStudioSettings(settings: GlobalPricingSettings): void {
  try {
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function loadStudioProducts(): FramePricingProduct[] {
  try {
    const raw = localStorage.getItem(KEY_PRODUCTS);
    if (!raw) return DEFAULT_STUDIO_PRODUCTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_STUDIO_PRODUCTS;
  } catch {
    return DEFAULT_STUDIO_PRODUCTS;
  }
}

export function saveStudioProducts(products: FramePricingProduct[]): void {
  try {
    localStorage.setItem(KEY_PRODUCTS, JSON.stringify(products));
    window.dispatchEvent(new Event('wallora-studio-products-updated'));
  } catch {
    // ignore storage errors
  }
}

export function loadStudioCombos(): ComboPackage[] {
  try {
    const raw = localStorage.getItem(KEY_COMBOS);
    if (!raw) return DEFAULT_COMBO_PACKAGES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_COMBO_PACKAGES;
  } catch {
    return DEFAULT_COMBO_PACKAGES;
  }
}

export function saveStudioCombos(combos: ComboPackage[]): void {
  try {
    localStorage.setItem(KEY_COMBOS, JSON.stringify(combos));
  } catch {
    // ignore storage errors
  }
}

export function applyRounding(value: number, rule: RoundingRule): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  switch (rule) {
    case 'nearest1':
      return Math.round(value);
    case 'nearest5':
      return Math.round(value / 5) * 5;
    case 'charm9': {
      const baseTen = Math.round(value / 10) * 10;
      const candidate = baseTen - 1;
      return candidate > 0 ? candidate : Math.round(value);
    }
    case 'none':
    default:
      return Number(value.toFixed(2));
  }
}

export function getEffectiveSettingsForProduct(
  product: FramePricingProduct,
  globals: GlobalPricingSettings
) {
  if (!product.overrideGlobals) {
    return {
      onlinePacking: globals.onlinePackingCost,
      offlinePacking: globals.offlinePackingCost,
      shipping: globals.shippingCost,
      homeDelivery: globals.homeDeliveryCost,
      platformPct: globals.platformCommissionPct,
      paymentPct: globals.paymentFeePct,
      rtoPct: globals.rtoReservePct,
      onlineMarginPct: globals.defaultOnlineMarginPct,
      offlineMarginPct: globals.defaultOfflineMarginPct,
    };
  }
  return {
    onlinePacking: product.onlinePackingCost,
    offlinePacking: product.offlinePackingCost,
    shipping: product.onlineShippingCost,
    homeDelivery: product.offlineDeliveryCost,
    platformPct: product.platformCommissionPct,
    paymentPct: product.paymentFeePct,
    rtoPct: product.rtoReservePct,
    onlineMarginPct: product.desiredOnlineMarginPct,
    offlineMarginPct: product.desiredOfflineMarginPct,
  };
}

export function calculateChannelMetrics(
  product: FramePricingProduct,
  sheet: FrontSheetOption,
  channel: 'online' | 'offline',
  globals: GlobalPricingSettings
): ChannelBreakdown {
  const eff = getEffectiveSettingsForProduct(product, globals);
  const mdfCostEffective = product.rawIncludesMdf ? 0 : product.mdfCost;
  const frontSheetCost = sheet === 'acrylic' ? product.acrylicCost : product.glassCost;

  // 1. Product Cost: actual money spent making the frame + poster
  const productCost =
    (Number(product.rawFrameCost) || 0) +
    (Number(mdfCostEffective) || 0) +
    (Number(frontSheetCost) || 0) +
    (Number(product.posterCost) || 0) +
    (Number(product.otherExpenses) || 0);

  // Sheet-aware packaging (glass automatically adds protective glass surcharge!)
  const sheetPackAddon =
    sheet === 'glass' ? globals.glassPackingSurcharge : globals.acrylicPackingCost;
  const packagingCost =
    (channel === 'online' ? eff.onlinePacking : eff.offlinePacking) + sheetPackAddon;
  const shippingCost = channel === 'online' ? eff.shipping : eff.homeDelivery;

  const fixedCostBeforeFees = productCost + packagingCost + shippingCost;

  const desiredMargin = channel === 'online' ? eff.onlineMarginPct : eff.offlineMarginPct;
  const platformPct = channel === 'online' ? eff.platformPct : 0;
  const paymentPct = channel === 'online' ? eff.paymentPct : 0;
  const rtoPct = channel === 'online' ? eff.rtoPct : 0;

  // Strict Profit Margin formula: SellingPrice = Cost / (1 - TotalMarginAndPercentFees / 100)
  const combinedSlicePct = Math.min(92, Math.max(0, desiredMargin + platformPct + paymentPct + rtoPct));
  const denominator = Math.max(0.08, 1 - combinedSlicePct / 100);
  const rawCalculatedPrice = fixedCostBeforeFees / denominator;
  const finalSellingPrice = applyRounding(rawCalculatedPrice, globals.roundingRule);

  const platformFee = channel === 'online' ? (finalSellingPrice * platformPct) / 100 : 0;
  const paymentFee = channel === 'online' ? (finalSellingPrice * paymentPct) / 100 : 0;
  const rtoReserve = channel === 'online' ? (finalSellingPrice * rtoPct) / 100 : 0;

  const totalCost = fixedCostBeforeFees + platformFee + paymentFee + rtoReserve;
  const profitRupees = finalSellingPrice - totalCost;
  const profitMarginPct = finalSellingPrice > 0 ? (profitRupees / finalSellingPrice) * 100 : 0;

  return {
    sheet,
    productCost: Number(productCost.toFixed(2)),
    packagingCost: Number(packagingCost.toFixed(2)),
    shippingCost: Number(shippingCost.toFixed(2)),
    platformFee: Number(platformFee.toFixed(2)),
    paymentFee: Number(paymentFee.toFixed(2)),
    rtoReserve: Number(rtoReserve.toFixed(2)),
    totalCost: Number(totalCost.toFixed(2)),
    rawCalculatedPrice: Number(rawCalculatedPrice.toFixed(2)),
    finalSellingPrice: Number(finalSellingPrice.toFixed(2)),
    profitRupees: Number(profitRupees.toFixed(2)),
    profitMarginPct: Number(profitMarginPct.toFixed(2)),
    isBelowMinMargin: profitMarginPct < globals.minAcceptableMarginPct,
  };
}

export function calculateProductMetrics(
  product: FramePricingProduct,
  globals: GlobalPricingSettings
): ProductCalculatedMetrics {
  const acrylicOnline = calculateChannelMetrics(product, 'acrylic', 'online', globals);
  const acrylicOffline = calculateChannelMetrics(product, 'acrylic', 'offline', globals);
  const glassOnline = calculateChannelMetrics(product, 'glass', 'online', globals);
  const glassOffline = calculateChannelMetrics(product, 'glass', 'offline', globals);

  const acrylicComparison: SheetComparisonSummary = {
    sheet: 'acrylic',
    label: 'Option A: Acrylic Sheet',
    materialCost: acrylicOnline.productCost,
    onlinePackagingCost: acrylicOnline.packagingCost,
    offlinePackagingCost: acrylicOffline.packagingCost,
    onlineMetrics: acrylicOnline,
    offlineMetrics: acrylicOffline,
  };

  const glassComparison: SheetComparisonSummary = {
    sheet: 'glass',
    label: 'Option B: Clear Glass',
    materialCost: glassOnline.productCost,
    onlinePackagingCost: glassOnline.packagingCost,
    offlinePackagingCost: glassOffline.packagingCost,
    onlineMetrics: glassOnline,
    offlineMetrics: glassOffline,
  };

  const activeOnline = product.activeSheet === 'glass' ? glassOnline : acrylicOnline;
  const activeOffline = product.activeSheet === 'glass' ? glassOffline : acrylicOffline;

  return {
    activeOnline,
    activeOffline,
    onlineVsOfflineDiff: Number(
      (activeOnline.finalSellingPrice - activeOffline.finalSellingPrice).toFixed(2)
    ),
    acrylicComparison,
    glassComparison,
  };
}

export function evaluateComboEconomics(
  combo: ComboPackage,
  products: FramePricingProduct[],
  globals: GlobalPricingSettings
): ComboEconomics {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const lines: ComboLineEvaluation[] = [];

  let totalSelectedSellingValue = 0;
  let totalProductCost = 0;
  let totalFramesCount = 0;
  let hasGlassItem = false;

  for (const item of combo.items) {
    if (item.quantity <= 0) continue;
    const prod = productMap.get(item.productId);
    if (!prod) continue;

    const metrics = calculateProductMetrics(prod, globals);
    const unitOnlineSelling = metrics.activeOnline.finalSellingPrice;
    const unitProductCost = metrics.activeOnline.productCost;
    const lineOnlineSelling = unitOnlineSelling * item.quantity;
    const lineProductCost = unitProductCost * item.quantity;

    if (prod.activeSheet === 'glass') hasGlassItem = true;

    lines.push({
      product: prod,
      quantity: item.quantity,
      unitOnlineSelling,
      unitProductCost,
      lineOnlineSelling,
      lineProductCost,
    });

    totalSelectedSellingValue += lineOnlineSelling;
    totalProductCost += lineProductCost;
    totalFramesCount += item.quantity;
  }

  const remainingRaw = combo.customerBudget - totalSelectedSellingValue;
  const remainingCustomerBudget = Math.max(0, Number(remainingRaw.toFixed(2)));
  const overBudgetAmount = remainingRaw < 0 ? Number(Math.abs(remainingRaw).toFixed(2)) : 0;

  const packingCost =
    combo.customPackingCost !== undefined
      ? combo.customPackingCost
      : totalFramesCount === 0
        ? 0
        : totalFramesCount * globals.comboPerItemPackCost +
          (hasGlassItem ? globals.glassPackingSurcharge : globals.acrylicPackingCost);

  const shippingCost =
    combo.customShippingCost !== undefined
      ? combo.customShippingCost
      : totalFramesCount === 0
        ? 0
        : globals.comboBaseShippingCost + Math.max(0, totalFramesCount - 2) * 12;

  const platformAndPaymentFees =
    (combo.customerBudget * (globals.platformCommissionPct + globals.paymentFeePct)) / 100;
  const rtoReserve = (combo.customerBudget * globals.rtoReservePct) / 100;

  const totalComboCost =
    totalProductCost + packingCost + shippingCost + platformAndPaymentFees + rtoReserve;
  const netProfit = combo.customerBudget - totalComboCost;
  const netProfitMarginPct =
    combo.customerBudget > 0 ? (netProfit / combo.customerBudget) * 100 : 0;

  // CTO Profit Protection: Max remaining manufacturing cost that keeps net margin >= minAcceptableMarginPct
  const requiredMinProfit = (combo.customerBudget * globals.minAcceptableMarginPct) / 100;
  const maxAllowedTotalCost = combo.customerBudget - requiredMinProfit;
  const maxSafeAdditionalProductCost = Math.max(0, maxAllowedTotalCost - totalComboCost);

  return {
    packageBudget: combo.customerBudget,
    totalSelectedSellingValue: Number(totalSelectedSellingValue.toFixed(2)),
    remainingCustomerBudget,
    overBudgetAmount,
    totalFramesCount,
    totalProductCost: Number(totalProductCost.toFixed(2)),
    packingCost: Number(packingCost.toFixed(2)),
    shippingCost: Number(shippingCost.toFixed(2)),
    platformAndPaymentFees: Number(platformAndPaymentFees.toFixed(2)),
    rtoReserve: Number(rtoReserve.toFixed(2)),
    totalComboCost: Number(totalComboCost.toFixed(2)),
    netProfit: Number(netProfit.toFixed(2)),
    netProfitMarginPct: Number(netProfitMarginPct.toFixed(2)),
    isProfitable: netProfit > 0,
    isAboveMinMargin: netProfitMarginPct >= globals.minAcceptableMarginPct,
    maxSafeAdditionalProductCost: Number(maxSafeAdditionalProductCost.toFixed(2)),
    lines,
  };
}

/**
 * Generates dynamic additional frame suggestions fitting inside BOTH:
 * 1) Remaining customer budget (never exceeding remainingCustomerBudget)
 * 2) Combo profit protection (never pushing net margin below minAcceptableMarginPct!)
 */
export function generateSafeComboSuggestions(
  combo: ComboPackage,
  products: FramePricingProduct[],
  globals: GlobalPricingSettings
): ComboSuggestion[] {
  const econ = evaluateComboEconomics(combo, products, globals);
  if (econ.remainingCustomerBudget <= 0 || econ.maxSafeAdditionalProductCost <= 0) {
    return [];
  }

  const extraShippingPerExtraFrame = econ.totalFramesCount >= 2 ? 12 : 0;
  const unitOverheadPerExtraFrame = globals.comboPerItemPackCost + extraShippingPerExtraFrame;

  const suggestions: ComboSuggestion[] = [];

  for (const prod of products) {
    const metrics = calculateProductMetrics(prod, globals);
    const unitSelling = metrics.activeOnline.finalSellingPrice;
    const unitCost = metrics.activeOnline.productCost;
    const unitTotalImpact = unitCost + unitOverheadPerExtraFrame;

    if (unitSelling <= 0 || unitSelling > econ.remainingCustomerBudget) continue;

    const maxByCustomerBudget = Math.floor(econ.remainingCustomerBudget / unitSelling);
    const maxByProfitShield =
      unitTotalImpact > 0
        ? Math.floor(econ.maxSafeAdditionalProductCost / unitTotalImpact)
        : maxByCustomerBudget;

    const safeQty = Math.min(maxByCustomerBudget, maxByProfitShield);
    if (safeQty <= 0) continue;

    const totalAddedSelling = Number((safeQty * unitSelling).toFixed(2));
    const totalAddedCost = Number((safeQty * unitTotalImpact).toFixed(2));
    const projectedCost = econ.totalComboCost + totalAddedCost;
    const projectedMarginPct =
      combo.customerBudget > 0
        ? Number((((combo.customerBudget - projectedCost) / combo.customerBudget) * 100).toFixed(2))
        : 0;

    if (projectedMarginPct < globals.minAcceptableMarginPct) continue;

    const reason =
      maxByProfitShield < maxByCustomerBudget
        ? `Capped at ${safeQty}× (instead of ${maxByCustomerBudget}×) to protect your ${globals.minAcceptableMarginPct}% minimum margin`
        : `Fits ₹${econ.remainingCustomerBudget} balance & maintains ${projectedMarginPct}% combo margin`;

    suggestions.push({
      product: prod,
      unitOnlineSelling: unitSelling,
      unitProductCost: unitCost,
      maxByCustomerBudget,
      recommendedQty: safeQty,
      totalAddedSelling,
      totalAddedCost,
      projectedRemainingBudget: Number((econ.remainingCustomerBudget - totalAddedSelling).toFixed(2)),
      projectedComboMarginPct: projectedMarginPct,
      reason,
    });
  }

  return suggestions.sort(
    (a, b) => b.projectedComboMarginPct - a.projectedComboMarginPct || b.totalAddedSelling - a.totalAddedSelling
  );
}

export function exportPriceMasterCsv(
  products: FramePricingProduct[],
  globals: GlobalPricingSettings
): string {
  const headers = [
    'SKU',
    'Product Name',
    'Frame Size',
    'Dimensions',
    'Material',
    'Sheet',
    'Raw Cost (INR)',
    'Poster Cost (INR)',
    'Online Packing (INR)',
    'Shipping Cost (INR)',
    'Total Online Cost (INR)',
    'Online Selling Price (INR)',
    'Offline Selling Price (INR)',
    'Net Online Profit (INR)',
    'Online Margin (%)',
  ];

  const rows = products.map((p) => {
    const m = calculateProductMetrics(p, globals);
    const on = m.activeOnline;
    const off = m.activeOffline;
    return [
      p.sku,
      p.name,
      p.frameSize,
      p.dimensions,
      p.material,
      p.activeSheet,
      p.rawFrameCost,
      p.posterCost,
      on.packagingCost,
      on.shippingCost,
      on.totalCost,
      on.finalSellingPrice,
      off.finalSellingPrice,
      on.profitRupees,
      on.profitMarginPct,
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}
