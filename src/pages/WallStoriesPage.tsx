import React, { useMemo, useState, type ChangeEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Camera,
  Check,
  Copy,
  Gift,
  ShieldCheck,
  Star,
  Tag,
  Upload,
  Search,
  Sparkles,
  ArrowRight,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  compressWallReviewPhoto,
  normalizeOrderId,
  resolveRewardTierForAmount,
  submitWallStoryReview,
  useWallStoriesStore,
} from '@/utils/wallStoriesStore';
import type { WallStoryReviewSubmission } from '@/types/wallStories';

const ROOM_STYLES = [
  'Living Room Wall',
  'Bedroom Wall',
  'Study / Desk Setup',
  'Hallway / Gallery Corridor',
  'Gift Display',
];

const WallStoriesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { settings, submissions, orders } = useWallStoriesStore();

  const initialOrderId = searchParams.get('order') || orders[0]?.orderId || '';
  const initialMatchedOrder = orders.find(
    (o) => normalizeOrderId(o.orderId) === normalizeOrderId(initialOrderId)
  );

  const [orderId, setOrderId] = useState(initialOrderId);
  const [customerName, setCustomerName] = useState(user?.name || initialMatchedOrder?.customerName || '');
  const [customerContact, setCustomerContact] = useState(
    user?.phone || user?.email || initialMatchedOrder?.phone || ''
  );
  const [purchaseAmount, setPurchaseAmount] = useState<string>(
    initialMatchedOrder ? String(initialMatchedOrder.finalTotal) : '1499'
  );
  const [rating, setRating] = useState<number>(5);
  const [roomStyle, setRoomStyle] = useState<string>(ROOM_STYLES[0]);
  const [reviewText, setReviewText] = useState<string>('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState<WallStoryReviewSubmission | null>(null);

  const [lookupQuery, setLookupQuery] = useState(initialOrderId);
  const [copiedCode, setCopiedCode] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  const matchedRecordedOrder = useMemo(
    () => orders.find((o) => normalizeOrderId(o.orderId) === normalizeOrderId(orderId)),
    [orders, orderId]
  );

  const effectivePreviewAmount = matchedRecordedOrder
    ? matchedRecordedOrder.finalTotal
    : Math.max(0, Number(purchaseAmount) || 0);

  const qualifiedTier = useMemo(
    () => resolveRewardTierForAmount(effectivePreviewAmount, settings),
    [effectivePreviewAmount, settings]
  );

  const approvedStories = useMemo(
    () => submissions.filter((s) => s.status === 'approved'),
    [submissions]
  );

  const lookupResults = useMemo(() => {
    const q = lookupQuery.trim().toUpperCase();
    if (!q) return [];
    return submissions.filter(
      (s) =>
        s.orderId.toUpperCase().includes(q) ||
        s.customerContact.toUpperCase().includes(q) ||
        s.customerName.toUpperCase().includes(q)
    );
  }, [lookupQuery, submissions]);

  const handleSelectSavedOrder = (selectedId: string) => {
    setOrderId(selectedId);
    setLookupQuery(selectedId);
    const ord = orders.find((o) => o.orderId === selectedId);
    if (ord) {
      setPurchaseAmount(String(ord.finalTotal));
      if (!customerName) setCustomerName(ord.customerName);
      if (!customerContact) setCustomerContact(ord.phone || ord.email || '');
    }
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubmitError('');
    setUploadingPhoto(true);
    try {
      const compressed = await compressWallReviewPhoto(file);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not process image file.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess(null);

    try {
      const res = submitWallStoryReview({
        orderId,
        customerName,
        customerContact,
        declaredPurchaseAmount: effectivePreviewAmount,
        rating,
        roomStyle,
        reviewText,
        photoDataUrl,
      });

      if (!res.ok || !res.submission) {
        setSubmitError(res.error || 'Could not submit review.');
        return;
      }

      setSubmitSuccess(res.submission);
      setLookupQuery(res.submission.orderId);
      setReviewText('');
      setPhotoDataUrl('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save review.');
    }
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  return (
    <div className="bg-[#FFFFFF] text-[#171717] min-h-screen">
      {/* Campaign Hero */}
      <section className="bg-[#F5F3EF] border-b border-[#E9E5DF] py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.24em] font-semibold text-[#B69A78]">
                {settings.campaignName}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#171717] leading-[1.08]">
                {settings.campaignSubtitle}
              </h1>
              <p className="text-sm sm:text-base text-[#555555] max-w-xl leading-relaxed">
                Installed your WALLORA frames at home? Share a photo of your finished wall along with your completed Order ID. Once reviewed and approved by our team, receive an instant next-purchase reward coupon.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-[#555555]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E9E5DF] rounded-[4px]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#171717]" /> Admin Verified Coupons
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E9E5DF] rounded-[4px]">
                  <Tag className="w-3.5 h-3.5 text-[#171717]" /> 1 Reward Per Order
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E9E5DF] rounded-[4px]">
                  <Clock className="w-3.5 h-3.5 text-[#171717]" /> Valid {settings.defaultExpiryDays} Days
                </span>
              </div>
            </div>

            {/* Official Tier Structure Card */}
            <div className="lg:col-span-5 bg-white border border-[#E9E5DF] p-6 sm:p-7 rounded-[4px] space-y-4">
              <div className="flex items-center justify-between border-b border-[#E9E5DF] pb-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#777777] font-semibold">
                    Reward Tiers
                  </p>
                  <h2 className="font-display text-lg font-semibold text-[#171717]">
                    Next Purchase Discount
                  </h2>
                </div>
                <Gift className="w-5 h-5 text-[#B69A78]" />
              </div>

              <div className="divide-y divide-[#E9E5DF]">
                {settings.tiers.map((tier) => (
                  <div key={tier.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#171717]">{tier.label}</p>
                      <p className="text-[11px] text-[#777777]">
                        {tier.maxAmount === null
                          ? 'Fixed 5% across all ₹2,000+ orders'
                          : 'Completed purchase value'}
                      </p>
                    </div>
                    <span className="px-3 py-1.5 bg-[#171717] text-white text-xs font-semibold tracking-wider uppercase rounded-[2px]">
                      {tier.discountPercent}% OFF
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-[#777777] leading-relaxed pt-1">
                Coupons are generated after admin approval, apply cleanly on your next WALLORA order, and are single-use per completed order.
                {settings.globalMaxDiscountCap
                  ? ` Max discount cap: ₹${settings.globalMaxDiscountCap}.`
                  : ''}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace: Submit Photo Review + Check Coupon Status */}
      <section className="py-12 lg:py-16 border-b border-[#E9E5DF]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Submit Photo Review Form */}
          <div className="lg:col-span-7 border border-[#E9E5DF] bg-white p-6 sm:p-8 rounded-[4px] space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#B69A78] font-semibold">
                Step 1 • Submit Proof &amp; Review
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#171717] mt-1">
                Share Your Installed Wall
              </h2>
            </div>

            {!settings.enabled ? (
              <div className="p-5 bg-[#F5F3EF] border border-[#E9E5DF] text-sm text-[#555555] rounded-[4px]">
                The WALLORA Wall Stories reward campaign is currently paused by admin. Approved coupons already issued remain redeemable at checkout until their expiry date.
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-5">
                {orders.length > 0 && (
                  <div className="bg-[#F5F3EF] border border-[#E9E5DF] p-3.5 rounded-[4px] space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#171717]">
                      Your Recent Orders in This Browser
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {orders.slice(0, 4).map((ord) => (
                        <button
                          key={ord.orderId}
                          type="button"
                          onClick={() => handleSelectSavedOrder(ord.orderId)}
                          className={`px-3 py-1.5 text-xs border rounded-[4px] transition-colors ${
                            normalizeOrderId(orderId) === ord.orderId
                              ? 'bg-[#171717] text-white border-[#171717]'
                              : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                          }`}
                        >
                          {ord.orderId} • ₹{ord.finalTotal}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#171717] mb-1.5">
                      Completed Order ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                      placeholder="e.g. WLR-482910"
                      className="w-full px-3.5 py-2.5 border border-[#E9E5DF] bg-[#F5F3EF]/60 text-[#171717] uppercase rounded-[4px] focus:outline-none focus:border-[#171717]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#171717] mb-1.5">
                      Completed Purchase Amount (₹) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={matchedRecordedOrder ? matchedRecordedOrder.finalTotal : purchaseAmount}
                      disabled={Boolean(matchedRecordedOrder)}
                      onChange={(e) => setPurchaseAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#E9E5DF] bg-[#F5F3EF]/60 text-[#171717] rounded-[4px] focus:outline-none focus:border-[#171717] disabled:opacity-75"
                    />
                    {matchedRecordedOrder && (
                      <p className="text-[11px] text-emerald-700 mt-1">
                        Verified directly from your recorded order (₹{matchedRecordedOrder.finalTotal})
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-semibold text-[#171717] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Aarav Mehta"
                      className="w-full px-3.5 py-2.5 border border-[#E9E5DF] bg-[#F5F3EF]/60 text-[#171717] rounded-[4px] focus:outline-none focus:border-[#171717]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#171717] mb-1.5">
                      WhatsApp Phone or Email *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerContact}
                      onChange={(e) => setCustomerContact(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3.5 py-2.5 border border-[#E9E5DF] bg-[#F5F3EF]/60 text-[#171717] rounded-[4px] focus:outline-none focus:border-[#171717]"
                    />
                  </div>
                </div>

                {/* Live Qualifying Tier Preview */}
                <div className="p-4 bg-[#F5F3EF] border border-[#E9E5DF] rounded-[4px] flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#777777] font-semibold">
                      Estimated Next-Purchase Reward
                    </p>
                    <p className="text-sm font-semibold text-[#171717]">
                      Purchase Bracket: {qualifiedTier.label}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 bg-[#171717] text-white text-xs font-semibold rounded-[2px]">
                      {qualifiedTier.discountPercent}% OFF
                    </span>
                    <p className="text-[10px] text-[#777777] mt-1">Upon Admin Approval</p>
                  </div>
                </div>

                {/* Rating & Space */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-[#171717] mb-1.5">Your Rating</label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1.5 border border-[#E9E5DF] rounded-[4px] hover:border-[#171717] transition-colors"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= rating ? 'fill-[#B69A78] text-[#B69A78]' : 'text-[#CCCCCC]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#171717] mb-1.5">Space Style</label>
                    <select
                      value={roomStyle}
                      onChange={(e) => setRoomStyle(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#E9E5DF] bg-[#F5F3EF]/60 text-[#171717] rounded-[4px] focus:outline-none focus:border-[#171717]"
                    >
                      {ROOM_STYLES.map((style) => (
                        <option key={style} value={style}>
                          {style}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Wall Photo Upload */}
                <div className="space-y-2 text-xs">
                  <label className="block font-semibold text-[#171717]">
                    Installed Wall Photo *
                  </label>
                  <label className="flex flex-col sm:flex-row items-center justify-between gap-4 border border-dashed border-[#B69A78] bg-[#F5F3EF]/50 p-4 rounded-[4px] cursor-pointer hover:bg-[#F5F3EF] transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white border border-[#E9E5DF] flex items-center justify-center rounded-[4px]">
                        <Camera className="w-4 h-4 text-[#171717]" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#171717]">
                          {uploadingPhoto
                            ? 'Optimizing photo...'
                            : photoDataUrl
                              ? 'Wall photo ready — click to replace'
                              : 'Upload photo of your WALLORA frames mounted on your wall'}
                        </p>
                        <p className="text-[11px] text-[#777777]">
                          JPG or PNG • Clear view of installed frames
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#171717] text-white text-[11px] font-medium uppercase tracking-wider rounded-[4px] shrink-0">
                      <Upload className="w-3.5 h-3.5" /> Choose Photo
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  {photoDataUrl && (
                    <div className="mt-2 relative w-40 aspect-[4/3] border border-[#E9E5DF] rounded-[4px] overflow-hidden bg-[#F5F3EF]">
                      <img
                        src={photoDataUrl}
                        alt="Uploaded installed wall preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Review Text */}
                <div className="text-xs">
                  <label className="block font-semibold text-[#171717] mb-1.5">
                    Your Experience &amp; Review *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Share how your WALLORA frames look on your wall, print clarity, or packaging feedback..."
                    className="w-full px-3.5 py-2.5 border border-[#E9E5DF] bg-[#F5F3EF]/60 text-[#171717] rounded-[4px] focus:outline-none focus:border-[#171717]"
                  />
                </div>

                {submitError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-[4px] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                {submitSuccess && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-[4px] space-y-1">
                    <p className="font-semibold flex items-center gap-1.5">
                      <Check className="w-4 h-4" /> Wall Story Submitted for Order {submitSuccess.orderId}!
                    </p>
                    <p className="text-emerald-800">
                      Status: <strong>Pending Admin Approval</strong>. Once approved, your next-purchase coupon will unlock in the tracker on the right.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploadingPhoto}
                  className="w-full py-3.5 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-[4px] transition-colors disabled:opacity-50"
                >
                  Submit Wall Photo &amp; Claim Reward
                </button>
              </form>
            )}
          </div>

          {/* Right: Live Reward Status & Coupon Lookup */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#E9E5DF] bg-[#F5F3EF]/60 p-6 sm:p-7 rounded-[4px] space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#B69A78] font-semibold">
                  Step 2 • Track Approval &amp; Coupon
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#171717] mt-1">
                  Check Your Reward Status
                </h2>
                <p className="text-xs text-[#777777] mt-1">
                  Enter your Order ID, phone number, or name to see admin approval status and copy your coupon code.
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Search Order ID (e.g. WLR-...) or Phone"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E9E5DF] text-xs rounded-[4px] focus:outline-none focus:border-[#171717]"
                />
              </div>

              {lookupQuery.trim() ? (
                lookupResults.length === 0 ? (
                  <p className="text-xs text-[#777777] py-4 text-center bg-white border border-[#E9E5DF] rounded-[4px]">
                    No submission matched "{lookupQuery}". Submit your wall photo using the form.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {lookupResults.map((sub) => {
                      const coupon = sub.coupon;
                      const isExpired = coupon ? Date.now() > new Date(coupon.expiresAt).getTime() : false;
                      const isRedeemed = Boolean(coupon?.redeemedAt);

                      return (
                        <div
                          key={sub.id}
                          className="bg-white border border-[#E9E5DF] p-4 rounded-[4px] space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-xs font-semibold text-[#171717]">
                                Order #{sub.orderId}
                              </p>
                              <p className="text-[11px] text-[#777777]">
                                {sub.customerName} • Verified ₹{sub.verifiedPurchaseAmount}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-[2px] ${
                                sub.status === 'approved'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : sub.status === 'rejected'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {sub.status}
                            </span>
                          </div>

                          {sub.status === 'pending' && (
                            <p className="text-xs text-[#555555]">
                              Your wall photo is waiting for admin verification. Once approved, your{' '}
                              <strong>
                                {resolveRewardTierForAmount(sub.verifiedPurchaseAmount, settings).discountPercent}% OFF
                              </strong>{' '}
                              coupon will appear right here.
                            </p>
                          )}

                          {sub.status === 'rejected' && (
                            <p className="text-xs text-rose-700">
                              {sub.adminNote || 'Submission declined by admin. Contact WALLORA support if you need help.'}
                            </p>
                          )}

                          {sub.status === 'approved' && coupon && (
                            <div className="bg-[#F5F3EF] border border-[#E9E5DF] p-3.5 rounded-[4px] space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <div>
                                  <p className="text-[10px] uppercase tracking-wider text-[#777777]">
                                    Reward Coupon ({coupon.discountPercent}% OFF)
                                  </p>
                                  <p className="font-mono text-sm font-bold text-[#171717] tracking-wider">
                                    {coupon.code}
                                  </p>
                                </div>

                                {!isRedeemed && !isExpired && !coupon.revoked && (
                                  <button
                                    type="button"
                                    onClick={() => handleCopyCoupon(coupon.code)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#171717] text-white text-[11px] font-medium rounded-[4px] hover:bg-black"
                                  >
                                    {copiedCode === coupon.code ? (
                                      <>
                                        <Check className="w-3 h-3" /> Copied
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" /> Copy
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#555555]">
                                <span>
                                  {coupon.maxDiscountCap
                                    ? `Max discount ₹${coupon.maxDiscountCap}`
                                    : 'No rupee cap'}
                                </span>
                                <span>
                                  {isRedeemed
                                    ? `Redeemed on Order #${coupon.redeemedOnOrderId}`
                                    : coupon.revoked
                                      ? 'Deactivated by Admin'
                                      : isExpired
                                        ? 'Expired'
                                        : `Valid until ${new Date(coupon.expiresAt).toLocaleDateString('en-IN')}`}
                                </span>
                              </div>

                              {!isRedeemed && !isExpired && !coupon.revoked && (
                                <Link
                                  to="/shop"
                                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#171717] hover:text-[#B69A78]"
                                >
                                  Shop &amp; Apply at Checkout <ArrowRight className="w-3 h-3" />
                                </Link>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
              ) : (
                <div className="bg-white border border-[#E9E5DF] p-5 rounded-[4px] text-xs text-[#777777] space-y-2">
                  <p className="font-medium text-[#171717]">How Reward Redemption Works:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Only 1 reward coupon is issued per completed order.</li>
                    <li>Coupon activates immediately once approved by WALLORA Admin.</li>
                    <li>Apply the coupon code on your next purchase at Checkout.</li>
                    <li>Coupon expiry and max discount caps follow admin campaign settings.</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Approved Customer Wall Stories Gallery */}
      <section className="py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E9E5DF] pb-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#B69A78] font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Real Homes Featuring WALLORA
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] mt-1">
                Verified Wall Stories
              </h2>
            </div>
            <span className="text-xs text-[#777777]">
              {approvedStories.length} approved installation{approvedStories.length === 1 ? '' : 's'}
            </span>
          </div>

          {approvedStories.length === 0 ? (
            <div className="border border-dashed border-[#E9E5DF] bg-[#F5F3EF]/40 p-10 text-center rounded-[4px] space-y-2">
              <p className="text-sm font-medium text-[#171717]">Be the first WALLORA Wall Story featured here</p>
              <p className="text-xs text-[#777777]">
                Submit a photo of your installed frames above — approved stories appear in this gallery with your reward badge.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {approvedStories.map((story) => (
                <article
                  key={story.id}
                  className="border border-[#E9E5DF] bg-white rounded-[4px] overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(story.photoDataUrl)}
                    className="aspect-[4/3] bg-[#F5F3EF] overflow-hidden group text-left"
                  >
                    <img
                      src={story.photoDataUrl}
                      alt={`${story.customerName}'s ${story.roomStyle}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: story.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-[#B69A78] text-[#B69A78]" />
                          ))}
                        </div>
                        <span className="text-[10px] uppercase tracking-wider text-[#777777]">
                          {story.roomStyle}
                        </span>
                      </div>
                      <p className="text-xs text-[#555555] leading-relaxed">“{story.reviewText}”</p>
                    </div>

                    <div className="pt-3 border-t border-[#E9E5DF] flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#171717]">{story.customerName}</span>
                      <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                        <Check className="w-3 h-3" /> Verified Buyer
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Photo Lightbox */}
      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <img
            src={lightboxPhoto}
            alt="Installed WALLORA wall photo"
            className="max-w-full max-h-[88vh] object-contain rounded-[4px]"
          />
        </div>
      )}
    </div>
  );
};

export default WallStoriesPage;
