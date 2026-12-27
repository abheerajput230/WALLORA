import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Edit3,
  Copy,
  Trash2,
  Eye,
  X,
  Plus,
} from 'lucide-react';
import type {
  FramePricingProduct,
  FrontSheetOption,
  GlobalPricingSettings,
} from '@/types/pricingStudio';
import {
  calculateProductMetrics,
  exportPriceMasterCsv,
} from '@/utils/pricingEngine';

interface PriceMasterTabProps {
  products: FramePricingProduct[];
  settings: GlobalPricingSettings;
  onEditProduct: (product: FramePricingProduct) => void;
  onDuplicateProduct: (product: FramePricingProduct) => void;
  onDeleteProduct: (id: string) => void;
  onCreateNew: () => void;
}

type SortKey = 'updated' | 'onlineDesc' | 'onlineAsc' | 'profitDesc' | 'marginDesc';

export const PriceMasterTab: React.FC<PriceMasterTabProps> = ({
  products,
  settings,
  onEditProduct,
  onDuplicateProduct,
  onDeleteProduct,
  onCreateNew,
}) => {
  const [search, setSearch] = useState('');
  const [sizeFilter, setSizeFilter] = useState('All');
  const [sheetFilter, setSheetFilter] = useState<'all' | FrontSheetOption>('all');
  const [sortBy, setSortBy] = useState<SortKey>('updated');

  const [detailTarget, setDetailTarget] = useState<FramePricingProduct | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FramePricingProduct | null>(null);

  const uniqueSizes = useMemo(
    () => Array.from(new Set(products.map((p) => p.frameSize))),
    [products]
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products
      .filter((p) => {
        if (sizeFilter !== 'All' && p.frameSize !== sizeFilter) return false;
        if (sheetFilter !== 'all' && p.activeSheet !== sheetFilter) return false;
        if (
          q &&
          !p.name.toLowerCase().includes(q) &&
          !p.sku.toLowerCase().includes(q) &&
          !p.material.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .map((p) => ({ product: p, metrics: calculateProductMetrics(p, settings) }));

    list.sort((a, b) => {
      if (sortBy === 'onlineDesc') {
        return b.metrics.activeOnline.finalSellingPrice - a.metrics.activeOnline.finalSellingPrice;
      }
      if (sortBy === 'onlineAsc') {
        return a.metrics.activeOnline.finalSellingPrice - b.metrics.activeOnline.finalSellingPrice;
      }
      if (sortBy === 'profitDesc') {
        return b.metrics.activeOnline.profitRupees - a.metrics.activeOnline.profitRupees;
      }
      if (sortBy === 'marginDesc') {
        return b.metrics.activeOnline.profitMarginPct - a.metrics.activeOnline.profitMarginPct;
      }
      return b.product.updatedAt.localeCompare(a.product.updatedAt);
    });

    return list;
  }, [products, settings, search, sizeFilter, sheetFilter, sortBy]);

  const handleExportCsv = () => {
    const csv = exportPriceMasterCsv(
      rows.map((r) => r.product),
      settings
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wallora-price-master-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const detailMetrics = detailTarget ? calculateProductMetrics(detailTarget, settings) : null;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
            Price Master Ledger ({rows.length} SKUs)
          </h2>
          <p className="text-xs sm:text-sm text-[#777777]">
            Saved frame configurations stored persistently in localStorage. Edit, duplicate, inspect margins, or export CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2 bg-white border border-[#E5E5E0] hover:border-[#171717] text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="px-4 py-2 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Add SKU</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A958E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU, name, material..."
            className="w-full pl-9 pr-3 py-2 border border-[#E5E5E0] rounded-[4px] text-xs focus:outline-none focus:border-[#171717]"
          />
        </div>

        <select
          value={sizeFilter}
          onChange={(e) => setSizeFilter(e.target.value)}
          className="px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-xs bg-white focus:outline-none"
        >
          <option value="All">All Frame Sizes</option>
          {uniqueSizes.map((sz) => (
            <option key={sz} value={sz}>
              Size: {sz}
            </option>
          ))}
        </select>

        <select
          value={sheetFilter}
          onChange={(e) => setSheetFilter(e.target.value as 'all' | FrontSheetOption)}
          className="px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-xs bg-white focus:outline-none"
        >
          <option value="all">All Front Sheets (Acrylic &amp; Glass)</option>
          <option value="acrylic">Acrylic Sheet Only</option>
          <option value="glass">Clear Glass Only</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          className="px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-xs bg-white focus:outline-none"
        >
          <option value="updated">Sort: Recently Updated</option>
          <option value="profitDesc">Sort: Highest Net Profit (₹)</option>
          <option value="marginDesc">Sort: Highest Margin (%)</option>
          <option value="onlineDesc">Sort: Online Price (High → Low)</option>
          <option value="onlineAsc">Sort: Online Price (Low → High)</option>
        </select>
      </div>

      {/* Master Table */}
      <div className="bg-white border border-[#E5E5E0] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1040px] text-xs">
          <thead>
            <tr className="bg-[#FAF9F6] border-b border-[#E5E5E0] text-[10px] uppercase tracking-wider text-[#777777]">
              <th className="py-3 px-4 font-semibold">SKU</th>
              <th className="py-3 px-3 font-semibold">Frame Size</th>
              <th className="py-3 px-3 font-semibold">Material</th>
              <th className="py-3 px-3 font-semibold text-right">Raw Cost</th>
              <th className="py-3 px-3 font-semibold text-right">Poster</th>
              <th className="py-3 px-3 font-semibold text-right">Packing</th>
              <th className="py-3 px-3 font-semibold text-right">Shipping</th>
              <th className="py-3 px-3 font-semibold text-right">Total Cost</th>
              <th className="py-3 px-3 font-semibold text-right">Online Price</th>
              <th className="py-3 px-3 font-semibold text-right">Offline Price</th>
              <th className="py-3 px-3 font-semibold text-right">Net Profit</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE6]">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={12} className="py-12 text-center text-[#777777]">
                  No matching frame pricing configurations found.
                </td>
              </tr>
            ) : (
              rows.map(({ product, metrics }) => {
                const on = metrics.activeOnline;
                const off = metrics.activeOffline;
                return (
                  <tr key={product.id} className="hover:bg-[#FAF9F6] transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#171717]">{product.sku}</p>
                      <p className="text-[11px] text-[#777777] truncate max-w-[160px]">
                        {product.name}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-medium text-[#171717]">{product.frameSize}</span>
                      <span className="block text-[10px] text-[#777777] uppercase">
                        {product.activeSheet} • {product.borderWidth}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[#555555] max-w-[140px] truncate">
                      {product.material}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">₹{product.rawFrameCost}</td>
                    <td className="py-3 px-3 text-right tabular-nums">₹{product.posterCost}</td>
                    <td className="py-3 px-3 text-right tabular-nums">₹{on.packagingCost}</td>
                    <td className="py-3 px-3 text-right tabular-nums">₹{on.shippingCost}</td>
                    <td className="py-3 px-3 text-right font-medium tabular-nums">
                      ₹{on.totalCost}
                    </td>
                    <td className="py-3 px-3 text-right font-semibold text-[#171717] tabular-nums">
                      ₹{on.finalSellingPrice}
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-[#555555] tabular-nums">
                      ₹{off.finalSellingPrice}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">
                      <span
                        className={`font-semibold ${
                          on.profitRupees <= 0
                            ? 'text-rose-600'
                            : on.isBelowMinMargin
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        ₹{on.profitRupees}
                      </span>
                      <span className="block text-[10px] text-[#777777]">
                        {on.profitMarginPct}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setDetailTarget(product)}
                          title="View Details"
                          className="p-1.5 text-[#555555] hover:text-[#171717] rounded hover:bg-[#EFECE6]"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditProduct(product)}
                          title="Edit Configuration"
                          className="p-1.5 text-[#555555] hover:text-[#171717] rounded hover:bg-[#EFECE6]"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateProduct(product)}
                          title="Duplicate"
                          className="p-1.5 text-[#555555] hover:text-[#171717] rounded hover:bg-[#EFECE6]"
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          title="Delete"
                          className="p-1.5 text-rose-600 hover:text-rose-800 rounded hover:bg-rose-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* View Details Modal */}
      {detailTarget && detailMetrics && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-start justify-between border-b border-[#EFECE6] pb-3">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#777777]">
                  {detailTarget.sku} • {detailTarget.frameSize}
                </span>
                <h3 className="text-lg font-semibold text-[#171717]">{detailTarget.name}</h3>
                <p className="text-xs text-[#777777]">
                  {detailTarget.dimensions} • {detailTarget.material}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="p-1 text-[#777777] hover:text-[#171717]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {[detailMetrics.acrylicComparison, detailMetrics.glassComparison].map((sheet) => (
                <div
                  key={sheet.sheet}
                  className="border border-[#E5E5E0] rounded-[4px] p-4 space-y-2 bg-[#FAF9F6]"
                >
                  <p className="font-semibold text-[#171717]">{sheet.label}</p>
                  <div className="flex justify-between text-[#555555]">
                    <span>Product Cost</span>
                    <span className="tabular-nums">₹{sheet.materialCost}</span>
                  </div>
                  <div className="flex justify-between text-[#555555]">
                    <span>Online Packing + Ship</span>
                    <span className="tabular-nums">
                      ₹{sheet.onlineMetrics.packagingCost + sheet.onlineMetrics.shippingCost}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#555555]">
                    <span>Fees &amp; RTO Reserve</span>
                    <span className="tabular-nums">
                      ₹
                      {(
                        sheet.onlineMetrics.platformFee +
                        sheet.onlineMetrics.paymentFee +
                        sheet.onlineMetrics.rtoReserve
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold border-t border-[#E5E5E0] pt-2">
                    <span>Online Selling Price</span>
                    <span className="tabular-nums">₹{sheet.onlineMetrics.finalSellingPrice}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-emerald-700">
                    <span>Online Net Profit</span>
                    <span className="tabular-nums">
                      ₹{sheet.onlineMetrics.profitRupees} ({sheet.onlineMetrics.profitMarginPct}%)
                    </span>
                  </div>
                  <div className="flex justify-between text-[#555555] pt-1 border-t border-[#EFECE6]">
                    <span>Offline Selling Price</span>
                    <span className="tabular-nums font-medium">
                      ₹{sheet.offlineMetrics.finalSellingPrice}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-semibold text-[#171717]">Confirm Delete Configuration?</h3>
            <p className="text-xs text-[#555555] leading-relaxed">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong> ({deleteTarget.sku})? This will permanently remove it from your Price Master localStorage.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-[#E5E5E0] text-xs font-medium rounded-[4px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-[4px]"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriceMasterTab;
