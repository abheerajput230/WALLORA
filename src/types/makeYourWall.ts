import type { FrontSheetOption } from '@/types/pricingStudio';

export interface WallFrameColorOption {
  id: string;
  name: string;
  hex: string;
  innerHex: string;
  surcharge: number;
  active: boolean;
}

export interface RoomBackgroundTemplate {
  id: string;
  name: string;
  roomStyle: string;
  imageUrl: string;
  active: boolean;
}

export interface WallLayoutTemplatePreset {
  id: string;
  name: string;
  description: string;
  /** Relative frame placements normalized 0..100 */
  slots: Array<{
    productSizeKey: string;
    xPct: number;
    yPct: number;
    scaleMultiplier?: number;
    rotationDeg?: number;
  }>;
}

export interface MakeYourWallAdminRules {
  minFrames: number;
  maxFrames: number;
  customizationSurchargePerFrame: number;
  posterDeductionDefault: number;
  acrylicBaseAdjustment: number;
  glassBaseAdjustment: number;
  frameColors: WallFrameColorOption[];
  roomTemplates: RoomBackgroundTemplate[];
  layoutTemplates: WallLayoutTemplatePreset[];
}

export interface WallCanvasFrameItem {
  id: string;
  productId: string;
  sizeLabel: string;
  dimensionsLabel: string;
  aspectRatio: number; // width / height
  colorId: string;
  sheet: FrontSheetOption;
  withPoster: boolean;
  artworkImage: string;
  artworkTitle: string;
  xPct: number; // center X on wall canvas (0..100)
  yPct: number; // center Y on wall canvas (0..100)
  scaleMultiplier: number; // uniform proportional scale (0.75..1.35)
  rotationDeg: number; // -45..45
  zIndex: number;
}

export interface WallBackgroundState {
  templateId?: string;
  imageUrl: string; // empty string = architectural blank neutral wall
  solidColorHex: string;
  zoomPct: number; // 100..160
  panXPct: number; // 0..100
  panYPct: number; // 0..100
}

export interface WallPricingLineItem {
  frameId: string;
  title: string;
  sizeLabel: string;
  colorName: string;
  sheet: FrontSheetOption;
  withPoster: boolean;
  unitPrice: number;
}

export interface WallDesignPricingSummary {
  frameCount: number;
  lines: WallPricingLineItem[];
  groupedSummary: Array<{
    label: string;
    qty: number;
    total: number;
  }>;
  framesSubtotal: number;
  discountPct: number;
  discountAmount: number;
  packingCost: number;
  shippingCost: number;
  estimatedTotal: number;
  isValid: boolean;
  validationReason?: string;
}

export type WallEnquiryStatus =
  | 'new_enquiry'
  | 'contacted'
  | 'confirmed_order'
  | 'cancelled';

export interface SavedWallDesignEnquiry {
  designId: string;
  customerName: string;
  customerPhone: string;
  customerCity?: string;
  notes?: string;
  background: WallBackgroundState;
  frames: WallCanvasFrameItem[];
  pricing: WallDesignPricingSummary;
  exportedPreviewDataUrl?: string;
  channel: 'whatsapp' | 'instagram' | 'direct_save' | 'cart';
  status: WallEnquiryStatus;
  createdAt: string;
  updatedAt: string;
}
