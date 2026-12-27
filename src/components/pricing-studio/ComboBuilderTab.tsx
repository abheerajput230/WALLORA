import React, { useState } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  AlertTriangle,
  ShieldCheck,
  Sparkles,
  Eye,
  RotateCcw,
} from 'lucide-react';
import type {
  ComboPackage,
  FramePricingProduct,
  GlobalPricingSettings,
} from '@/types/pricingStudio';
import {
  calculateProductMetrics,
  evaluateComboEconomics,
  generateSafeComboSuggestions,
} from '@/utils/pricingEngine';

interface ComboBuilderTabProps {
  combos: ComboPackage[];
  products: FramePricingProduct[];
  settings: GlobalPricingSettings;
  onUpdateCombos: (next: ComboPackage[]) => void;
  onResetCombos: () => void;
}

export const ComboBuilderTab: React.FC<ComboBuilderTabProps> = ({
  combos,
  products,
  settings,
  onUpdateCombos,
  onResetCombos,
}) => {
  const [activeComboId, setActiveComboId] = useState<string>(combos[1]?.id || combos[0]?.id || '');
  const [addProductId, setAddProductId] = useState<string>(products[0]?.id || '');
  const [showCustomerModal, setShowCustomerModal] = useState<boolean>(false);

  const activeCombo = combos.find((c) => c.id === activeComboId) || combos[0];
  if (!activeCombo) return null;

  const econ = evaluateComboEconomics(activeCombo, products, settings);
  const suggestions = generateSafeComboSuggestions(activeCombo, products, settings);

  const patchCombo = (patch: Partial<ComboPackage>) => {
    onUpdateCombos(combos.map((c) => (c.id === activeCombo.id ? { ...c, ...patch } : c)));
  };

  const setProductQty = (productId: string, nextQty: number) => {
    const existing = activeCombo.items.find((i) => i.productId === productId);
    let nextItems = [...activeCombo.items];
    if (nextQty <= 0) {
      nextItems = nextItems.filter((i) => i.productId !== productId);
    } else if (existing) {
      nextItems = nextItems.map((i) =>
        i.productId === productId ? { ...i, quantity: nextQty } : i
      );
    } else {
      nextItems.push({ productId, quantity: nextQty });
    }
    patchCombo({ items: nextItems });
  };

  const addProductQty = (productId: string, delta: number) => {
    const cur = activeCombo.items.find((i) => i.productId === productId)?.quantity || 0;
    setProductQty(productId, cur + delta);
  };

  const handleCreateCombo = () => {
    const newId = `combo-custom-${Date.now()}`;
    const created: ComboPackage = {
      id: newId,
      name: 'WALLORA Combo – ₹999',
      customerBudget: 999,
      description: 'Custom curated wall art package.',
      items: products[0] ? [{ productId: products[0].id, quantity: 1 }] : [],
    };
    onUpdateCombos([...combos, created]);
    setActiveComboId(newId);
  };

  // Quick combo template simulator helpers using saved products by size category
  const findSizeMatch = (keywords: string[]) =>
    products.find((p) =>
      keywords.some((k) => p.frameSize.toLowerCase().includes(k.toLowerCase()))
    );

  const applyQuickTemplate = (preset: '1big' | '2big' | '1big2small' | '1big3small' | '1big1med2small') => {
    const big = findSizeMatch(['13×19', '12×18', 'a3']) || products[products.length - 1];
    const med = findSizeMatch(['9×13', 'a4', '9×11']) || products[1] || products[0];
    const small = findSizeMatch(['6×8', '7×9', 'a5']) || products[0];
    if (!big || !small || !med) return;

    const map = new Map<string, number>();
    const add = (id: string, q: number) => map.set(id, (map.get(id) || 0) + q);

    if (preset === '1big') add(big.id, 1);
    if (preset === '2big') add(big.id, 2);
    if (preset === '1big2small') {
      add(big.id, 1);
      add(small.id, 2);
    }
    if (preset === '1big3small') {
      add(big.id, 1);
      add(small.id, 3);
    }
    if (preset === '1big1med2small') {
      add(big.id, 1);
      add(med.id, 1);
      add(small.id, 2);
    }

    patchCombo({
      items: Array.from(map.entries()).map(([productId, quantity]) => ({ productId, quantity })),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Package Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
            Combo Package Builder &amp; Profit Shield
          </h2>
          <p className="text-xs sm:text-sm text-[#777777]">
            Simulate ₹699, ₹1199, ₹1599, ₹1899 customer budgets. Auto-suggestions never breach your minimum {settings.minAcceptableMarginPct}% net profit target.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onResetCombos}
            className="px-3.5 py-2 bg-white border border-[#E5E5E0] hover:border-[#171717] text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
          >
            <RotateCcw size={13} />
            <span>Reset Presets</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCustomerModal(true)}
            className="px-3.5 py-2 bg-white border border-[#171717] text-[#171717] text-xs font-semibold rounded-[4px] inline-flex items-center gap-1.5"
          >
            <Eye size={14} />
            <span>Customer Preview</span>
          </button>
          <button
            type="button"
            onClick={handleCreateCombo}
            className="px-4 py-2 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>New Budget Tier</span>
          </button>
        </div>
      </div>

      {/* Budget Package Switcher */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {combos.map((c) => {
          const ev = evaluateComboEconomics(c, products, settings);
          const active = c.id === activeCombo.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveComboId(c.id)}
              className={`p-4 text-left rounded-[6px] border transition-colors ${
                active
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-[#171717] border-[#E5E5E0] hover:border-[#171717]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold truncate">{c.name}</span>
                {ev.isAboveMinMargin ? (
                  <ShieldCheck
                    size={14}
                    className={active ? 'text-emerald-400 shrink-0' : 'text-emerald-600 shrink-0'}
                  />
                ) : (
                  <AlertTriangle
                    size={14}
                    className={active ? 'text-rose-400 shrink-0' : 'text-rose-600 shrink-0'}
                  />
                )}
              </div>
              <p className="text-xl font-bold mt-1 tabular-nums">₹{c.customerBudget}</p>
              <p className={`text-[11px] mt-1 ${active ? 'text-[#D4D4D4]' : 'text-[#777777]'}`}>
                {ev.totalFramesCount} frames • Net {ev.netProfitMarginPct}% (₹{ev.netProfit})
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT (7 Cols): Combo Frame Configurator + Dynamic Budget Suggestions */}
        <div className="xl:col-span-7 space-y-6">
          {/* Package Budget & Simulation Quick Presets */}
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Package Title
                </label>
                <input
                  type="text"
                  value={activeCombo.name}
                  onChange={(e) => patchCombo({ name: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-medium"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-[#555555] block mb-1">
                  Customer Budget (₹)
                </label>
                <input
                  type="number"
                  min={99}
                  value={activeCombo.customerBudget}
                  onChange={(e) =>
                    patchCombo({ customerBudget: Math.max(99, Number(e.target.value) || 0) })
                  }
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-bold tabular-nums"
                />
              </div>
            </div>

            {/* Quick Combinations */}
            <div className="pt-2 border-t border-[#EFECE6]">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#777777] block mb-2">
                Quick Simulate Combinations
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: '1big', label: '1 Big Frame' },
                  { id: '2big', label: '2 Big Frames' },
                  { id: '1big2small', label: '1 Big + 2 Small' },
                  { id: '1big3small', label: '1 Big + 3 Small' },
                  { id: '1big1med2small', label: '1 Big + 1 Med + 2 Small' },
                ].map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyQuickTemplate(tpl.id as never)}
                    className="px-2.5 py-1.5 bg-[#FAF9F6] hover:bg-[#EFECE6] border border-[#E5E5E0] rounded-[4px] text-[11px] font-medium text-[#171717] transition-colors"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Add Frame Dropdown */}
            <div className="pt-2 border-t border-[#EFECE6] flex flex-col sm:flex-row gap-2">
              <select
                value={addProductId}
                onChange={(e) => setAddProductId(e.target.value)}
                className="flex-1 px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-xs bg-white"
              >
                {products.map((p) => {
                  const m = calculateProductMetrics(p, settings);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.frameSize}) — Online ₹{m.activeOnline.finalSellingPrice} | Cost ₹
                      {m.activeOnline.productCost}
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                onClick={() => addProductId && addProductQty(addProductId, 1)}
                className="px-4 py-2 bg-[#171717] hover:bg-black text-white text-xs font-semibold rounded-[4px] inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <Plus size={14} />
                <span>Add to Combo</span>
              </button>
            </div>

            {/* Selected Frames Table */}
            {econ.lines.length === 0 ? (
              <div className="p-6 text-center bg-[#FAF9F6] border border-dashed border-[#D6D0C6] rounded-[4px] text-xs text-[#777777]">
                No frames selected yet. Add frames above or use a Quick Simulation preset.
              </div>
            ) : (
              <div className="border border-[#E5E5E0] rounded-[4px] overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#FAF9F6] border-b border-[#E5E5E0] text-[10px] uppercase text-[#777777]">
                      <th className="py-2.5 px-3 font-semibold">Frame</th>
                      <th className="py-2.5 px-2 font-semibold text-right">Sell Value</th>
                      <th className="py-2.5 px-2 font-semibold text-right">Mfg Cost</th>
                      <th className="py-2.5 px-2 font-semibold text-center">Qty</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Line Sell</th>
                      <th className="py-2.5 px-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6]">
                    {econ.lines.map((line) => (
                      <tr key={line.product.id}>
                        <td className="py-2.5 px-3">
                          <p className="font-medium text-[#171717]">{line.product.name}</p>
                          <p className="text-[11px] text-[#777777]">
                            {line.product.frameSize} • {line.product.activeSheet}
                          </p>
                        </td>
                        <td className="py-2.5 px-2 text-right tabular-nums">
                          ₹{line.unitOnlineSelling}
                        </td>
                        <td className="py-2.5 px-2 text-right text-[#777777] tabular-nums">
                          ₹{line.unitProductCost}
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => addProductQty(line.product.id, -1)}
                              className="w-6 h-6 border border-[#E5E5E0] rounded flex items-center justify-center hover:bg-[#F5F3EF]"
                            >
                              <Minus size={11} />
                            </button>
                            <span className="w-6 text-center font-semibold tabular-nums">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => addProductQty(line.product.id, 1)}
                              className="w-6 h-6 border border-[#E5E5E0] rounded flex items-center justify-center hover:bg-[#F5F3EF]"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                          ₹{line.lineOnlineSelling}
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          <button
                            type="button"
                            onClick={() => setProductQty(line.product.id, 0)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Dynamic Budget Allocation & Profit-Safe Suggestions */}
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFECE6] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-[#171717]" />
                <div>
                  <h3 className="text-sm font-semibold text-[#171717]">
                    Dynamic Budget Allocation &amp; Safe Suggestions
                  </h3>
                  <p className="text-[11px] text-[#777777]">
                    Filtered strictly by remaining customer budget AND {settings.minAcceptableMarginPct}% profit shield
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase tracking-wider text-[#777777] block">
                  Remaining Balance
                </span>
                <span
                  className={`text-lg font-bold tabular-nums ${
                    econ.overBudgetAmount > 0 ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {econ.overBudgetAmount > 0
                    ? `Over by ₹${econ.overBudgetAmount}`
                    : `₹${econ.remainingCustomerBudget}`}
                </span>
              </div>
            </div>

            {econ.overBudgetAmount > 0 ? (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-[4px] text-xs text-amber-900">
                Selected standalone value (₹{econ.totalSelectedSellingValue}) exceeds the ₹
                {econ.packageBudget} customer budget by ₹{econ.overBudgetAmount}. Customer perceives a ₹
                {econ.overBudgetAmount} bundle discount — verify your Profit Protection margin on the right before publishing.
              </div>
            ) : econ.remainingCustomerBudget === 0 ? (
              <p className="text-xs text-[#777777]">
                Full customer budget allocated (₹0 remaining).
              </p>
            ) : suggestions.length === 0 ? (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-[4px] text-xs text-rose-800">
                No additional frames can be suggested for the remaining ₹
                {econ.remainingCustomerBudget}: adding any saved SKU would breach your minimum{' '}
                <strong>{settings.minAcceptableMarginPct}% net margin target</strong> (only ₹
                {econ.maxSafeAdditionalProductCost} safe cost headroom left).
              </div>
            ) : (
              <div className="space-y-2.5">
                {suggestions.map((sug) => (
                  <div
                    key={sug.product.id}
                    className="p-3.5 bg-[#FAF9F6] border border-[#E5E5E0] rounded-[4px] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[#171717]">
                        Add up to {sug.recommendedQty}× {sug.product.name} ({sug.product.frameSize})
                      </p>
                      <p className="text-[11px] text-[#555555]">
                        Sell Value: ₹{sug.totalAddedSelling} (₹{sug.unitOnlineSelling}/pc) • Balance after: ₹{sug.projectedRemainingBudget} • New Combo Margin:{' '}
                        <strong className="text-emerald-700">{sug.projectedComboMarginPct}%</strong>
                      </p>
                      <p className="text-[10px] text-[#777777]">{sug.reason}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => addProductQty(sug.product.id, 1)}
                        className="px-2.5 py-1.5 bg-white border border-[#E5E5E0] hover:border-[#171717] text-[11px] font-medium rounded-[4px]"
                      >
                        +1 Frame
                      </button>
                      {sug.recommendedQty > 1 && (
                        <button
                          type="button"
                          onClick={() => addProductQty(sug.product.id, sug.recommendedQty)}
                          className="px-3 py-1.5 bg-[#171717] hover:bg-black text-white text-[11px] font-semibold rounded-[4px]"
                        >
                          + Add {sug.recommendedQty}× Max Safe
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT (5 Cols): Combo Profit Protection & Real Cost Ledger */}
        <div className="xl:col-span-5 space-y-6">
          {/* Margin Shield Status Alert */}
          {!econ.isProfitable ? (
            <div className="p-4 bg-rose-50 border border-rose-300 rounded-[6px] flex items-start gap-3">
              <AlertTriangle size={18} className="text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs text-rose-900">
                <p className="font-bold">LOSS ALERT: This combo is unprofitable!</p>
                <p>
                  Actual combo costs (₹{econ.totalComboCost}) exceed the ₹{econ.packageBudget}{' '}
                  customer price, causing a net loss of{' '}
                  <strong>₹{Math.abs(econ.netProfit)}</strong>. Remove frames or increase the combo budget.
                </p>
              </div>
            </div>
          ) : !econ.isAboveMinMargin ? (
            <div className="p-4 bg-amber-50 border border-amber-300 rounded-[6px] flex items-start gap-3">
              <AlertTriangle size={18} className="text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs text-amber-900">
                <p className="font-bold">
                  MARGIN WARNING: Below {settings.minAcceptableMarginPct}% minimum target
                </p>
                <p>
                  Net profit margin is <strong>{econ.netProfitMarginPct}%</strong> (₹{econ.netProfit}
                  ). Remove high-cost frames or tighten parcel overhead to restore safe profitability.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-[6px] flex items-start gap-3">
              <ShieldCheck size={18} className="text-emerald-700 shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-xs text-emerald-900">
                <p className="font-bold">Profit Shield Passed ({econ.netProfitMarginPct}% Net Margin)</p>
                <p>
                  Safe headroom for extra frames without breaching minimum margin: up to{' '}
                  <strong>₹{econ.maxSafeAdditionalProductCost}</strong> additional manufacturing cost.
                </p>
              </div>
            </div>
          )}

          {/* Combo Profit Breakdown Ledger */}
          <div className="bg-white border border-[#171717] rounded-[6px] p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] border-b border-[#EFECE6] pb-2.5">
              Combo Profit Protection Breakdown
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#FAF9F6] border border-[#E5E5E0] rounded-[4px]">
                <span className="text-[10px] uppercase text-[#777777] block">
                  Customer Package Price
                </span>
                <span className="text-xl font-bold text-[#171717] tabular-nums">
                  ₹{econ.packageBudget}
                </span>
              </div>
              <div className="p-3 bg-[#FAF9F6] border border-[#E5E5E0] rounded-[4px]">
                <span className="text-[10px] uppercase text-[#777777] block">
                  Selected Standalone Val
                </span>
                <span className="text-xl font-bold text-[#171717] tabular-nums">
                  ₹{econ.totalSelectedSellingValue}
                </span>
              </div>
            </div>

            <div className="border border-[#E5E5E0] rounded-[4px] divide-y divide-[#EFECE6] text-xs">
              <div className="px-3.5 py-2 flex justify-between">
                <span className="text-[#555555]">
                  Total Manufacturing Cost ({econ.totalFramesCount} frames)
                </span>
                <span className="font-medium tabular-nums">₹{econ.totalProductCost}</span>
              </div>
              <div className="px-3.5 py-2 flex justify-between">
                <span className="text-[#555555]">Combo Packaging Cost</span>
                <span className="tabular-nums">₹{econ.packingCost}</span>
              </div>
              <div className="px-3.5 py-2 flex justify-between">
                <span className="text-[#555555]">Combo Parcel Shipping</span>
                <span className="tabular-nums">₹{econ.shippingCost}</span>
              </div>
              <div className="px-3.5 py-2 flex justify-between">
                <span className="text-[#555555]">
                  Platform + Payment Fees ({settings.platformCommissionPct + settings.paymentFeePct}%)
                </span>
                <span className="tabular-nums">₹{econ.platformAndPaymentFees.toFixed(2)}</span>
              </div>
              <div className="px-3.5 py-2 flex justify-between">
                <span className="text-[#555555]">
                  Return / RTO Reserve ({settings.rtoReservePct}%)
                </span>
                <span className="tabular-nums">₹{econ.rtoReserve.toFixed(2)}</span>
              </div>
              <div className="px-3.5 py-2.5 flex justify-between bg-[#FAF9F6] font-semibold">
                <span>Total Combo Cost</span>
                <span className="tabular-nums">₹{econ.totalComboCost}</span>
              </div>
              <div
                className={`px-3.5 py-3 flex justify-between font-bold ${
                  econ.isProfitable
                    ? 'bg-emerald-50 text-emerald-900'
                    : 'bg-rose-50 text-rose-800'
                }`}
              >
                <span>Net Combo Profit ({econ.netProfitMarginPct}%)</span>
                <span className="tabular-nums">
                  {econ.netProfit >= 0 ? `₹${econ.netProfit}` : `-₹${Math.abs(econ.netProfit)}`}
                </span>
              </div>
            </div>
          </div>

          {/* Inline Customer Combo Preview */}
          <div className="bg-[#FAF9F6] border border-[#E5E5E0] rounded-[6px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#777777]">
                Live Customer-Facing Card
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                Save ₹{Math.max(0, econ.totalSelectedSellingValue - econ.packageBudget)}
              </span>
            </div>
            <h4 className="text-lg font-bold text-[#171717] uppercase">{activeCombo.name}</h4>
            <p className="text-xs text-[#555555]">{activeCombo.description}</p>
            <div className="space-y-2 pt-1">
              {econ.lines.map((line) => (
                <div
                  key={line.product.id}
                  className="flex items-center gap-3 bg-white border border-[#E5E5E0] rounded-[4px] p-2"
                >
                  <img
                    src={
                      line.product.thumbnail ||
                      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=200&auto=format&fit=crop&q=70'
                    }
                    alt={line.product.name}
                    className="w-10 h-12 object-cover rounded-[2px] border border-black/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#171717] truncate">
                      {line.quantity}× {line.product.name}
                    </p>
                    <p className="text-[10px] text-[#777777]">{line.product.dimensions}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Combo Simulation Preview Modal */}
      {showCustomerModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#777777]">
                  Storefront Simulation
                </span>
                <h3 className="text-xl font-bold text-[#171717]">{activeCombo.name}</h3>
              </div>
              <span className="text-2xl font-bold text-[#171717] tabular-nums">
                ₹{econ.packageBudget}
              </span>
            </div>

            <div className="space-y-2.5 max-h-[50vh] overflow-y-auto">
              {econ.lines.map((line) => (
                <div
                  key={line.product.id}
                  className="flex items-center justify-between gap-3 p-3 border border-[#E5E5E0] rounded-[4px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={
                        line.product.thumbnail ||
                        'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=200&auto=format&fit=crop&q=70'
                      }
                      alt={line.product.name}
                      className="w-11 h-14 object-cover rounded-[2px] border border-black/15"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#171717] truncate">
                        {line.quantity}× {line.product.name}
                      </p>
                      <p className="text-xs text-[#777777]">
                        Size: {line.product.frameSize} ({line.product.dimensions})
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#777777] shrink-0">
                    Qty {line.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#EFECE6]">
              <span className="text-xs text-[#777777]">
                Includes {econ.totalFramesCount} frames ready to hang
              </span>
              <button
                type="button"
                onClick={() => setShowCustomerModal(false)}
                className="px-5 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider rounded-[4px]"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComboBuilderTab;
