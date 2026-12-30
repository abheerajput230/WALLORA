import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  CartItem,
  Product,
  PosterSize,
  calculatePrice,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  MINIMUM_ORDER_AMOUNT,
  calculateCartDeliveryFee,
} from '@/data/products';
import type { WallStoryCoupon } from '@/types/wallStories';
import { validateWallStoryCoupon } from '@/utils/wallStoriesStore';

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (
    product: Product,
    size: PosterSize | string,
    isFramed: boolean,
    frameColor?: string,
    quantity?: number,
    customUnitPrice?: number,
    customLabel?: string,
    personalizationDetails?: Record<string, string>
  ) => void;
  removeItem: (productId: string, size: PosterSize | string, isFramed: boolean, frameColor?: string) => void;
  updateQuantity: (
    productId: string,
    size: PosterSize | string,
    isFramed: boolean,
    quantity: number,
    frameColor?: string
  ) => void;
  clearCart: () => void;
  appliedCoupon: WallStoryCoupon | null;
  couponDiscount: number;
  applyCoupon: (code: string) => { ok: boolean; error?: string; discountAmount?: number };
  removeCoupon: () => void;
  totalItems: number;
  subtotal: number;
  shippingFee: number;
  finalPrice: number;
  freeShippingRemaining: number;
  minimumOrderAmount: number;
  minimumOrderRemaining: number;
  isMinimumOrderMet: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'wallora_cart_v1';
const APPLIED_COUPON_STORAGE_KEY = 'wallora_applied_coupon_code_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCouponCode, setAppliedCouponCode] = useState<string>(() => {
    try {
      return localStorage.getItem(APPLIED_COUPON_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      if (appliedCouponCode) localStorage.setItem(APPLIED_COUPON_STORAGE_KEY, appliedCouponCode);
      else localStorage.removeItem(APPLIED_COUPON_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [appliedCouponCode]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [items]);

  const addItem = useCallback(
    (
      product: Product,
      size: PosterSize | string,
      isFramed: boolean,
      frameColor: string = 'Matte Black',
      quantity: number = 1,
      customUnitPrice?: number,
      customLabel?: string,
      personalizationDetails?: Record<string, string>
    ) => {
      const unitPrice =
        typeof customUnitPrice === 'number' && customUnitPrice > 0
          ? customUnitPrice
          : calculatePrice(size, isFramed);

      const personalSig = personalizationDetails ? JSON.stringify(personalizationDetails) : '';

      setItems(prev => {
        const existingIdx = prev.findIndex(
          i =>
            i.product.id === product.id &&
            i.selectedSize === size &&
            i.isFramed === isFramed &&
            (!isFramed || i.selectedFrameColor === frameColor) &&
            (i.customLabel || '') === (customLabel || '') &&
            (i.personalizationDetails ? JSON.stringify(i.personalizationDetails) : '') === personalSig
        );

        if (existingIdx > -1) {
          const updated = [...prev];
          const newQty = updated[existingIdx].quantity + quantity;
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: newQty,
            totalPrice: updated[existingIdx].unitPrice * newQty,
          };
          return updated;
        }

        const newItem: CartItem = {
          product,
          quantity,
          selectedSize: size,
          isFramed,
          selectedFrameColor: isFramed ? frameColor : undefined,
          customLabel,
          personalizationDetails,
          unitPrice,
          totalPrice: unitPrice * quantity,
        };
        return [...prev, newItem];
      });

      setIsOpen(true);
    },
    []
  );

  const removeItem = useCallback(
    (productId: string, size: PosterSize | string, isFramed: boolean, frameColor?: string) => {
      setItems(prev =>
        prev.filter(
          i =>
            !(
              i.product.id === productId &&
              i.selectedSize === size &&
              i.isFramed === isFramed &&
              (!frameColor || !isFramed || i.selectedFrameColor === frameColor)
            )
        )
      );
    },
    []
  );

  const updateQuantity = useCallback(
    (
      productId: string,
      size: PosterSize | string,
      isFramed: boolean,
      quantity: number,
      frameColor?: string
    ) => {
      if (quantity <= 0) {
        removeItem(productId, size, isFramed, frameColor);
        return;
      }

      setItems(prev =>
        prev.map(i => {
          if (
            i.product.id === productId &&
            i.selectedSize === size &&
            i.isFramed === isFramed &&
            (!frameColor || !isFramed || i.selectedFrameColor === frameColor)
          ) {
            return {
              ...i,
              quantity,
              totalPrice: i.unitPrice * quantity,
            };
          }
          return i;
        })
      );
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCouponCode('');
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const shippingFee = items.length === 0 ? 0 : calculateCartDeliveryFee(items, 'Haryana').fee;

  const couponCheck = appliedCouponCode
    ? validateWallStoryCoupon(appliedCouponCode, subtotal)
    : { valid: false, discountAmount: 0 };

  const appliedCoupon = couponCheck.valid && couponCheck.coupon ? couponCheck.coupon : null;
  const couponDiscount = couponCheck.valid ? couponCheck.discountAmount : 0;
  const finalPrice = Math.max(0, subtotal - couponDiscount) + shippingFee;
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const minimumOrderRemaining = Math.max(0, MINIMUM_ORDER_AMOUNT - subtotal);
  const isMinimumOrderMet = subtotal >= MINIMUM_ORDER_AMOUNT;

  const applyCoupon = useCallback(
    (code: string) => {
      const check = validateWallStoryCoupon(code, subtotal);
      if (!check.valid || !check.coupon) {
        return { ok: false, error: check.error || 'Invalid coupon code.' };
      }
      setAppliedCouponCode(check.coupon.code);
      return { ok: true, discountAmount: check.discountAmount };
    },
    [subtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode('');
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        appliedCoupon,
        couponDiscount,
        applyCoupon,
        removeCoupon,
        totalItems,
        subtotal,
        shippingFee,
        finalPrice,
        freeShippingRemaining,
        minimumOrderAmount: MINIMUM_ORDER_AMOUNT,
        minimumOrderRemaining,
        isMinimumOrderMet,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
