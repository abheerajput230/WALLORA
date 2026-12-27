import React, { useEffect, useState } from 'react';
import {
  Save,
  RotateCcw,
  Check,
  AlertTriangle,
  ShieldCheck,
  Plus,
} from 'lucide-react';
import type {
  FramePricingProduct,
  FrontSheetOption,
  GlobalPricingSettings,
  StudioFrameSize,
} from '@/types/pricingStudio';
import { calculateProductMetrics } from '@/utils/pricingEngine';

interface ProductCalculatorTabProps {
  settings: GlobalPricingSettings;
  editingProduct: FramePricingProduct | null;
  onSaveProduct: (product: FramePricingProduct) => void;
  onClearEditing: () => void;
}

const FRAME_SIZES: StudioFrameSize[] = [
  '6×8',
  '7×9',
  '8×12',
  '9×11',
  '9×13',
  'A5',
  'A4',
  'A3',
  '12×18',
  '13×19',
  'Custom',
];

function createEmptyDraft(settings: GlobalPricingSettings): FramePricingProduct {
  const now = new Date().toISOString();
  return {
    id: `wlr-${Date.now()}`,
    name: '',
    sku: `WLR-${Math.floor(1000 + Math.random() * 9000)}`,
    frameSize: '9×13',
    dimensions: '9×13" Outer • 8×12" Poster',
    material: 'Matte Black Engineered Wood',
    borderWidth: '0.5"',
    activeSheet: 'acrylic',
    rawFrameCost: 68,
    rawIncludesMdf: false,
    mdfCost: 18,
    acrylicCost: 26,
    glassCost: 38,
    posterCost: 12,
    otherExpenses: 6,
    overrideGlobals: false,
    onlinePackingCost: settings.onlinePackingCost,
    offlinePackingCost: settings.offlinePackingCost,
    onlineShippingCost: settings.shippingCost,
    offlineDeliveryCost: settings.homeDeliveryCost,
    platformCommissionPct: settings.platformCommissionPct,
    paymentFeePct: settings.paymentFeePct,
    rtoReservePct: settings.rtoReservePct,
    desiredOnlineMarginPct: settings.defaultOnlineMarginPct,
    desiredOfflineMarginPct: settings.defaultOfflineMarginPct,
    createdAt: now,
    updatedAt: now,
  };
}

