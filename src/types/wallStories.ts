export type RewardTierId = 'tier-below-1000' | 'tier-1000-1999' | 'tier-2000-plus';

export interface WallRewardTierRule {
  id: RewardTierId;
  label: string;
  minAmount: number;
  maxAmount: number | null; // null = no upper limit
  discountPercent: number;
  maxDiscountCap: number | null; // null = no ₹ cap
}

export interface WallStoriesCampaignSettings {
  campaignName: string;
  campaignSubtitle: string;
  enabled: boolean;
  defaultExpiryDays: number;
  globalMaxDiscountCap: number | null; // optional ₹ cap across all tiers
  oneRewardPerOrder: boolean;
  tiers: WallRewardTierRule[];
}

export type WallStoryReviewStatus = 'pending' | 'approved' | 'rejected';

export interface WallStoryCoupon {
  code: string;
  orderId: string;
  customerName: string;
  customerContact: string;
  tierId: RewardTierId;
  tierLabel: string;
  discountPercent: number;
  maxDiscountCap: number | null;
  verifiedPurchaseAmount: number;
  issuedAt: string;
  expiresAt: string;
  redeemedAt?: string;
  redeemedOnOrderId?: string;
  revoked?: boolean;
}

export interface WallStoryReviewSubmission {
  id: string;
  orderId: string;
  customerName: string;
  customerContact: string;
  declaredPurchaseAmount: number;
  verifiedPurchaseAmount: number;
  rating: number;
  roomStyle: string;
  reviewText: string;
  photoDataUrl: string;
  status: WallStoryReviewStatus;
  adminNote?: string;
  createdAt: string;
  reviewedAt?: string;
  coupon?: WallStoryCoupon;
}

export interface WalloraOrderRecord {
  orderId: string;
  customerName: string;
  phone: string;
  email?: string;
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingFee: number;
  finalTotal: number;
  paymentMethod: string;
  itemsSummary: string;
  status: 'completed' | 'pending';
  createdAt: string;
}

export interface CouponValidationResult {
  valid: boolean;
  error?: string;
  coupon?: WallStoryCoupon;
  discountAmount: number;
}
