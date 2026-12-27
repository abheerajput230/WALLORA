import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Check,
  ShieldCheck,
  RotateCcw,
  Copy,
  KeyRound,
  Ruler,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import {
  useSignatureRates,
  type FrameSizeId,
  type BorderWidthId,
  type SheetTypeId,
  type BorderSheetRateSpec,
} from '@/data/offlineRates';
import {
  attemptAdminLogin,
  getOwnerEmail,
  isAdminSessionUnlocked,
  lockAdminSession,
  PRIVATE_STUDIO_PATH,
  touchAdminSession,
  updateAdminPassword,
} from '@/utils/adminSecurity';

interface SignatureFrameAndAdminSectionProps {
  /** Render only the dark Admin Offline Rate Vault (for /admin-rates standalone route) */
  adminOnly?: boolean;
  /** Render only the public Frame Size Matrix (for Shop page) */
  publicOnly?: boolean;
}

const FRAME_FINISHES = [
  { name: 'Matte Black', moulding: '#171717', inner: '#0B0B0B', swatch: '#171717' },
  { name: 'Natural Oak', moulding: '#9E7348', inner: '#7A5531', swatch: '#A6784B' },
  { name: 'Studio White', moulding: '#F9F8F5', inner: '#DED9D0', swatch: '#F5F3EF' },
  { name: 'Brushed Brass', moulding: '#B69A78', inner: '#8C7254', swatch: '#B69A78' },
] as const;

const SAMPLE_FRAME_POSTER =
  'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=900&auto=format&fit=crop&q=85';