export const ProductCalculatorTab: React.FC<ProductCalculatorTabProps> = ({
  settings,
  editingProduct,
  onSaveProduct,
  onClearEditing,
}) => {
  const [draft, setDraft] = useState<FramePricingProduct>(() =>
    editingProduct ? { ...editingProduct } : createEmptyDraft(settings)
  );
  const [savedToast, setSavedToast] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (editingProduct) {
      setDraft({ ...editingProduct });
      setValidationError('');
    }
  }, [editingProduct]);

  const metrics = calculateProductMetrics(draft, settings);
  const { activeOnline, activeOffline, acrylicComparison, glassComparison } = metrics;

  const setField = <K extends keyof FramePricingProduct>(
    key: K,
    value: FramePricingProduct[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const setNum = (key: keyof FramePricingProduct, raw: string) => {
    const val = Math.max(0, Number(raw) || 0);
    setField(key, val as never);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setValidationError('Please enter a Product Name before saving.');
      return;
    }
    if (!draft.sku.trim()) {
      setValidationError('Please enter an SKU code before saving.');
      return;
    }
    setValidationError('');
    onSaveProduct({
      ...draft,
      name: draft.name.trim(),
      sku: draft.sku.trim().toUpperCase(),
      updatedAt: new Date().toISOString(),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  const handleNewBlank = () => {
    onClearEditing();
    setDraft(createEmptyDraft(settings));
    setValidationError('');
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#777777]">
            {editingProduct ? `Editing Saved SKU: ${editingProduct.sku}` : 'New Pricing Calculation'}
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
            Individual Frame Cost, Sheet &amp; Profit Calculator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {editingProduct && (
            <button
              type="button"
              onClick={handleNewBlank}
              className="px-3.5 py-2 bg-white border border-[#E5E5E0] hover:border-[#171717] text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Start Fresh SKU</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setDraft(createEmptyDraft(settings))}
            className="px-3.5 py-2 bg-white border border-[#E5E5E0] hover:border-[#171717] text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
          >
            <RotateCcw size={13} />
            <span>Reset Form</span>
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] inline-flex items-center gap-2 transition-colors"
          >
            {savedToast ? <Check size={14} className="text-emerald-400" /> : <Save size={14} />}
            <span>
              {savedToast
                ? 'Saved to Price Master'
                : editingProduct
                  ? 'Update Configuration'
                  : 'Save to Price Master'}
            </span>
          </button>
        </div>
      </div>

      {validationError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-[4px]">
          {validationError}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7 Cols): Cost & Detail Inputs */}
        <div className="xl:col-span-7 space-y-6">
          {/* 1. Product Details */}
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] border-b border-[#EFECE6] pb-2.5">
              1. Product Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="e.g. Signature Frame 9×13 Matte Black"
                  className="w-full px-3 py-2 border border-[#E5E5E0] focus:border-[#171717] rounded-[4px] text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  SKU Code *
                </label>
                <input
                  type="text"
                  value={draft.sku}
                  onChange={(e) => setField('sku', e.target.value)}
                  placeholder="e.g. WLR-9X13-BLK"
                  className="w-full px-3 py-2 border border-[#E5E5E0] focus:border-[#171717] rounded-[4px] text-sm uppercase focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Frame Size
                </label>
                <select
                  value={draft.frameSize}
                  onChange={(e) => setField('frameSize', e.target.value as StudioFrameSize)}
                  className="w-full px-3 py-2 border border-[#E5E5E0] focus:border-[#171717] rounded-[4px] text-sm bg-white focus:outline-none"
                >
                  {FRAME_SIZES.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Frame Dimensions
                </label>
                <input
                  type="text"
                  value={draft.dimensions}
                  onChange={(e) => setField('dimensions', e.target.value)}
                  placeholder="e.g. 9×13 in Outer • 8×12 in Poster"
                  className="w-full px-3 py-2 border border-[#E5E5E0] focus:border-[#171717] rounded-[4px] text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Frame Material
                </label>
                <input
                  type="text"
                  value={draft.material}
                  onChange={(e) => setField('material', e.target.value)}
                  placeholder="e.g. Solid Teak / Engineered Wood"
                  className="w-full px-3 py-2 border border-[#E5E5E0] focus:border-[#171717] rounded-[4px] text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Primary Sheet Type (Saved SKU Default)
                </label>
                <div className="grid grid-cols-2 border border-[#E5E5E0] rounded-[4px] overflow-hidden text-xs">
                  {(['acrylic', 'glass'] as FrontSheetOption[]).map((sh) => (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => setField('activeSheet', sh)}
                      className={`py-2.5 font-semibold capitalize ${
                        draft.activeSheet === sh
                          ? 'bg-[#171717] text-white'
                          : 'bg-white text-[#555555] hover:bg-[#F5F3EF]'
                      }`}
                    >
                      {sh === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Manufacturing & Raw Cost Breakdown (with MDF anti-double-count toggle) */}
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFECE6] pb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]">
                2. Manufacturing &amp; Material Cost Breakdown (₹)
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#171717] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={draft.rawIncludesMdf}
                  onChange={(e) => setField('rawIncludesMdf', e.target.checked)}
                  className="rounded border-[#C8C3BA] text-[#171717]"
                />
                <span>Raw frame cost already includes MDF</span>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Raw Frame Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.rawFrameCost}
                  onChange={(e) => setNum('rawFrameCost', e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-medium tabular-nums"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  MDF Backboard (₹) {draft.rawIncludesMdf && '(Excluded — Included in Raw)'}
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={draft.rawIncludesMdf}
                  value={draft.rawIncludesMdf ? 0 : draft.mdfCost}
                  onChange={(e) => setNum('mdfCost', e.target.value)}
                  className={`w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-medium tabular-nums ${
                    draft.rawIncludesMdf ? 'bg-[#F5F3EF] text-[#9A958E] cursor-not-allowed' : ''
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Acrylic Sheet Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.acrylicCost}
                  onChange={(e) => setNum('acrylicCost', e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-medium tabular-nums"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Glass Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.glassCost}
                  onChange={(e) => setNum('glassCost', e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-medium tabular-nums"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Poster Printing Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.posterCost}
                  onChange={(e) => setNum('posterCost', e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-medium tabular-nums"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Other Expenses (Hooks/Tape ₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft.otherExpenses}
                  onChange={(e) => setNum('otherExpenses', e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-medium tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* 3. Packaging, Shipping & Desired Margin Controls */}
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFECE6] pb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]">
                3. Fulfillment, Fees &amp; Target Margin
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#171717] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.overrideGlobals}
                  onChange={(e) => setField('overrideGlobals', e.target.checked)}
                  className="rounded border-[#C8C3BA]"
                />
                <span>Override Global Settings for this SKU</span>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Online Packing Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={!draft.overrideGlobals}
                  value={draft.overrideGlobals ? draft.onlinePackingCost : settings.onlinePackingCost}
                  onChange={(e) => setNum('onlinePackingCost', e.target.value)}
                  className={`w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums ${
                    !draft.overrideGlobals ? 'bg-[#F5F3EF] text-[#777777]' : ''
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Offline Packing Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={!draft.overrideGlobals}
                  value={
                    draft.overrideGlobals ? draft.offlinePackingCost : settings.offlinePackingCost
                  }
                  onChange={(e) => setNum('offlinePackingCost', e.target.value)}
                  className={`w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums ${
                    !draft.overrideGlobals ? 'bg-[#F5F3EF] text-[#777777]' : ''
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Online Shipping Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={!draft.overrideGlobals}
                  value={draft.overrideGlobals ? draft.onlineShippingCost : settings.shippingCost}
                  onChange={(e) => setNum('onlineShippingCost', e.target.value)}
                  className={`w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums ${
                    !draft.overrideGlobals ? 'bg-[#F5F3EF] text-[#777777]' : ''
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Home Delivery Offline (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={!draft.overrideGlobals}
                  value={
                    draft.overrideGlobals ? draft.offlineDeliveryCost : settings.homeDeliveryCost
                  }
                  onChange={(e) => setNum('offlineDeliveryCost', e.target.value)}
                  className={`w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums ${
                    !draft.overrideGlobals ? 'bg-[#F5F3EF] text-[#777777]' : ''
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Desired Online Margin (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={85}
                  disabled={!draft.overrideGlobals}
                  value={
                    draft.overrideGlobals
                      ? draft.desiredOnlineMarginPct
                      : settings.defaultOnlineMarginPct
                  }
                  onChange={(e) => setNum('desiredOnlineMarginPct', e.target.value)}
                  className={`w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-semibold tabular-nums ${
                    !draft.overrideGlobals ? 'bg-[#F5F3EF] text-[#777777]' : ''
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Desired Offline Margin (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={85}
                  disabled={!draft.overrideGlobals}
                  value={
                    draft.overrideGlobals
                      ? draft.desiredOfflineMarginPct
                      : settings.defaultOfflineMarginPct
                  }
                  onChange={(e) => setNum('desiredOfflineMarginPct', e.target.value)}
                  className={`w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-semibold tabular-nums ${
                    !draft.overrideGlobals ? 'bg-[#F5F3EF] text-[#777777]' : ''
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5 Cols): Live Online vs Offline Breakdown + Acrylic vs Glass Comparison */}
        <div className="xl:col-span-5 space-y-6">
          {/* Online vs Offline Final Calculation Summary */}
          <div className="bg-white border border-[#171717] rounded-[6px] p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#777777]">
                  Live Margin Formula: Cost / (1 - Margin%)
                </span>
                <h3 className="text-base font-semibold text-[#171717]">
                  {draft.activeSheet === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'} — Channel Economics
                </h3>
              </div>
              {activeOnline.isBelowMinMargin ? (
                <span className="px-2.5 py-1 bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-semibold rounded-[4px] inline-flex items-center gap-1">
                  <AlertTriangle size={12} /> Low Margin
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-semibold rounded-[4px] inline-flex items-center gap-1">
                  <ShieldCheck size={12} /> Healthy
                </span>
              )}
            </div>

            {/* Online vs Offline Big Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E5E0] rounded-[4px]">
                <span className="text-[10px] uppercase tracking-wider text-[#777777] block">
                  Online Selling Price
                </span>
                <span className="text-2xl font-bold text-[#171717] tabular-nums">
                  ₹{activeOnline.finalSellingPrice}
                </span>
                <p className="text-[11px] text-[#777777] mt-0.5 tabular-nums">
                  Raw: ₹{activeOnline.rawCalculatedPrice}
                </p>
                <p className="text-xs font-semibold text-emerald-700 mt-1.5 tabular-nums">
                  Net Profit: ₹{activeOnline.profitRupees} ({activeOnline.profitMarginPct}%)
                </p>
              </div>

              <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E5E0] rounded-[4px]">
                <span className="text-[10px] uppercase tracking-wider text-[#777777] block">
                  Offline Selling Price
                </span>
                <span className="text-2xl font-bold text-[#171717] tabular-nums">
                  ₹{activeOffline.finalSellingPrice}
                </span>
                <p className="text-[11px] text-[#777777] mt-0.5 tabular-nums">
                  Diff vs Online: ₹{metrics.onlineVsOfflineDiff}
                </p>
                <p className="text-xs font-semibold text-emerald-700 mt-1.5 tabular-nums">
                  Net Profit: ₹{activeOffline.profitRupees} ({activeOffline.profitMarginPct}%)
                </p>
              </div>
            </div>

            {/* Exact 3-Part Business Ledger */}
            <div className="border border-[#E5E5E0] rounded-[4px] overflow-hidden text-xs">
              <div className="px-3.5 py-2 bg-[#F5F3EF] font-semibold text-[#171717] border-b border-[#E5E5E0] flex justify-between">
                <span>Online Cost &amp; Margin Breakdown</span>
                <span>Amount (₹)</span>
              </div>
              <div className="divide-y divide-[#EFECE6]">
                <div className="px-3.5 py-2 flex justify-between">
                  <span className="text-[#555555]">1. Manufacturing Product Cost</span>
                  <span className="font-medium tabular-nums">₹{activeOnline.productCost}</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between">
                  <span className="text-[#555555]">
                    Packaging ({draft.activeSheet === 'glass' ? '+Glass Surcharge' : '+Acrylic Pack'})
                  </span>
                  <span className="tabular-nums">₹{activeOnline.packagingCost}</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between">
                  <span className="text-[#555555]">Online Shipping Cost</span>
                  <span className="tabular-nums">₹{activeOnline.shippingCost}</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between">
                  <span className="text-[#555555]">Platform + Payment + RTO Reserve</span>
                  <span className="tabular-nums">
                    ₹
                    {(
                      activeOnline.platformFee +
                      activeOnline.paymentFee +
                      activeOnline.rtoReserve
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="px-3.5 py-2 flex justify-between bg-[#FAF9F6] font-semibold">
                  <span>Total Online Cost</span>
                  <span className="tabular-nums">₹{activeOnline.totalCost}</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between font-semibold">
                  <span>2. Online Selling Price</span>
                  <span className="tabular-nums">₹{activeOnline.finalSellingPrice}</span>
                </div>
                <div className="px-3.5 py-2.5 flex justify-between bg-emerald-50 text-emerald-900 font-bold">
                  <span>3. Net Profit ({activeOnline.profitMarginPct}%)</span>
                  <span className="tabular-nums">₹{activeOnline.profitRupees}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Side-by-Side Comparison: Acrylic Sheet vs Clear Glass */}
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5E5E0]">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171717]">
                Option A (Acrylic) vs Option B (Glass)
              </h3>
              <p className="text-[11px] text-[#777777]">
                Glass includes +₹{settings.glassPackingSurcharge} extra protective packaging automatically
              </p>
            </div>
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E5E5E0] text-[10px] uppercase text-[#777777]">
                  <th className="py-2.5 px-3 font-semibold">Metric</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Acrylic</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Glass</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                <tr>
                  <td className="py-2 px-3 text-[#555555]">Material Product Cost</td>
                  <td className="py-2 px-3 text-right tabular-nums">
                    ₹{acrylicComparison.materialCost}
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums">
                    ₹{glassComparison.materialCost}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 text-[#555555]">Online Packaging Cost</td>
                  <td className="py-2 px-3 text-right tabular-nums">
                    ₹{acrylicComparison.onlinePackagingCost}
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums">
                    ₹{glassComparison.onlinePackagingCost}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 text-[#555555]">Total Online Cost</td>
                  <td className="py-2 px-3 text-right tabular-nums">
                    ₹{acrylicComparison.onlineMetrics.totalCost}
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums">
                    ₹{glassComparison.onlineMetrics.totalCost}
                  </td>
                </tr>
                <tr className="font-semibold text-[#171717] bg-[#FAF9F6]">
                  <td className="py-2 px-3">Final Online Price</td>
                  <td className="py-2 px-3 text-right tabular-nums">
                    ₹{acrylicComparison.onlineMetrics.finalSellingPrice}
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums">
                    ₹{glassComparison.onlineMetrics.finalSellingPrice}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 text-[#555555]">Final Offline Price</td>
                  <td className="py-2 px-3 text-right tabular-nums font-medium">
                    ₹{acrylicComparison.offlineMetrics.finalSellingPrice}
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums font-medium">
                    ₹{glassComparison.offlineMetrics.finalSellingPrice}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 text-[#555555]">Profit / Piece (Online)</td>
                  <td className="py-2 px-3 text-right tabular-nums text-emerald-700 font-semibold">
                    ₹{acrylicComparison.onlineMetrics.profitRupees}
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums text-emerald-700 font-semibold">
                    ₹{glassComparison.onlineMetrics.profitRupees}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 text-[#555555]">Profit Margin %</td>
                  <td className="py-2 px-3 text-right tabular-nums font-semibold">
                    {acrylicComparison.onlineMetrics.profitMarginPct}%
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums font-semibold">
                    {glassComparison.onlineMetrics.profitMarginPct}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </form>
  );
};

export default ProductCalculatorTab;
