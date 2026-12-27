import React, { useState } from 'react';
import {
  Check,
  Copy,
  Gift,
  MessageCircle,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  approveWallStoryReview,
  DEFAULT_WALL_STORIES_SETTINGS,
  normalizeOrderId,
  recordCompletedOrder,
  rejectWallStoryReview,
  resolveRewardTierForAmount,
  revokeOrRestoreCoupon,
  useWallStoriesStore,
} from '@/utils/wallStoriesStore';
import type { WallStoryReviewSubmission } from '@/types/wallStories';

export const WallStoriesAdminTab: React.FC = () => {
  const { settings, submissions, orders, updateSettings, updateSubmissions } =
    useWallStoriesStore();

  const [subTab, setSubTab] = useState<'reviews' | 'rules' | 'orders'>('reviews');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>(
    'all'
  );
  const [copiedCode, setCopiedCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Per-review approval overrides
  const [amountEdits, setAmountEdits] = useState<Record<string, string>>({});
  const [expiryEdits, setExpiryEdits] = useState<Record<string, string>>({});
  const [capEdits, setCapEdits] = useState<Record<string, string>>({});
  const [noteEdits, setNoteEdits] = useState<Record<string, string>>({});
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  // Manual completed order entry (for offline / WhatsApp DM orders)
  const [manualOrder, setManualOrder] = useState({
    orderId: '',
    customerName: '',
    phone: '',
    amount: '',
  });

  const filteredSubmissions = submissions.filter((s) =>
    filterStatus === 'all' ? true : s.status === filterStatus
  );

  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  const approvedCount = submissions.filter((s) => s.status === 'approved').length;
  const redeemedCount = submissions.filter((s) => Boolean(s.coupon?.redeemedAt)).length;

  const handleApprove = (sub: WallStoryReviewSubmission) => {
    setErrorMsg('');
    const verifiedAmt =
      amountEdits[sub.id] !== undefined
        ? Number(amountEdits[sub.id])
        : sub.verifiedPurchaseAmount;
    const expiryDays =
      expiryEdits[sub.id] !== undefined
        ? Number(expiryEdits[sub.id])
        : settings.defaultExpiryDays;
    const capVal =
      capEdits[sub.id] !== undefined && capEdits[sub.id].trim() !== ''
        ? Number(capEdits[sub.id])
        : undefined;

    try {
      approveWallStoryReview(sub.id, {
        verifiedPurchaseAmount: verifiedAmt,
        expiryDays,
        maxDiscountCap: capVal,
        adminNote: noteEdits[sub.id],
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to approve review.');
    }
  };

  const handleReject = (subId: string) => {
    rejectWallStoryReview(subId, noteEdits[subId]);
  };

  const handleDeleteSubmission = (subId: string) => {
    if (!window.confirm('Delete this Wall Story submission record?')) return;
    updateSubmissions(submissions.filter((s) => s.id !== subId));
  };

  const copyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const sendCouponViaWhatsApp = (sub: WallStoryReviewSubmission) => {
    if (!sub.coupon) return;
    const digits = sub.customerContact.replace(/\D/g, '');
    const waPhone =
      digits.length === 10 ? `91${digits}` : digits.length >= 11 ? digits : '';
    const msg = [
      `Hi ${sub.customerName}! 🎉`,
      `Your *${settings.campaignName}* photo review for Order *#${sub.orderId}* is approved!`,
      ``,
      `• *Next Purchase Discount:* ${sub.coupon.discountPercent}% OFF`,
      `• *Coupon Code:* *${sub.coupon.code}*`,
      sub.coupon.maxDiscountCap
        ? `• *Max Discount Cap:* ₹${sub.coupon.maxDiscountCap}`
        : null,
      `• *Valid Until:* ${new Date(sub.coupon.expiresAt).toLocaleDateString('en-IN')}`,
      ``,
      `Apply this coupon at WALLORA checkout on your next frame order. Thank you for turning your walls into art!`,
    ]
      .filter(Boolean)
      .join('\n');

    const base = waPhone ? `https://wa.me/${waPhone}` : 'https://wa.me/';
    window.open(`${base}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const handleAddManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(manualOrder.amount);
    if (!manualOrder.customerName.trim() || !amt || amt <= 0) return;

    recordCompletedOrder({
      orderId: manualOrder.orderId.trim() || undefined,
      customerName: manualOrder.customerName.trim(),
      phone: manualOrder.phone.trim(),
      subtotal: amt,
      discountAmount: 0,
      shippingFee: 0,
      finalTotal: amt,
      paymentMethod: 'whatsapp-manual',
      itemsSummary: 'Admin logged completed order',
      status: 'completed',
    });

    setManualOrder({ orderId: '', customerName: '', phone: '', amount: '' });
  };

  return (
    <div className="space-y-6">
      {/* Header & KPI Strip */}
      <div className="bg-white border border-[#E5E5E0] rounded-[4px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#B69A78]">
            Campaign Moderation &amp; Rewards
          </span>
          <h2 className="text-lg font-semibold text-[#171717]">
            {settings.campaignName} — {settings.campaignSubtitle}
          </h2>
          <p className="text-xs text-[#777777] mt-0.5">
            Approve customer wall photos, control expiry &amp; rupee discount caps, and issue single-use next-order coupons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'reviews' as const, label: `Reviews (${submissions.length})` },
            { id: 'rules' as const, label: 'Campaign Rules & Caps' },
            { id: 'orders' as const, label: `Orders (${orders.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-[4px] border transition-colors ${
                subTab === t.id
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-[#171717] border-[#E5E5E0] hover:border-[#171717]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E5E0] p-4 rounded-[4px]">
          <p className="text-[10px] uppercase tracking-wider text-[#777777]">Pending Approval</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{pendingCount}</p>
        </div>
        <div className="bg-white border border-[#E5E5E0] p-4 rounded-[4px]">
          <p className="text-[10px] uppercase tracking-wider text-[#777777]">Approved Coupons</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{approvedCount}</p>
        </div>
        <div className="bg-white border border-[#E5E5E0] p-4 rounded-[4px]">
          <p className="text-[10px] uppercase tracking-wider text-[#777777]">Coupons Redeemed</p>
          <p className="text-2xl font-bold text-[#171717] mt-1">{redeemedCount}</p>
        </div>
        <div className="bg-white border border-[#E5E5E0] p-4 rounded-[4px]">
          <p className="text-[10px] uppercase tracking-wider text-[#777777]">Default Expiry</p>
          <p className="text-2xl font-bold text-[#171717] mt-1">{settings.defaultExpiryDays} days</p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-[4px]">
          {errorMsg}
        </div>
      )}

      {/* TAB 1: Review Approval Queue & Coupons */}
      {subTab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1.5 text-xs font-medium capitalize rounded-[4px] border ${
                    filterStatus === st
                      ? 'bg-[#171717] text-white border-[#171717]'
                      : 'bg-white text-[#555555] border-[#E5E5E0]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredSubmissions.length === 0 ? (
            <div className="bg-white border border-[#E5E5E0] p-10 text-center rounded-[4px] text-xs text-[#777777]">
              No photo review submissions in this view yet. Customers can submit via{' '}
              <span className="font-mono text-[#171717]">/wall-stories</span>.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSubmissions.map((sub) => {
                const matchedOrder = orders.find(
                  (o) => normalizeOrderId(o.orderId) === normalizeOrderId(sub.orderId)
                );
                const editedAmt =
                  amountEdits[sub.id] !== undefined
                    ? Number(amountEdits[sub.id])
                    : sub.verifiedPurchaseAmount;
                const calculatedTier = resolveRewardTierForAmount(editedAmt, settings);

                return (
                  <div
                    key={sub.id}
                    className="bg-white border border-[#E5E5E0] rounded-[4px] p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
                  >
                    {/* Wall Photo Preview */}
                    <div className="lg:col-span-3 space-y-2">
                      <button
                        type="button"
                        onClick={() => setPreviewPhoto(sub.photoDataUrl)}
                        className="w-full aspect-[4/3] bg-[#F5F3EF] border border-[#E5E5E0] rounded-[4px] overflow-hidden"
                      >
                        <img
                          src={sub.photoDataUrl}
                          alt={sub.customerName}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      <p className="text-[10px] text-[#777777] text-center">
                        Click photo to inspect full wall
                      </p>
                    </div>

                    {/* Customer & Order Details */}
                    <div className="lg:col-span-5 space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#171717]">
                          Order #{sub.orderId}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-semibold uppercase rounded-[2px] ${
                            sub.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : sub.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {sub.status}
                        </span>
                        <span className="text-[11px] text-[#777777]">
                          {new Date(sub.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>

                      <div className="text-[#555555] space-y-0.5">
                        <p>
                          <strong className="text-[#171717]">{sub.customerName}</strong> •{' '}
                          {sub.customerContact}
                        </p>
                        <p>
                          Room: {sub.roomStyle} •{' '}
                          <span className="inline-flex items-center gap-0.5 text-[#B69A78]">
                            {sub.rating} <Star className="w-3 h-3 fill-[#B69A78]" />
                          </span>
                        </p>
                        <p>
                          Customer Declared Amount: <strong>₹{sub.declaredPurchaseAmount}</strong>
                          {matchedOrder && (
                            <span className="ml-2 text-emerald-700 font-medium">
                              (Browser Order Matched: ₹{matchedOrder.finalTotal})
                            </span>
                          )}
                        </p>
                      </div>

                      <p className="p-2.5 bg-[#F7F7F5] border border-[#E5E5E0] rounded-[4px] text-[#171717] italic">
                        “{sub.reviewText}”
                      </p>
                    </div>

                    {/* Verification & Coupon Controls */}
                    <div className="lg:col-span-4 space-y-3 text-xs bg-[#F7F7F5] border border-[#E5E5E0] p-4 rounded-[4px]">
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-[#555555] mb-1">
                            Verified ₹
                          </label>
                          <input
                            type="number"
                            value={amountEdits[sub.id] ?? sub.verifiedPurchaseAmount}
                            onChange={(e) =>
                              setAmountEdits({ ...amountEdits, [sub.id]: e.target.value })
                            }
                            className="w-full px-2 py-1.5 bg-white border border-[#E5E5E0] rounded-[4px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-[#555555] mb-1">
                            Expiry Days
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={expiryEdits[sub.id] ?? settings.defaultExpiryDays}
                            onChange={(e) =>
                              setExpiryEdits({ ...expiryEdits, [sub.id]: e.target.value })
                            }
                            className="w-full px-2 py-1.5 bg-white border border-[#E5E5E0] rounded-[4px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-[#555555] mb-1">
                            Max Cap ₹
                          </label>
                          <input
                            type="number"
                            placeholder={
                              settings.globalMaxDiscountCap
                                ? String(settings.globalMaxDiscountCap)
                                : 'None'
                            }
                            value={capEdits[sub.id] ?? (sub.coupon?.maxDiscountCap ?? '')}
                            onChange={(e) =>
                              setCapEdits({ ...capEdits, [sub.id]: e.target.value })
                            }
                            className="w-full px-2 py-1.5 bg-white border border-[#E5E5E0] rounded-[4px]"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] bg-white border border-[#E5E5E0] px-2.5 py-1.5 rounded-[4px]">
                        <span>Tier Match ({calculatedTier.label})</span>
                        <span className="font-bold text-[#171717]">
                          {calculatedTier.discountPercent}% OFF
                        </span>
                      </div>

                      <input
                        type="text"
                        placeholder="Optional admin note / decline reason"
                        value={noteEdits[sub.id] ?? sub.adminNote ?? ''}
                        onChange={(e) =>
                          setNoteEdits({ ...noteEdits, [sub.id]: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-[#E5E5E0] rounded-[4px]"
                      />

                      {sub.status !== 'approved' ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleApprove(sub)}
                            className="flex-1 py-2 bg-[#171717] hover:bg-black text-white font-semibold rounded-[4px] inline-flex items-center justify-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve &amp; Generate
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(sub.id)}
                            className="px-3 py-2 bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold rounded-[4px] inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSubmission(sub.id)}
                            className="p-2 text-[#777777] hover:text-rose-600"
                            title="Delete submission"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        sub.coupon && (
                          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-[4px] space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="font-mono font-bold text-[#171717]">
                                  {sub.coupon.code}
                                </p>
                                <p className="text-[10px] text-emerald-800">
                                  {sub.coupon.discountPercent}% OFF •{' '}
                                  {sub.coupon.maxDiscountCap
                                    ? `Max ₹${sub.coupon.maxDiscountCap} • `
                                    : ''}
                                  Exp: {new Date(sub.coupon.expiresAt).toLocaleDateString('en-IN')}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => copyCoupon(sub.coupon!.code)}
                                className="px-2.5 py-1 bg-white border border-emerald-300 rounded-[4px] text-[10px] font-semibold inline-flex items-center gap-1"
                              >
                                <Copy className="w-3 h-3" />
                                {copiedCode === sub.coupon.code ? 'Copied' : 'Copy'}
                              </button>
                            </div>

                            {sub.coupon.redeemedAt && (
                              <p className="text-[10px] font-semibold text-emerald-900">
                                Redeemed on Order #{sub.coupon.redeemedOnOrderId} (
                                {new Date(sub.coupon.redeemedAt).toLocaleDateString('en-IN')})
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => sendCouponViaWhatsApp(sub)}
                                className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-[4px] text-[11px] font-semibold inline-flex items-center justify-center gap-1"
                              >
                                <MessageCircle className="w-3.5 h-3.5" /> Send on WhatsApp
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  revokeOrRestoreCoupon(sub.id, !sub.coupon?.revoked)
                                }
                                className="px-2.5 py-1.5 bg-white border border-[#E5E5E0] text-[#555555] rounded-[4px] text-[10px] font-medium"
                              >
                                {sub.coupon.revoked ? 'Restore' : 'Revoke'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSubmission(sub.id)}
                                className="p-1.5 text-[#777777] hover:text-rose-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Campaign Rules & Caps */}
      {subTab === 'rules' && (
        <div className="bg-white border border-[#E5E5E0] rounded-[4px] p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E0] pb-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#B69A78]" />
              <h3 className="font-semibold text-base text-[#171717]">
                Campaign Settings, Expiry &amp; Discount Caps
              </h3>
            </div>
            <button
              type="button"
              onClick={() => updateSettings(DEFAULT_WALL_STORIES_SETTINGS)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E5E5E0] text-xs font-medium rounded-[4px] hover:border-[#171717]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <label className="flex items-center gap-2.5 border border-[#E5E5E0] p-3.5 rounded-[4px] cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => updateSettings({ ...settings, enabled: e.target.checked })}
                className="accent-[#171717]"
              />
              <div>
                <p className="font-semibold text-[#171717]">Campaign Active</p>
                <p className="text-[11px] text-[#777777]">Allow new customer submissions</p>
              </div>
            </label>

            <label className="flex items-center gap-2.5 border border-[#E5E5E0] p-3.5 rounded-[4px] cursor-pointer">
              <input
                type="checkbox"
                checked={settings.oneRewardPerOrder}
                onChange={(e) =>
                  updateSettings({ ...settings, oneRewardPerOrder: e.target.checked })
                }
                className="accent-[#171717]"
              />
              <div>
                <p className="font-semibold text-[#171717]">1 Reward Per Order</p>
                <p className="text-[11px] text-[#777777]">Block duplicate order claims</p>
              </div>
            </label>

            <div className="border border-[#E5E5E0] p-3.5 rounded-[4px]">
              <label className="block font-semibold text-[#171717] mb-1">
                Default Coupon Expiry (Days)
              </label>
              <input
                type="number"
                min={1}
                value={settings.defaultExpiryDays}
                onChange={(e) =>
                  updateSettings({
                    ...settings,
                    defaultExpiryDays: Math.max(1, Number(e.target.value) || 45),
                  })
                }
                className="w-full px-2.5 py-1.5 border border-[#E5E5E0] rounded-[4px]"
              />
            </div>

            <div className="border border-[#E5E5E0] p-3.5 rounded-[4px]">
              <label className="block font-semibold text-[#171717] mb-1">
                Global Max Discount Cap (₹)
              </label>
              <input
                type="number"
                min={0}
                placeholder="Blank = No ₹ cap"
                value={settings.globalMaxDiscountCap ?? ''}
                onChange={(e) => {
                  const val = e.target.value.trim();
                  updateSettings({
                    ...settings,
                    globalMaxDiscountCap: val ? Math.max(1, Number(val)) : null,
                  });
                }}
                className="w-full px-2.5 py-1.5 border border-[#E5E5E0] rounded-[4px]"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Purchase Bracket Tiers
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {settings.tiers.map((tier, idx) => (
                <div
                  key={tier.id}
                  className="border border-[#E5E5E0] bg-[#F7F7F5] p-4 rounded-[4px] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#171717]">{tier.label}</span>
                    <Gift className="w-4 h-4 text-[#B69A78]" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-[#777777] mb-1">Discount %</label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={tier.discountPercent}
                        onChange={(e) => {
                          const nextTiers = [...settings.tiers];
                          nextTiers[idx] = {
                            ...tier,
                            discountPercent: Math.max(1, Number(e.target.value) || 5),
                          };
                          updateSettings({ ...settings, tiers: nextTiers });
                        }}
                        className="w-full px-2.5 py-1.5 bg-white border border-[#E5E5E0] rounded-[4px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#777777] mb-1">
                        Tier Max Cap ₹
                      </label>
                      <input
                        type="number"
                        placeholder="Optional"
                        value={tier.maxDiscountCap ?? ''}
                        onChange={(e) => {
                          const val = e.target.value.trim();
                          const nextTiers = [...settings.tiers];
                          nextTiers[idx] = {
                            ...tier,
                            maxDiscountCap: val ? Math.max(1, Number(val)) : null,
                          };
                          updateSettings({ ...settings, tiers: nextTiers });
                        }}
                        className="w-full px-2.5 py-1.5 bg-white border border-[#E5E5E0] rounded-[4px]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Completed Orders Ledger */}
      {subTab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddManualOrder}
            className="lg:col-span-4 bg-white border border-[#E5E5E0] p-5 rounded-[4px] space-y-3 text-xs"
          >
            <h3 className="font-semibold text-sm text-[#171717] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#B69A78]" />
              Record Completed Offline / WhatsApp Order
            </h3>
            <input
              type="text"
              placeholder="Order ID (leave blank to auto-generate)"
              value={manualOrder.orderId}
              onChange={(e) =>
                setManualOrder({ ...manualOrder, orderId: e.target.value.toUpperCase() })
              }
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] uppercase"
            />
            <input
              type="text"
              required
              placeholder="Customer Name *"
              value={manualOrder.customerName}
              onChange={(e) => setManualOrder({ ...manualOrder, customerName: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px]"
            />
            <input
              type="text"
              placeholder="Phone / Contact"
              value={manualOrder.phone}
              onChange={(e) => setManualOrder({ ...manualOrder, phone: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px]"
            />
            <input
              type="number"
              required
              min={1}
              placeholder="Completed Purchase Amount (₹) *"
              value={manualOrder.amount}
              onChange={(e) => setManualOrder({ ...manualOrder, amount: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px]"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-[#171717] text-white font-semibold rounded-[4px] inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Save Completed Order
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-[#E5E5E0] rounded-[4px] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F5] border-b border-[#E5E5E0] text-[#555555]">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Final Total</th>
                  <th className="py-3 px-4">Reward Tier</th>
                  <th className="py-3 px-4">Coupon Used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E0]">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#777777]">
                      No orders recorded in this browser yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => {
                    const tier = resolveRewardTierForAmount(ord.finalTotal, settings);
                    return (
                      <tr key={ord.orderId}>
                        <td className="py-3 px-4 font-mono font-semibold">{ord.orderId}</td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#171717]">{ord.customerName}</p>
                          <p className="text-[10px] text-[#777777]">{ord.phone}</p>
                        </td>
                        <td className="py-3 px-4 font-semibold">₹{ord.finalTotal}</td>
                        <td className="py-3 px-4">{tier.discountPercent}% OFF eligible</td>
                        <td className="py-3 px-4">{ord.couponCode || '—'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <img
            src={previewPhoto}
            alt="Customer wall review"
            className="max-w-full max-h-[88vh] object-contain rounded-[4px]"
          />
        </div>
      )}
    </div>
  );
};

export default WallStoriesAdminTab;
