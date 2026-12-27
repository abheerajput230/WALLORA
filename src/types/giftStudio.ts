import type { FrontSheetOption } from '@/types/pricingStudio';

export interface GiftOccasionCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverImage: string;
  featuredOnHomepage: boolean;
  active: boolean;
  displayOrder: number;
}

export interface GiftDesignVariation {
  id: string;
  name: string;
  accentHex: string;
}

export interface GiftPersonalizationFieldsConfig {
  name: boolean;
  coupleNames: boolean;
  birthdayDate: boolean;
  anniversaryDate: boolean;
  customMessage: boolean;
  shortWishes: boolean;
  photoUpload: boolean;
  designVariation: boolean;
}

export interface GiftTemplateRecord {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  description: string;
  previewImage: string;
  additionalPreviews: string[];
  linkedProductId: string;
  availableSizes: string[];
  material: string;
  enableAcrylic: boolean;
  enableGlass: boolean;
  defaultSheet: FrontSheetOption;
  baseSellingPrice: number;
  discountedPrice: number;
  customPrintingSurcharge: number;
  stockQty: number;
  active: boolean;
  published: boolean;
  featured: boolean;
  enabledFields: GiftPersonalizationFieldsConfig;
  designVariations: GiftDesignVariation[];
  createdAt: string;
  updatedAt: string;
}

export interface GiftPackagingOption {
  id: string;
  name: string;
  description: string;
  internalCost: number;
  customerPrice: number;
  active: boolean;
}

export interface GiftTemplateEconomics {
  rawFrameCost: number;
  mdfCost: number;
  sheetCost: number;
  posterPrintingCost: number;
  customPrintingSurcharge: number;
  packagingCost: number;
  shippingCost: number;
  platformFees: number;
  totalProductCost: number;
  effectiveSellingPrice: number;
  netProfit: number;
  profitMarginPct: number;
  isBelowMinMargin: boolean;
}
