import React from 'react';
import {
  TrendingUp,
  Package,
  Layers,
  Award,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Calculator,
  Boxes,
} from 'lucide-react';
import type {
  ComboPackage,
  FramePricingProduct,
  GlobalPricingSettings,
} from '@/types/pricingStudio';
import {
  calculateProductMetrics,
  evaluateComboEconomics,
} from '@/utils/pricingEngine';

interface DashboardOverviewTabProps {
  products: FramePricingProduct[];
  combos: ComboPackage[];
  settings: GlobalPricingSettings;
  onNavigateTab: (tab: 'calculator' | 'master' | 'combos' | 'settings') => void;
}

export const DashboardOverviewTab: React.FC<DashboardOverviewTabProps> = ({
  products,
  combos,
  settings,
  onNavigateTab,
}) => {
  const evaluated = products.map((p) => ({
    product: p,
    metrics: calculateProductMetrics(p, settings),
  }));

  const count = evaluated.length || 1;
  const totalConfigs = products.length * 2; // Acrylic + Glass independent configurations per SKU

  const avgProfitRupees =
    evaluated.reduce((sum, e) => sum + e.metrics.activeOnline.profitRupees, 0) / count;
  const avgProfitPct =
    evaluated.reduce((sum, e) => sum + e.metrics.activeOnline.profitMarginPct, 0) / count;
  const avgOnlinePrice =
    evaluated.reduce((sum, e) => sum + e.metrics.activeOnline.finalSellingPrice, 0) / count;
  const avgOfflinePrice =
    evaluated.reduce((sum, e) => sum + e.metrics.activeOffline.finalSellingPrice, 0) / count;

  const mostProfitable = evaluated.reduce(
    (best, cur) =>
      !best || cur.metrics.activeOnline.profitRupees > best.metrics.activeOnline.profitRupees
        ? cur
        : best,
    evaluated[0]
  );

  const comboSummaries = combos.map((combo) => ({
    combo,
    econ: evaluateComboEconomics(combo, products, settings),
  }));

  const kpiCards = [
    {
      label: 'Total Saved Products',
      value: `${products.length}`,
      sub: 'Active frame SKUs',
      icon: Package,
    },
    {
      label: 'Pricing Configurations',
      value: `${totalConfigs}`,
      sub: 'Acrylic + Glass matrices',
      icon: Layers,
    },
    {
      label: 'Avg. Profit / Frame',
      value: `₹${Math.round(avgProfitRupees)}`,
      sub: 'Online net after all fees',
      icon: TrendingUp,
      accent: avgProfitRupees > 0 ? 'text-emerald-700' : 'text-rose-600',
    },
    {
      label: 'Avg. Profit Margin',
      value: `${avgProfitPct.toFixed(1)}%`,
      sub: `Target min: ${settings.minAcceptableMarginPct}%`,
      icon: TrendingUp,
      accent:
        avgProfitPct >= settings.minAcceptableMarginPct ? 'text-emerald-700' : 'text-amber-700',
    },
    {
      label: 'Avg. Online Selling',
      value: `₹${Math.round(avgOnlinePrice)}`,
      sub: 'Includes packing, ship & fees',
      icon: Calculator,
    },
    {
      label: 'Avg. Offline Selling',
      value: `₹${Math.round(avgOfflinePrice)}`,
      sub: 'Store / counter channel',
      icon: Calculator,
    },
    {
      label: 'Most Profitable Size',
      value: mostProfitable ? `${mostProfitable.product.frameSize}"` : '—',
      sub: mostProfitable
        ? `₹${mostProfitable.metrics.activeOnline.profitRupees} profit (${mostProfitable.metrics.activeOnline.profitMarginPct}%)`
        : 'Add products',
      icon: Award,
    },
    {
      label: 'Total Combo Packages',
      value: `${combos.length}`,
      sub: `${comboSummaries.filter((c) => c.econ.isAboveMinMargin).length} passing margin shield`,
      icon: Boxes,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
            Executive Margin &amp; Pricing Overview
          </h2>
          <p className="text-xs sm:text-sm text-[#777777] mt-0.5">
            Real-time unit economics across manufacturing cost, selling price, and net profit after platform/shipping fees.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('calculator')}
            className="px-4 py-2 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5 transition-colors"
          >
            <Calculator size={14} />
            <span>New Frame Calculation</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('combos')}
            className="px-4 py-2 bg-white border border-[#E5E5E0] hover:border-[#171717] text-[#171717] text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5 transition-colors"
          >
            <Boxes size={14} />
            <span>Open Combo Builder</span>
          </button>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-[#E5E5E0] rounded-[6px] p-4 sm:p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#777777]">
                  {card.label}
                </span>
                <Icon size={15} className="text-[#9A958E]" />
              </div>
              <p className={`text-2xl sm:text-3xl font-semibold tabular-nums ${card.accent || 'text-[#171717]'}`}>
                {card.value}
              </p>
              <p className="text-xs text-[#777777]">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Split Panels: 3-Metric Product Health + Combo Margin Shield */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: SKU Unit Economics Snapshot */}
        <div className="lg:col-span-7 bg-white border border-[#E5E5E0] rounded-[6px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E5E0] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">
                Product Cost vs Selling vs Net Profit
              </h3>
              <p className="text-xs text-[#777777]">
                Active sheet configuration per SKU (Online channel)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('master')}
              className="text-xs font-medium text-[#171717] hover:underline inline-flex items-center gap-1"
            >
              <span>View Master Table</span>
              <ArrowUpRight size={13} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#F9F8F6] border-b border-[#E5E5E0] text-[10px] uppercase tracking-wider text-[#777777]">
                  <th className="py-2.5 px-4 font-semibold">Frame SKU</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Product Cost</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Total Cost</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Online Price</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {evaluated.slice(0, 6).map(({ product, metrics }) => {
                  const on = metrics.activeOnline;
                  return (
                    <tr key={product.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#171717]">{product.name}</p>
                        <p className="text-[11px] text-[#777777]">
                          {product.sku} • {product.activeSheet === 'acrylic' ? 'Acrylic' : 'Glass'}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums text-[#555555]">
                        ₹{on.productCost}
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums text-[#555555]">
                        ₹{on.totalCost}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold tabular-nums text-[#171717]">
                        ₹{on.finalSellingPrice}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">
                        <span
                          className={`font-semibold ${
                            on.isBelowMinMargin ? 'text-rose-600' : 'text-emerald-700'
                          }`}
                        >
                          ₹{on.profitRupees} ({on.profitMarginPct}%)
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Combo Packages Profitability Overview */}
        <div className="lg:col-span-5 bg-white border border-[#E5E5E0] rounded-[6px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5E5E0] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">
                Combo Budget &amp; Margin Health
              </h3>
              <p className="text-xs text-[#777777]">
                Calculated on actual combo revenue, not inflated MRP
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('combos')}
              className="text-xs font-medium text-[#171717] hover:underline inline-flex items-center gap-1"
            >
              <span>Configure</span>
              <ArrowUpRight size={13} />
            </button>
          </div>

          <div className="divide-y divide-[#EFECE6]">
            {comboSummaries.map(({ combo, econ }) => (
              <div key={combo.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#171717] truncate">{combo.name}</p>
                    {econ.isAboveMinMargin ? (
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle size={14} className="text-rose-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#777777] mt-0.5">
                    {econ.totalFramesCount} frames • Total Cost ₹{econ.totalComboCost} • Remaining Balance ₹{econ.remainingCustomerBudget}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`text-sm font-semibold tabular-nums ${
                      econ.netProfit <= 0
                        ? 'text-rose-600'
                        : econ.isAboveMinMargin
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {econ.netProfit >= 0 ? `₹${econ.netProfit}` : `-₹${Math.abs(econ.netProfit)}`}
                  </p>
                  <p className="text-[11px] text-[#777777] tabular-nums">
                    {econ.netProfitMarginPct}% net margin
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverviewTab;