export const SignatureFrameAndAdminSection: React.FC<SignatureFrameAndAdminSectionProps> = ({
  adminOnly = false,
  publicOnly = false,
}) => {
  const { addItem } = useCart();
  const {
    sizeRates,
    extraRates,
    updateSizeRate,
    updatePosterAddon,
    updateExtraRate,
    resetAll,
  } = useSignatureRates();

  // Public Interactive Frame Configurator State
  const [selectedSizeId, setSelectedSizeId] = useState<FrameSizeId>('13x19');
  const [borderWidth, setBorderWidth] = useState<BorderWidthId>('0.5');
  const [sheetType, setSheetType] = useState<SheetTypeId>('acrylic');
  const [includePoster, setIncludePoster] = useState<boolean>(true);
  const [finishIdx, setFinishIdx] = useState<number>(0);
  const [addedOnline, setAddedOnline] = useState<boolean>(false);

  // Admin Password Gate State (checks valid idle-aware session)
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => isAdminSessionUnlocked());
  const [ownerEmailInput, setOwnerEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const requiredOwnerEmail = getOwnerEmail();

  // Admin Quote Calculator State
  const [quoteSizeId, setQuoteSizeId] = useState<FrameSizeId>('9x13');
  const [quoteBorder, setQuoteBorder] = useState<BorderWidthId>('0.5');
  const [quoteSheet, setQuoteSheet] = useState<SheetTypeId>('acrylic');
  const [quoteWithPoster, setQuoteWithPoster] = useState<boolean>(true);
  const [quoteQty, setQuoteQty] = useState<number>(1);
  const [copiedQuote, setCopiedQuote] = useState<boolean>(false);
  const [showPassChange, setShowPassChange] = useState<boolean>(false);
  const [newPassword, setNewPassword] = useState<string>('');
  const [passSavedMsg, setPassSavedMsg] = useState<string>('');

  const activeSizeEntry = sizeRates.find((r) => r.id === selectedSizeId) || sizeRates[0];
  const activeBorderRates = activeSizeEntry.borders[borderWidth];
  const posterDelta = includePoster ? 0 : activeSizeEntry.posterAddon;

  const getNetPrice = (basePrice: number) => Math.max(0, basePrice - posterDelta);
  const activeOnlinePrice = getNetPrice(
    sheetType === 'acrylic' ? activeBorderRates.onlineAcrylic : activeBorderRates.onlineGlass
  );
  const activeFinish = FRAME_FINISHES[finishIdx];
  const sheetLabel = sheetType === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass';
  const posterModeLabel = includePoster
    ? `With ${activeSizeEntry.posterSize} ${activeSizeEntry.paperSpec} Poster`
    : 'Frame Only (Without Poster)';

  const handleAddOnlineFrame = () => {
    addItem(
      {
        id: `sig-${activeSizeEntry.id}-${borderWidth}-${sheetType}-${
          includePoster ? 'poster' : 'frameonly'
        }-${activeFinish.name.toLowerCase().replace(/\s+/g, '-')}`,
        title: `${activeSizeEntry.frameSize} Frame (${borderWidth}" • ${sheetLabel}${
          includePoster ? ' + Poster' : ' • Frame Only'
        })`,
        slug: 'shop/a4-frames',
        category: 'Signature Wall Frames',
        subcategory: posterModeLabel,
        tags: [
          activeSizeEntry.frameSize,
          `${borderWidth}" Border`,
          sheetLabel,
          includePoster ? 'With Poster' : 'Without Poster',
          activeFinish.name,
        ],
        image: SAMPLE_FRAME_POSTER,
        description: `${activeSizeEntry.frameSize} frame with ${borderWidth}" border, ${sheetLabel}, ${posterModeLabel}.`,
        paperQuality: `${posterModeLabel} • ${sheetLabel}`,
        rating: 4.9,
        reviews: 178,
      },
      `${activeSizeEntry.frameSize} (${borderWidth}" • ${sheetLabel})`,
      true,
      activeFinish.name,
      1,
      activeOnlinePrice,
      posterModeLabel
    );
    setAddedOnline(true);
    setTimeout(() => setAddedOnline(false), 2200);
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = attemptAdminLogin(passwordInput, ownerEmailInput);
    if (res.ok) {
      setIsUnlocked(true);
      setPasswordInput('');
      setAuthError('');
    } else {
      setAuthError(res.error || 'Invalid owner credentials. Offline rates remain locked.');
    }
  };

  const handleLockVault = () => {
    lockAdminSession();
    setIsUnlocked(false);
    setPasswordInput('');
    setAuthError('');
    setShowPassChange(false);
    setNewPassword('');
    setPassSavedMsg('');
  };

  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateAdminPassword(newPassword);
    if (!res.ok) {
      setPassSavedMsg(res.error || 'Use at least 6 characters.');
      return;
    }
    setNewPassword('');
    setPassSavedMsg('Admin password updated.');
    setTimeout(() => setPassSavedMsg(''), 2500);
  };

  // Offline Quote Calculation
  const quoteEntry = sizeRates.find((r) => r.id === quoteSizeId) || sizeRates[0];
  const quoteBorderSpec = quoteEntry.borders[quoteBorder];
  const isBulkApplied = quoteQty >= quoteBorderSpec.bulkQty;
  const quotePosterDelta = quoteWithPoster ? 0 : quoteEntry.posterAddon;
  const quoteOnlineUnit = Math.max(
    0,
    (quoteSheet === 'acrylic' ? quoteBorderSpec.onlineAcrylic : quoteBorderSpec.onlineGlass) -
      quotePosterDelta
  );
  const quoteOfflineUnit = Math.max(
    0,
    (isBulkApplied
      ? quoteSheet === 'acrylic'
        ? quoteBorderSpec.bulkOfflineAcrylic
        : quoteBorderSpec.bulkOfflineGlass
      : quoteSheet === 'acrylic'
        ? quoteBorderSpec.offlineAcrylic
        : quoteBorderSpec.offlineGlass) - quotePosterDelta
  );
  const quoteTotal = quoteOfflineUnit * Math.max(1, quoteQty);

  const handleCopyQuote = () => {
    const text = [
      `WALLORA Offline Estimate`,
      `Frame Size: ${quoteEntry.frameSize} (${quoteBorder}" Border)`,
      `Option: ${
        quoteWithPoster
          ? `With ${quoteEntry.posterSize} ${quoteEntry.paperSpec} Poster`
          : 'Frame Only (Without Poster)'
      }`,
      `Front Sheet: ${quoteSheet === 'acrylic' ? 'Acrylic Sheet' : 'Glass Front'}`,
      `Qty: ${quoteQty} pcs`,
      `Unit Rate: ₹${quoteOfflineUnit} (${isBulkApplied ? 'Bulk Rate' : 'Offline Counter'})`,
      `Total Payable: ₹${quoteTotal.toLocaleString('en-IN')}`,
    ].join('\n');
    navigator.clipboard?.writeText(text);
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 2000);
  };

  return (
    <>
      {/* PUBLIC SECTION: 5 Frame Sizes × With/Without Poster × 0.5"/0.75" Border × Acrylic/Glass */}
      {!adminOnly && (
        <section
          id="signature-frame-sizes"
          className="py-12 lg:py-16 bg-[#F5F3EF] border-b border-[#E9E5DF]"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left: Dynamic Proportional Preview */}
              <div className="lg:col-span-6">
                <div className="bg-[#FFFFFF] border border-[#E9E5DF] rounded-[2px] p-7 sm:p-12 flex flex-col items-center justify-center relative min-h-[430px]">
                  <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] uppercase tracking-[0.18em] text-[#777777] mb-6">
                    <span>Outer Frame: {activeSizeEntry.frameSize}</span>
                    <span>
                      {includePoster
                        ? `Poster Size: ${activeSizeEntry.posterSize} (${activeSizeEntry.paperSpec})`
                        : 'Frame Only (No Poster)'}
                    </span>
                  </div>

                  {/* Proportional Frame Container */}
                  <div className="relative py-2 flex flex-col items-center">
                    <div
                      className="transition-all duration-300 relative"
                      style={{
                        width:
                          selectedSizeId === '6x8'
                            ? '195px'
                            : selectedSizeId === '7x9'
                              ? '216px'
                              : selectedSizeId === '9x11'
                                ? '240px'
                                : selectedSizeId === '13x19'
                                  ? '278px'
                                  : '258px',
                        aspectRatio: activeSizeEntry.aspectRatio,
                        backgroundColor: activeFinish.moulding,
                        padding: borderWidth === '0.75' ? '18px' : '11px',
                        border: `1px solid ${activeFinish.inner}`,
                        boxShadow: '0 22px 44px -14px rgba(23,23,23,0.28)',
                      }}
                    >
                      <div className="w-full h-full overflow-hidden relative bg-[#F5F3EF] flex items-center justify-center">
                        {includePoster ? (
                          <img
                            src={SAMPLE_FRAME_POSTER}
                            alt={`${activeSizeEntry.frameSize} Frame with ${activeSizeEntry.posterSize} Poster`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-[#ECE7DF] flex flex-col items-center justify-center text-center p-4 border border-dashed border-[#C8BFA8]">
                            <span className="text-[10px] uppercase tracking-[0.2em] text-[#777777] font-medium">
                              Frame Only
                            </span>
                            <span className="text-xs font-semibold text-[#171717] mt-1">
                              {activeSizeEntry.frameSize}
                            </span>
                            <span className="text-[10px] text-[#777777] mt-1">
                              {sheetLabel} + MDF Back
                            </span>
                          </div>
                        )}
                        <div
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            opacity: sheetType === 'acrylic' ? 0.14 : 0.28,
                            background:
                              'linear-gradient(125deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 45%)',
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#777777]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#171717]">
                        <Ruler size={12} className="text-[#B69A78]" />
                        {borderWidth}&quot; Border
                      </span>
                      <span>•</span>
                      <span>{sheetLabel}</span>
                      <span>•</span>
                      <span>{includePoster ? 'With Poster' : 'Without Poster'}</span>
                      <span>•</span>
                      <span>{activeFinish.name}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Clean 5-Step Frame Size, Poster, Front Sheet, Border & Colour Selector */}
              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
                    Standard Size Configurator
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] leading-[1.1] text-[#171717]">
                    Configure Your Frame.
                  </h2>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#555555]">
                    <span>
                      <strong className="text-[#171717]">Frame Dimensions:</strong>{' '}
                      {activeSizeEntry.frameSize}
                    </span>
                    <span>
                      <strong className="text-[#171717]">Poster Dimensions:</strong>{' '}
                      {activeSizeEntry.posterSize} ({activeSizeEntry.paperSpec})
                    </span>
                  </div>
                </div>

                {/* 1. Frame Size */}
                <div className="space-y-2">
                  <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777] block">
                    1. Select Frame Size
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {sizeRates.map((entry) => {
                      const active = entry.id === selectedSizeId;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => setSelectedSizeId(entry.id)}
                          className={`p-2.5 text-left rounded-[2px] border transition-colors ${
                            active
                              ? 'bg-[#171717] text-white border-[#171717]'
                              : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                          }`}
                        >
                          <p className="text-xs font-semibold">{entry.shortLabel}</p>
                          <p
                            className={`text-[10px] mt-0.5 truncate ${
                              active ? 'text-[#D4D4D4]' : 'text-[#777777]'
                            }`}
                          >
                            Poster {entry.posterSize.replace(' inch', '"')}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Select Poster */}
                <div className="space-y-2">
                  <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777] block">
                    2. Select Poster
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      {
                        val: true,
                        label: 'With 300 GSM Poster',
                        sub: `${activeSizeEntry.posterSize} print inside`,
                      },
                      {
                        val: false,
                        label: 'Frame Only',
                        sub: 'Without poster inside',
                      },
                    ].map((opt) => {
                      const active = includePoster === opt.val;
                      return (
                        <button
                          key={String(opt.val)}
                          type="button"
                          onClick={() => setIncludePoster(opt.val)}
                          className={`p-3 text-left rounded-[2px] border transition-colors ${
                            active
                              ? 'bg-[#171717] text-white border-[#171717]'
                              : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                          }`}
                        >
                          <p className="text-xs font-semibold">{opt.label}</p>
                          <p
                            className={`text-[10px] mt-0.5 ${
                              active ? 'text-[#D4D4D4]' : 'text-[#777777]'
                            }`}
                          >
                            {opt.sub}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Select Front Sheet & 4. Select Border Width */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777] block">
                      3. Front Sheet
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'acrylic' as SheetTypeId, label: 'Acrylic' },
                          { id: 'glass' as SheetTypeId, label: 'Glass' },
                        ]
                      ).map((opt) => {
                        const active = sheetType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSheetType(opt.id)}
                            className={`py-2.5 px-3 text-left rounded-[2px] border transition-colors ${
                              active
                                ? 'bg-[#171717] text-white border-[#171717]'
                                : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                            }`}
                          >
                            <p className="text-xs font-semibold">{opt.label}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777] block">
                      4. Border Width
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['0.5', '0.75'] as BorderWidthId[]).map((bw) => {
                        const active = borderWidth === bw;
                        return (
                          <button
                            key={bw}
                            type="button"
                            onClick={() => setBorderWidth(bw)}
                            className={`py-2.5 px-3 text-left rounded-[2px] border transition-colors ${
                              active
                                ? 'bg-[#171717] text-white border-[#171717]'
                                : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                            }`}
                          >
                            <p className="text-xs font-semibold">{bw} inch</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 5. Select Frame Colour */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                      5. Frame Colour
                    </label>
                    <span className="text-[#171717] font-medium">{activeFinish.name}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {FRAME_FINISHES.map((fin, idx) => (
                      <button
                        key={fin.name}
                        type="button"
                        onClick={() => setFinishIdx(idx)}
                        title={fin.name}
                        aria-label={fin.name}
                        className={`w-7 h-7 rounded-full border transition-all ${
                          finishIdx === idx
                            ? 'ring-2 ring-[#171717] ring-offset-2 border-[#171717]'
                            : 'border-[#D5CFC6] hover:border-[#171717]'
                        }`}
                        style={{ backgroundColor: fin.swatch }}
                      />
                    ))}
                  </div>
                </div>

                {/* Price & Add CTA */}
                <div className="pt-4 border-t border-[#E9E5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#777777] block">
                      Final Price ({activeSizeEntry.shortLabel} • {borderWidth}&quot; • {sheetLabel} •{' '}
                      {includePoster ? 'With Poster' : 'Frame Only'})
                    </span>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl font-semibold text-[#171717] tabular-nums">
                        ₹{activeOnlinePrice}
                      </span>
                      <span className="text-sm text-[#777777] line-through tabular-nums">
                        ₹{activeSizeEntry.comparePrice}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddOnlineFrame}
                    className="px-7 py-3.5 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors inline-flex items-center justify-center gap-2 shrink-0"
                  >
                    {addedOnline ? (
                      <>
                        <Check size={14} />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <span>Add Frame • ₹{activeOnlinePrice}</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================================
          ADMIN-ONLY OFFLINE & ONLINE MASTER RATE VAULT (Distinct Dark Executive UI)
          ======================================================================== */}
      {!publicOnly && (
        <section
          id="admin-offline-rates"
          className="py-12 lg:py-16 bg-[#0B0B0C] text-[#F5F3EF] border-b border-[#24211D]"
        >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          {!isUnlocked ? (
            /* LOCKED VAULT CARD — Zero confidential numbers rendered until password match */
            <div className="max-w-3xl mx-auto border border-[#2C2822] bg-[#141416] rounded-[4px] p-6 sm:p-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-md">
                  <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#B69A78]">
                    <Lock size={12} />
                    <span>Restricted • Admin Only</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                    Offline &amp; Trade Rate Vault
                  </h3>
                  <p className="text-xs sm:text-sm text-[#9A958E] font-light leading-relaxed">
                    Private shop-counter, acrylic &amp; glass pricing controls across all frame sizes (including 13×19&quot;). Enter admin password to unlock and edit rates.
                  </p>
                </div>

                <form onSubmit={handleUnlockSubmit} className="w-full md:w-80 space-y-2.5 shrink-0">
                  {requiredOwnerEmail && (
                    <input
                      type="email"
                      required
                      value={ownerEmailInput}
                      onChange={(e) => {
                        setOwnerEmailInput(e.target.value);
                        if (authError) setAuthError('');
                      }}
                      placeholder="Owner email address"
                      autoComplete="off"
                      className="w-full bg-[#0B0B0C] border border-[#322D27] focus:border-[#B69A78] rounded-[2px] px-3.5 py-2.5 text-sm text-white placeholder:text-[#66625C] focus:outline-none"
                    />
                  )}
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={passwordInput}
                      onChange={(e) => {
                        setPasswordInput(e.target.value);
                        if (authError) setAuthError('');
                      }}
                      placeholder="Enter admin password"
                      autoComplete="off"
                      className="w-full bg-[#0B0B0C] border border-[#322D27] focus:border-[#B69A78] rounded-[2px] pl-3.5 pr-10 py-3 text-sm text-white placeholder:text-[#66625C] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C867E] hover:text-white"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  {authError && (
                    <p className="text-[11px] text-rose-400 font-medium">{authError}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#B69A78] hover:bg-[#C6AC8C] text-[#111111] text-xs font-semibold uppercase tracking-[0.2em] rounded-[2px] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Unlock size={14} />
                    <span>Unlock Offline Rates</span>
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* UNLOCKED EXECUTIVE MASTER PRICING & OFFLINE LEDGER */
            <div className="space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#272420]">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-emerald-400">
                    <ShieldCheck size={13} />
                    <span>Admin Session Unlocked • Master Offline &amp; Online Controller</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
                    Offline &amp; Online Frame Rate Matrix
                  </h2>
                  <p className="text-xs sm:text-sm text-[#9A958E]">
                    Edit Online Glass, Online Acrylic, Poster Deduction, Offline Glass, and Offline Acrylic prices below. Live storefront syncs instantly.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to={PRIVATE_STUDIO_PATH}
                    onClick={() => touchAdminSession()}
                    className="px-4 py-2 bg-[#B69A78] hover:bg-[#C6AC8C] text-[#111111] text-xs font-semibold uppercase tracking-[0.14em] rounded-[2px] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Open Pricing &amp; Combo Studio</span>
                    <ArrowUpRight size={13} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowPassChange(!showPassChange)}
                    className="px-3.5 py-2 border border-[#322D27] hover:border-[#B69A78] text-xs text-[#D6D0C6] rounded-[2px] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <KeyRound size={13} />
                    <span>Change Password</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="px-3.5 py-2 border border-[#322D27] hover:border-[#B69A78] text-xs text-[#D6D0C6] rounded-[2px] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw size={13} />
                    <span>Reset Defaults</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLockVault}
                    className="px-4 py-2 bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-[2px] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Lock size={13} />
                    <span>Lock Vault</span>
                  </button>
                </div>
              </div>

              {showPassChange && (
                <form
                  onSubmit={handleSaveNewPassword}
                  className="bg-[#151517] border border-[#2C2822] p-4 rounded-[2px] flex flex-col sm:flex-row sm:items-center gap-3 max-w-xl"
                >
                  <input
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new admin password (min 4 chars)"
                    className="flex-1 bg-[#0B0B0C] border border-[#322D27] px-3 py-2 text-xs text-white rounded-[2px] focus:outline-none focus:border-[#B69A78]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#B69A78] text-[#111111] text-xs font-semibold uppercase tracking-wider rounded-[2px]"
                  >
                    Save Password
                  </button>
                  {passSavedMsg && (
                    <span className="text-xs text-emerald-400 font-medium">{passSavedMsg}</span>
                  )}
                </form>
              )}

              {/* Split Layout: Editable Master Table + Counter Quote Calculator */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-8 space-y-6">
                  {/* Table 1: All 5 Frame Sizes × 0.5" / 0.75" Borders × Glass / Acrylic */}
                  <div className="bg-[#141416] border border-[#272420] rounded-[4px] overflow-x-auto">
                    <div className="px-4 py-3 border-b border-[#272420] flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B69A78]">
                        Standard &amp; Large Frame Sizes (With Poster Rates — Subtract Poster Diff for Frame Only)
                      </span>
                    </div>
                    <table className="w-full text-left border-collapse min-w-[820px]">
                      <thead>
                        <tr className="border-b border-[#272420] text-[10px] uppercase tracking-[0.14em] text-[#9A958E]">
                          <th className="py-3 px-4 font-semibold">Frame &amp; Poster</th>
                          <th className="py-3 px-2 font-semibold text-center">Border</th>
                          <th className="py-3 px-2 font-semibold text-center">Poster ₹</th>
                          <th className="py-3 px-2 font-semibold text-right">Online Glass</th>
                          <th className="py-3 px-2 font-semibold text-right">Online Acrylic</th>
                          <th className="py-3 px-2 font-semibold text-right text-[#B69A78]">
                            Offline Glass
                          </th>
                          <th className="py-3 px-2 font-semibold text-right text-emerald-400">
                            Offline Acrylic
                          </th>
                          <th className="py-3 px-3 font-semibold text-right">Bulk Acrylic</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#22201D] text-xs">
                        {sizeRates.flatMap((entry) =>
                          (['0.5', '0.75'] as BorderWidthId[]).map((bw, bwIdx) => {
                            const bSpec = entry.borders[bw];
                            const renderInput = (field: keyof BorderSheetRateSpec, accent = '') => (
                              <input
                                type="number"
                                min={0}
                                value={bSpec[field]}
                                onChange={(e) =>
                                  updateSizeRate(
                                    entry.id,
                                    bw,
                                    field,
                                    Number(e.target.value) || 0
                                  )
                                }
                                className={`w-[68px] bg-[#0B0B0C] border border-[#322D27] focus:border-[#B69A78] rounded-[2px] px-2 py-1 text-right font-semibold tabular-nums focus:outline-none ${accent}`}
                              />
                            );

                            return (
                              <tr
                                key={`${entry.id}-${bw}`}
                                className="hover:bg-[#1A1A1D] transition-colors"
                              >
                                <td className="py-2.5 px-4">
                                  <p className="font-medium text-white">{entry.frameSize}</p>
                                  <p className="text-[11px] text-[#8A857E]">
                                    Poster: {entry.posterSize} • {entry.paperSpec}
                                  </p>
                                </td>
                                <td className="py-2.5 px-2 text-center">
                                  <span className="px-2 py-0.5 bg-[#0B0B0C] border border-[#322D27] rounded-[2px] text-[11px] font-medium text-[#D6D0C6]">
                                    {bw}&quot;
                                  </span>
                                </td>
                                <td className="py-2.5 px-2 text-center">
                                  {bwIdx === 0 ? (
                                    <input
                                      type="number"
                                      min={0}
                                      value={entry.posterAddon}
                                      onChange={(e) =>
                                        updatePosterAddon(entry.id, Number(e.target.value) || 0)
                                      }
                                      title="Discount when ordered without poster"
                                      className="w-[54px] bg-[#0B0B0C] border border-[#322D27] focus:border-[#B69A78] rounded-[2px] px-1.5 py-1 text-center text-[#D6D0C6] tabular-nums focus:outline-none"
                                    />
                                  ) : (
                                    <span className="text-[#66625C] text-[11px]">
                                      ₹{entry.posterAddon}
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 px-2 text-right">
                                  {renderInput('onlineGlass', 'text-[#D6D0C6]')}
                                </td>
                                <td className="py-2.5 px-2 text-right">
                                  {renderInput('onlineAcrylic', 'text-sky-300')}
                                </td>
                                <td className="py-2.5 px-2 text-right">
                                  {renderInput('offlineGlass', 'text-[#B69A78]')}
                                </td>
                                <td className="py-2.5 px-2 text-right">
                                  {renderInput('offlineAcrylic', 'text-emerald-400')}
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  {renderInput('bulkOfflineAcrylic', 'text-emerald-300')}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Table 2: Extra Large Sizes, Posters & 3-Layer Sets */}
                  <div className="bg-[#141416] border border-[#272420] rounded-[4px] overflow-x-auto">
                    <div className="px-4 py-3 border-b border-[#272420]">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B69A78]">
                        Posters, Large Frames &amp; 3-Layer Triptych Sets
                      </span>
                    </div>
                    <table className="w-full text-left border-collapse min-w-[640px]">
                      <thead>
                        <tr className="border-b border-[#272420] text-[10px] uppercase tracking-[0.14em] text-[#9A958E]">
                          <th className="py-3 px-4 font-semibold">Item</th>
                          <th className="py-3 px-2 font-semibold text-right">Online Glass</th>
                          <th className="py-3 px-2 font-semibold text-right">Online Acrylic</th>
                          <th className="py-3 px-2 font-semibold text-right text-[#B69A78]">
                            Offline Glass
                          </th>
                          <th className="py-3 px-3 font-semibold text-right text-emerald-400">
                            Offline Acrylic
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#22201D] text-xs">
                        {extraRates.map((row) => (
                          <tr key={row.id} className="hover:bg-[#1A1A1D] transition-colors">
                            <td className="py-2.5 px-4">
                              <p className="font-medium text-white">{row.name}</p>
                              <p className="text-[11px] text-[#8A857E]">{row.spec}</p>
                            </td>
                            {(
                              [
                                ['onlineGlass', 'text-[#D6D0C6]'],
                                ['onlineAcrylic', 'text-sky-300'],
                                ['offlineGlass', 'text-[#B69A78]'],
                                ['offlineAcrylic', 'text-emerald-400'],
                              ] as const
                            ).map(([field, cls]) => (
                              <td key={field} className="py-2.5 px-2 text-right">
                                <input
                                  type="number"
                                  min={0}
                                  value={row[field]}
                                  onChange={(e) =>
                                    updateExtraRate(row.id, field, Number(e.target.value) || 0)
                                  }
                                  className={`w-[72px] bg-[#0B0B0C] border border-[#322D27] focus:border-[#B69A78] rounded-[2px] px-2 py-1 text-right font-semibold tabular-nums focus:outline-none ${cls}`}
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Offline Counter Quote Calculator */}
                <div className="xl:col-span-4 bg-[#141416] border border-[#B69A78]/35 rounded-[4px] p-5 space-y-5">
                  <div className="flex items-center justify-between border-b border-[#272420] pb-3">
                    <div className="flex items-center gap-2">
                      <Layers size={15} className="text-[#B69A78]" />
                      <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
                        Offline Counter Calc
                      </h3>
                    </div>
                    <span className="text-[10px] text-[#B69A78] uppercase tracking-wider">
                      Admin Only
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.16em] text-[#9A958E] block mb-1.5">
                        Frame Size
                      </label>
                      <select
                        value={quoteSizeId}
                        onChange={(e) => setQuoteSizeId(e.target.value as FrameSizeId)}
                        className="w-full bg-[#0B0B0C] border border-[#322D27] px-3 py-2.5 text-xs text-white rounded-[2px] focus:outline-none focus:border-[#B69A78]"
                      >
                        {sizeRates.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.frameSize} (Poster {r.posterSize})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-[10px] uppercase tracking-[0.16em] text-[#9A958E] block mb-1.5">
                          Border Width
                        </label>
                        <div className="grid grid-cols-2 border border-[#322D27] rounded-[2px] overflow-hidden text-xs">
                          {(['0.5', '0.75'] as BorderWidthId[]).map((bw) => (
                            <button
                              key={bw}
                              type="button"
                              onClick={() => setQuoteBorder(bw)}
                              className={`py-2 font-semibold ${
                                quoteBorder === bw
                                  ? 'bg-[#B69A78] text-[#111111]'
                                  : 'bg-[#0B0B0C] text-[#9A958E]'
                              }`}
                            >
                              {bw}&quot;
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] uppercase tracking-[0.16em] text-[#9A958E] block mb-1.5">
                          Front Sheet
                        </label>
                        <div className="grid grid-cols-2 border border-[#322D27] rounded-[2px] overflow-hidden text-xs">
                          {(['acrylic', 'glass'] as SheetTypeId[]).map((sh) => (
                            <button
                              key={sh}
                              type="button"
                              onClick={() => setQuoteSheet(sh)}
                              className={`py-2 font-semibold capitalize ${
                                quoteSheet === sh
                                  ? 'bg-[#B69A78] text-[#111111]'
                                  : 'bg-[#0B0B0C] text-[#9A958E]'
                              }`}
                            >
                              {sh}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-[0.16em] text-[#9A958E] block mb-1.5">
                        Poster Mode
                      </label>
                      <div className="grid grid-cols-2 border border-[#322D27] rounded-[2px] overflow-hidden text-xs">
                        <button
                          type="button"
                          onClick={() => setQuoteWithPoster(true)}
                          className={`py-2 font-semibold ${
                            quoteWithPoster
                              ? 'bg-[#B69A78] text-[#111111]'
                              : 'bg-[#0B0B0C] text-[#9A958E]'
                          }`}
                        >
                          With Poster
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuoteWithPoster(false)}
                          className={`py-2 font-semibold ${
                            !quoteWithPoster
                              ? 'bg-[#B69A78] text-[#111111]'
                              : 'bg-[#0B0B0C] text-[#9A958E]'
                          }`}
                        >
                          Frame Only
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-[0.16em] text-[#9A958E] block mb-1.5">
                        Quantity
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          value={quoteQty}
                          onChange={(e) => setQuoteQty(Math.max(1, Number(e.target.value) || 1))}
                          className="w-24 bg-[#0B0B0C] border border-[#322D27] px-3 py-2 text-sm font-semibold text-white rounded-[2px] tabular-nums focus:outline-none focus:border-[#B69A78]"
                        />
                        <div className="flex gap-1.5 flex-wrap">
                          {[1, 5, 10, 25].map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => setQuoteQty(q)}
                              className={`px-2.5 py-1.5 text-[11px] rounded-[2px] border transition-colors ${
                                quoteQty === q
                                  ? 'bg-[#B69A78] text-[#111111] border-[#B69A78] font-semibold'
                                  : 'bg-[#0B0B0C] text-[#9A958E] border-[#322D27] hover:text-white'
                              }`}
                            >
                              {q}x
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#0B0B0C] border border-[#272420] p-4 rounded-[2px] space-y-2 text-xs">
                    <div className="flex justify-between text-[#9A958E]">
                      <span>Online Reference Total</span>
                      <span className="line-through tabular-nums">
                        ₹{(quoteOnlineUnit * quoteQty).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#D6D0C6]">
                      <span>
                        Unit ({isBulkApplied ? '10+ Bulk Offline' : 'Offline Counter'})
                      </span>
                      <span className="font-semibold text-[#B69A78] tabular-nums">
                        ₹{quoteOfflineUnit} / pc
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#22201D] flex justify-between items-baseline">
                      <span className="uppercase tracking-[0.14em] text-[10px] text-[#9A958E]">
                        Offline Total
                      </span>
                      <span className="text-2xl font-semibold text-white tabular-nums">
                        ₹{quoteTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyQuote}
                    className="w-full py-3 bg-[#B69A78] hover:bg-[#C6AC8C] text-[#111111] text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {copiedQuote ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedQuote ? 'Quote Copied' : 'Copy Offline Quote'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
      )}
    </>
  );
};

export default SignatureFrameAndAdminSection;
