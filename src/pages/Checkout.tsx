import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { motion } from 'framer-motion';
import { Check, MessageCircle, ArrowLeft, Truck, Tag, X, Camera, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  generateCartWhatsAppUrl,
  calculateCartDeliveryFee,
  extractMessageFromWhatsAppUrl,
  openInstagramOrderDM,
} from '@/data/products';
import { markCouponRedeemed, recordCompletedOrder } from '@/utils/wallStoriesStore';

const Checkout = () => {
  const {
    items,
    subtotal,
    clearCart,
    appliedCoupon,
    couponDiscount,
    applyCoupon,
    removeCoupon,
    minimumOrderAmount,
    minimumOrderRemaining,
    isMinimumOrderMet,
  } = useCart();
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [lastOrderId, setLastOrderId] = useState<string>('');
  const [lastOrderTotal, setLastOrderTotal] = useState<number>(0);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('whatsapp');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    pincode: '',
    state: 'Haryana',
  });

  const deliveryCalc = calculateCartDeliveryFee(items, form.state, form.pincode);
  const isHaryana = deliveryCalc.isHaryana;
  const effectiveShippingFee = deliveryCalc.fee;
  const checkoutFinalPrice = Math.max(0, subtotal - couponDiscount) + effectiveShippingFee;

  const handleApplyCoupon = () => {
    setCouponError('');
    const res = applyCoupon(couponInput);
    if (!res.ok) {
      setCouponError(res.error || 'Unable to apply coupon.');
    } else {
      setCouponInput('');
    }
  };

  const finalizeOrderRecord = (mode: string) => {
    const itemsSummary = items
      .map((i) => `${i.product.title} (${i.selectedSize} × ${i.quantity})`)
      .join(', ');

    const record = recordCompletedOrder({
      customerName: form.name.trim() || 'WALLORA Customer',
      phone: form.phone.trim(),
      email: form.email.trim(),
      subtotal,
      discountAmount: couponDiscount,
      couponCode: appliedCoupon?.code,
      shippingFee: effectiveShippingFee,
      finalTotal: checkoutFinalPrice,
      paymentMethod: mode,
      itemsSummary,
      status: 'completed',
    });

    if (appliedCoupon) {
      markCouponRedeemed(appliedCoupon.code, record.orderId);
    }

    setLastOrderId(record.orderId);
    setLastOrderTotal(checkoutFinalPrice);
    return record.orderId;
  };

  const buildOrderWaUrl = (mode: string) => {
    const orderId = finalizeOrderRecord(mode);
    return generateCartWhatsAppUrl(
      items,
      form,
      appliedCoupon
        ? {
          code: appliedCoupon.code,
          discountAmount: couponDiscount,
          discountPercent: appliedCoupon.discountPercent,
          orderId,
        }
        : { code: '', discountAmount: 0, orderId },
      effectiveShippingFee
    );
  };

  const handleWhatsAppCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !isMinimumOrderMet) return;

    const url = buildOrderWaUrl('whatsapp');
    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    if (!popup) {
      void openInstagramOrderDM(extractMessageFromWhatsAppUrl(url));
    }
    setStep('success');
    clearCart();
  };

  const handleInstagramCheckout = async () => {
    if (items.length === 0 || !isMinimumOrderMet) return;
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
      window.alert('Please fill your Name, Phone, Address, and City first.');
      return;
    }
    const url = buildOrderWaUrl('instagram');
    await openInstagramOrderDM(extractMessageFromWhatsAppUrl(url));
    setStep('success');
    clearCart();
  };

  const handleStandardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !isMinimumOrderMet) return;
    finalizeOrderRecord('cod');
    setStep('success');
    clearCart();
  };

  if (step === 'success') {
    return (
      <div className="pt-20 pb-24 min-h-[75vh] flex items-center justify-center bg-[#F5F3EF] px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-lg mx-auto p-8 rounded-2xl bg-white border border-[#E9E5DF] shadow-lg space-y-5"
        >
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-700">
            <Check size={32} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-neutral-900 mb-1">
              Order Confirmed!
            </h1>
            {lastOrderId && (
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B69A78]">
                Order ID: {lastOrderId} • Total Paid/Due: ₹{lastOrderTotal}
              </p>
            )}
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            Thank you for choosing <strong>WALLORA</strong>. We have recorded your order and our packaging team is preparing your frames. Save your Order ID above to claim your photo review reward after mounting!
          </p>

          <div className="bg-[#F5F3EF] border border-[#E9E5DF] rounded-xl p-4 text-left space-y-2">
            <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#171717] flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-[#B69A78]" />
              WALLORA WALL STORIES – Share Your Wall, Earn Rewards
            </p>
            <p className="text-xs text-[#555555]">
              Once your frames arrive, mount them and share a photo review with Order ID{' '}
              <strong>{lastOrderId}</strong> to unlock <strong>5%–10% OFF</strong> your next purchase!
            </p>
            <Link
              to={`/wall-stories?order=${encodeURIComponent(lastOrderId)}`}
              className="inline-flex text-xs font-semibold text-[#171717] underline underline-offset-4 hover:text-[#B69A78]"
            >
              Visit Wall Stories & Rewards →
            </Link>
          </div>

          <Link
            to="/"
            className="inline-flex px-8 py-3.5 bg-neutral-900 text-white font-semibold rounded-xl text-xs hover:bg-neutral-800 transition-colors"
          >
            Continue Browsing
          </Link>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="pt-24 pb-24 min-h-[70vh] flex flex-col items-center justify-center bg-[#F5F3EF] px-4 text-center">
        <h2 className="font-display text-2xl font-bold text-neutral-900 mb-2">
          Your cart is empty
        </h2>
        <p className="text-xs text-neutral-500 mb-6">
          Please add posters to your cart before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="px-6 py-3 bg-neutral-900 text-white rounded-xl text-xs font-semibold hover:bg-neutral-800 transition-colors"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  if (!isMinimumOrderMet) {
    return (
      <div className="pt-24 pb-24 min-h-[70vh] flex flex-col items-center justify-center bg-[#F5F3EF] px-4 text-center">
        <div className="max-w-md bg-white border border-[#E9E5DF] rounded-2xl p-8 space-y-4 shadow-sm">
          <h2 className="font-display text-2xl font-bold text-neutral-900">
            Minimum Order ₹{minimumOrderAmount}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            Your current cart subtotal is <strong>₹{subtotal}</strong>. Single posters cannot be ordered below ₹{minimumOrderAmount} — add{' '}
            <strong>₹{minimumOrderRemaining}</strong> more to proceed to checkout.
          </p>
          <Link
            to="/products"
            className="inline-flex px-6 py-3 bg-neutral-900 text-white font-semibold rounded-xl text-xs hover:bg-neutral-800 transition-colors"
          >
            Browse Framed Collections
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-6 pb-20 bg-[#F5F3EF] min-h-screen">
      <div className="container mx-auto px-4 lg:px-8 max-w-5xl">
        <div className="flex items-center gap-2 mb-6">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft size={14} /> Back to Catalog
          </Link>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900 mb-8">
          Checkout & Order Confirmation
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form: Delivery Address */}
          <form
            onSubmit={paymentMethod === 'whatsapp' ? handleWhatsAppCheckout : handleStandardSubmit}
            className="lg:col-span-7 space-y-6"
          >
            <div className="bg-white border border-[#E9E5DF] rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="font-display text-lg font-bold text-neutral-900 pb-2 border-b border-[#E9E5DF]">
                1. Delivery Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-[#F5F3EF] text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">WhatsApp Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-[#F5F3EF] text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-neutral-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="For invoice and dispatch tracking"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-[#F5F3EF] text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-neutral-700 mb-1">House / Flat / Street Address *</label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={e => setForm({ ...form, address: e.target.value })}
                    placeholder="e.g. Flat 402, Sunshine Heights, MG Road"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-[#F5F3EF] text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={e => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Hisar, Gurugram, Delhi..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-[#F5F3EF] text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">PIN Code *</label>
                  <input
                    type="text"
                    required
                    value={form.pincode}
                    onChange={e => {
                      const nextPin = e.target.value;
                      const detectedHaryana = /^1[23]\d{4}$/.test(nextPin.replace(/\s+/g, ''));
                      setForm({
                        ...form,
                        pincode: nextPin,
                        state: detectedHaryana ? 'Haryana' : form.state,
                      });
                    }}
                    placeholder="e.g. 125001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-[#F5F3EF] text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-neutral-700 mb-1">
                    Delivery State / Region *
                  </label>
                  <select
                    value={form.state}
                    onChange={e => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 bg-[#F5F3EF] text-neutral-900 font-medium focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  >
                    <option value="Haryana">Haryana (Lower State Courier Tier)</option>
                    <option value="Delhi NCR / Rajasthan / Punjab / UP">
                      Delhi, Rajasthan, Punjab, UP &amp; Nearby States
                    </option>
                    <option value="Other Indian State">
                      Rest of India (Other States)
                    </option>
                  </select>
                  <p className="text-[11px] mt-1 font-medium text-neutral-600">
                    {deliveryCalc.hasWeightBasedCharge ? (
                      <span>
                        {deliveryCalc.tierLabel} ({deliveryCalc.weightKg} kg):{' '}
                        <strong className="text-neutral-900">₹{effectiveShippingFee}</strong> (Base ₹{deliveryCalc.baseRate} + ₹{deliveryCalc.weightSurcharge} weight)
                      </span>
                    ) : (
                      <span>
                        {deliveryCalc.tierLabel} —{' '}
                        <strong className="text-neutral-900">₹{effectiveShippingFee}</strong> ({isHaryana ? 'Haryana' : 'Outside Haryana'})
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Payment / Order Confirmation Mode */}
            <div className="bg-white border border-[#E9E5DF] rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="font-display text-lg font-bold text-neutral-900 pb-2 border-b border-[#E9E5DF]">
                2. Order & Confirmation Method
              </h2>

              <div className="space-y-3">
                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'whatsapp'
                      ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600'
                      : 'border-[#E9E5DF] hover:bg-neutral-50'
                    }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="whatsapp"
                    checked={paymentMethod === 'whatsapp'}
                    onChange={() => setPaymentMethod('whatsapp')}
                    className="mt-1 accent-emerald-600"
                  />
                  <div>
                    <span className="text-sm font-bold text-neutral-900 flex items-center gap-1.5">
                      <MessageCircle size={16} className="text-emerald-600" />
                      Instant Confirmation on WhatsApp (Recommended)
                    </span>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Sends your delivery address & order list to our WhatsApp business line. We provide instant payment links (UPI, GPay, Paytm) and dispatch dates.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'cod'
                      ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                      : 'border-[#E9E5DF] hover:bg-neutral-50'
                    }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 accent-neutral-900"
                  />
                  <div>
                    <span className="text-sm font-bold text-neutral-900">
                      Standard Online Order (COD / UPI verification)
                    </span>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Place order online now. Our team will verify phone number prior to shipping.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className={`w-full py-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-all ${paymentMethod === 'whatsapp'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-neutral-900 hover:bg-neutral-800 text-white'
                }`}
            >
              {paymentMethod === 'whatsapp' ? (
                <>
                  <MessageCircle size={18} />
                  <span>Send Complete Order via WhatsApp (₹{checkoutFinalPrice})</span>
                </>
              ) : (
                <span>Confirm Order Online (₹{checkoutFinalPrice})</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleInstagramCheckout}
              className="w-full py-3 rounded-xl bg-white hover:bg-[#FAF8F4] border border-[#E9E5DF] text-neutral-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Instagram size={15} className="text-pink-600" />
              <span>Send Complete Order via Instagram DM</span>
            </button>
          </form>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5 bg-white border border-[#E9E5DF] rounded-2xl p-6 shadow-sm space-y-6">
            <h2 className="font-display text-lg font-bold text-neutral-900 pb-2 border-b border-[#E9E5DF]">
              Order Summary ({items.length} items)
            </h2>

            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
              {items.map(item => (
                <div
                  key={`${item.product.id}-${item.selectedSize}-${item.isFramed}`}
                  className="flex gap-3 text-xs"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    className="w-14 h-18 object-cover rounded-lg bg-neutral-100 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-neutral-900 line-clamp-1">{item.product.title}</h4>
                    <p className="text-neutral-500 mt-0.5">
                      Size: {item.selectedSize} • {item.isFramed ? `Framed (${item.selectedFrameColor})` : 'Unframed'}
                    </p>
                    <p className="font-semibold text-neutral-800 mt-1">
                      Qty: {item.quantity} × ₹{item.unitPrice} = ₹{item.totalPrice}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Wall Stories Reward Coupon */}
            {/* <div className="pt-4 border-t border-[#E9E5DF] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-neutral-800 flex items-center gap-1.5">
                  <Tag size={13} className="text-[#B69A78]" />
                  Wall Stories Reward Coupon
                </span>
                <Link to="/wall-stories" className="text-[11px] text-[#777777] underline hover:text-[#171717]">
                  Earn 5–10% OFF
                </Link>
              </div>

              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-xs">
                  <div>
                    <p className="font-semibold text-emerald-900">
                      {appliedCoupon.code} ({appliedCoupon.discountPercent}% OFF)
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Saving ₹{couponDiscount} on this order
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="p-1 text-emerald-700 hover:text-rose-600"
                    aria-label="Remove coupon"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter reward code (e.g. WALL-...)"
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-neutral-300 bg-[#F5F3EF] text-neutral-900 uppercase focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 bg-neutral-900 text-white text-xs font-semibold rounded-lg hover:bg-neutral-800 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              )}

              {couponError && <p className="text-[11px] text-rose-600 font-medium">{couponError}</p>}
            </div> */}

            <div className="pt-4 border-t border-[#E9E5DF] space-y-2 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-semibold text-neutral-900">₹{subtotal}</span>
              </div>
              {appliedCoupon && couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Reward Discount ({appliedCoupon.discountPercent}% OFF)</span>
                  <span>-₹{couponDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>
                  Delivery ({isHaryana ? 'Haryana' : 'Other States'}
                  {deliveryCalc.hasWeightBasedCharge ? ` • ${deliveryCalc.weightKg} kg` : ''})
                </span>
                <span className="font-semibold text-neutral-900">
                  ₹{effectiveShippingFee}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-neutral-900 pt-3 border-t border-[#E9E5DF]">
                <span>Total Amount</span>
                <span className="text-neutral-900">₹{checkoutFinalPrice}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F5F3EF] border border-[#E9E5DF] text-xs text-neutral-600 space-y-2">
              <div className="flex items-center gap-2 text-neutral-800 font-semibold">
                <Truck size={15} className="text-neutral-700" />
                <span>Express Pan-India Delivery</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Safe delivery in rigid PVC tubes (posters) or 5-layer bubble boxes (frames). Dispatched in 24-48 hours.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
