export type StudioFrameSize =
  | '6×8'
  | '7×9'
  | '9×11'
  | '9×13'
  | 'A5'
  | 'A4'
  | 'A3'
  | '8×12'
  | '12×18'
  | '13×19'
  | 'Custom';

export type FrontSheetOption = 'acrylic' | 'glass';

export type RoundingRule = 'none' | 'nearest1' | 'nearest5' | 'charm9';

export interface GlobalPricingSettings {
  defaultOnlineMarginPct: number;
  defaultOfflineMarginPct: number;
  minAcceptableMarginPct: number;
  onlinePackingCost: number;
  offlinePackingCost: number;
  acrylicPackingCost: number;
  glassPackingSurcharge: number;
  shippingCost: number;
  homeDeliveryCost: number;
  platformCommissionPct: number;
  paymentFeePct: number;
  rtoReservePct: number;
  roundingRule: RoundingRule;
  comboPerItemPackCost: number;
  comboBaseShippingCost: number;
}

export interface FramePricingProduct {
  id: string;
  name: string;
  sku: string;
  frameSize: StudioFrameSize;
  dimensions: string;
  material: string;
  borderWidth: '0.5"' | '0.75"' | '1.0"' | 'Custom';
  activeSheet: FrontSheetOption;
  thumbnail?: string;
  // Raw & Material Cost Breakdown
  rawFrameCost: number;
  rawIncludesMdf: boolean;
  mdfCost: number;
  acrylicCost: number;
  glassCost: number;
  posterCost: number;
  otherExpenses: number;
  // Per-Product Fulfillment Overrides (when overrideGlobals is true, or always editable per product)
  overrideGlobals: boolean;
  onlinePackingCost: number;
  offlinePackingCost: number;
  onlineShippingCost: number;
  offlineDeliveryCost: number;
  platformCommissionPct: number;
  paymentFeePct: number;
  rtoReservePct: number;
  desiredOnlineMarginPct: number;
  desiredOfflineMarginPct: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChannelBreakdown {
  sheet: FrontSheetOption;
  productCost: number; // Frame + MDF (if not included) + Front sheet + Poster + Other
  packagingCost: number;
  shippingCost: number;
  platformFee: number;
  paymentFee: number;
  rtoReserve: number;
  totalCost: number;
  rawCalculatedPrice: number;
  finalSellingPrice: number;
  profitRupees: number;
  profitMarginPct: number;
  isBelowMinMargin: boolean;
}

export interface SheetComparisonSummary {
  sheet: FrontSheetOption;
  label: string;
  materialCost: number;
  onlinePackagingCost: number;
  offlinePackagingCost: number;
  onlineMetrics: ChannelBreakdown;
  offlineMetrics: ChannelBreakdown;
}

export interface ProductCalculatedMetrics {
  activeOnline: ChannelBreakdown;
  activeOffline: ChannelBreakdown;
  onlineVsOfflineDiff: number;
  acrylicComparison: SheetComparisonSummary;
  glassComparison: SheetComparisonSummary;
}

export interface ComboSelectionItem {
  productId: string;
  quantity: number;
}

export interface ComboPackage {
  id: string;
  name: string;
  customerBudget: number;
  description: string;
  items: ComboSelectionItem[];
  customShippingCost?: number;
  customPackingCost?: number;
}

export interface ComboLineEvaluation {
  product: FramePricingProduct;
  quantity: number;
  unitOnlineSelling: number;
  unitProductCost: number;
  lineOnlineSelling: number;
  lineProductCost: number;
}

export interface ComboEconomics {
  packageBudget: number;
  totalSelectedSellingValue: number;
  remainingCustomerBudget: number;
  overBudgetAmount: number;
  totalFramesCount: number;
  totalProductCost: number;
  packingCost: number;
  shippingCost: number;
  platformAndPaymentFees: number;
  rtoReserve: number;
  totalComboCost: number;
  netProfit: number;
  netProfitMarginPct: number;
  isProfitable: boolean;
  isAboveMinMargin: boolean;
  maxSafeAdditionalProductCost: number;
  lines: ComboLineEvaluation[];
}

export interface ComboSuggestion {
  product: FramePricingProduct;
  unitOnlineSelling: number;
  unitProductCost: number;
  maxByCustomerBudget: number;
  recommendedQty: number;
  totalAddedSelling: number;
  totalAddedCost: number;
  projectedRemainingBudget: number;
  projectedComboMarginPct: number;
  reason: string;
}

export type CollectionCategory =
  | 'mini-frame'
  | 'god-wall'
  | 'gallery-wall'
  | 'custom-combo'
  | 'admin-special';

export interface CollectionFrameSlot {
  id: string;
  productId: string;
  label: string;
  image: string;
  sizeLabel: string;
  material: string;
  sheet: FrontSheetOption;
  quantity: number;
  /** Visual wall editor coordinates (percentages 0..100) */
  xPct: number;
  yPct: number;
  widthPct: number;
  heightPct: number;
}

export interface WalloraCollectionRecord {
  id: string;
  slug: string;
  category: CollectionCategory;
  name: string;
  description: string;
  thumbnail: string;
  roomMockupImage: string;
  material: string;
  sheet: FrontSheetOption;
  published: boolean;
  active: boolean;
  featuredOnHomepage: boolean;
  displayOrder: number;
  stockQty: number;
  originalPrice: number;
  sellingPrice: number;
  customPackingCost?: number;
  customShippingCost?: number;
  slots: CollectionFrameSlot[];
  createdAt: string;
  updatedAt: string;
}

export interface CollectionEconomics {
  totalFramesCount: number;
  totalRawCost: number;
  totalMdfCost: number;
  totalSheetCost: number;
  totalPosterCost: number;
  totalOtherCost: number;
  totalProductCost: number;
  packagingCost: number;
  shippingCost: number;
  platformCharges: number;
  rtoReserve: number;
  totalComboCost: number;
  sellingPrice: number;
  standaloneValueTotal: number;
  netProfit: number;
  netProfitMarginPct: number;
  marginBelowMinimum: boolean;
  recommendedSafeSellingPrice: number;
}
