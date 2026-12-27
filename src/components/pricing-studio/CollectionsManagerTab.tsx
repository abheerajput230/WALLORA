import React, { useState, type ChangeEvent } from 'react';
import {
  Plus,
  Edit3,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Star,
  ArrowUp,
  ArrowDown,
  Save,
  Check,
  AlertTriangle,
  ShieldCheck,
  Upload,
  RotateCcw,
} from 'lucide-react';
import type {
  CollectionCategory,
  CollectionFrameSlot,
  FramePricingProduct,
  FrontSheetOption,
  GlobalPricingSettings,
  WalloraCollectionRecord,
} from '@/types/pricingStudio';
import {
  COLLECTION_CATEGORIES_META,
  evaluateCollectionEconomics,
  generateGalleryPresetSlots,
  useWalloraCollections,
} from '@/utils/collectionsStore';
import WallLayoutDragEditor from '@/components/pricing-studio/WallLayoutDragEditor';

interface CollectionsManagerTabProps {
  products: FramePricingProduct[];
  settings: GlobalPricingSettings;
}

function createBlankCollection(
  category: CollectionCategory,
  products: FramePricingProduct[],
  nextOrder: number
): WalloraCollectionRecord {
  const now = new Date().toISOString();
  const baseProd = products[0];
  const slots: CollectionFrameSlot[] =
    category === 'mini-frame'
      ? [0, 1, 2].map((i) => ({
          id: `slot-${Date.now()}-${i}`,
          productId: baseProd?.id || '',
          label: `Mini Frame #${i + 1}`,
          image:
            baseProd?.thumbnail ||
            'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500&auto=format&fit=crop&q=80',
          sizeLabel: baseProd?.frameSize || '7×9',
          material: baseProd?.material || 'Matte Black Wood',
          sheet: 'acrylic',
          quantity: 1,
          xPct: 6 + i * 31,
          yPct: 16,
          widthPct: 26,
          heightPct: 68,
        }))
      : category === 'gallery-wall'
        ? generateGalleryPresetSlots(1, 2, 4, products, 'acrylic')
        : category === 'god-wall'
          ? generateGalleryPresetSlots(1, 2, 0, products, 'acrylic')
          : [
              {
                id: `slot-${Date.now()}-0`,
                productId: baseProd?.id || '',
                label: baseProd?.name || 'Frame Pack',
                image:
                  baseProd?.thumbnail ||
                  'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500&auto=format&fit=crop&q=80',
                sizeLabel: baseProd?.frameSize || '9×13',
                material: baseProd?.material || 'Matte Black Wood',
                sheet: 'acrylic',
                quantity: 5,
                xPct: 10,
                yPct: 20,
                widthPct: 20,
                heightPct: 60,
              },
            ];

  return {
    id: `col-${Date.now()}`,
    slug: `wallora-${category}-${Date.now()}`,
    category,
    name: `New ${
      COLLECTION_CATEGORIES_META.find((c) => c.id === category)?.shortLabel || 'Collection'
    }`,
    description: 'Curated WALLORA collection built directly from central frame inventory.',
    thumbnail: slots[0]?.image || '',
    roomMockupImage: slots[0]?.image || '',
    material: baseProd?.material || 'Matte Black Engineered Wood',
    sheet: 'acrylic',
    published: false,
    active: true,
    featuredOnHomepage: false,
    displayOrder: nextOrder,
    stockQty: 20,
    originalPrice: 1299,
    sellingPrice: 899,
    slots,
    createdAt: now,
    updatedAt: now,
  };
}

export const CollectionsManagerTab: React.FC<CollectionsManagerTabProps> = ({
  products,
  settings,
}) => {
  const { collections, persistCollections, resetToDefaults } = useWalloraCollections();

  const [catFilter, setCatFilter] = useState<'all' | CollectionCategory>('all');
  const [editing, setEditing] = useState<WalloraCollectionRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WalloraCollectionRecord | null>(null);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  const sortedCollections = [...collections].sort((a, b) => a.displayOrder - b.displayOrder);
  const visibleCollections = sortedCollections.filter(
    (c) => catFilter === 'all' || c.category === catFilter
  );

  const handleSaveCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const cleanSlug =
      editing.slug.trim() ||
      editing.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const nextRec: WalloraCollectionRecord = {
      ...editing,
      slug: cleanSlug,
      thumbnail: editing.thumbnail || editing.slots[0]?.image || '',
      updatedAt: new Date().toISOString(),
    };
    const exists = collections.some((c) => c.id === nextRec.id);
    const updatedList = exists
      ? collections.map((c) => (c.id === nextRec.id ? nextRec : c))
      : [...collections, nextRec];
    persistCollections(updatedList);
    setEditing(nextRec);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleTogglePublish = (rec: WalloraCollectionRecord) => {
    persistCollections(
      collections.map((c) => (c.id === rec.id ? { ...c, published: !c.published } : c))
    );
  };

  const handleToggleFeature = (rec: WalloraCollectionRecord) => {
    persistCollections(
      collections.map((c) =>
        c.id === rec.id ? { ...c, featuredOnHomepage: !c.featuredOnHomepage } : c
      )
    );
  };

  const handleMoveOrder = (rec: WalloraCollectionRecord, delta: -1 | 1) => {
    const idx = sortedCollections.findIndex((c) => c.id === rec.id);
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= sortedCollections.length) return;
    const swapped = [...sortedCollections];
    const [removed] = swapped.splice(idx, 1);
    swapped.splice(targetIdx, 0, removed);
    const reindexed = swapped.map((item, i) => ({ ...item, displayOrder: i + 1 }));
    persistCollections(reindexed);
  };

  const handleDuplicate = (rec: WalloraCollectionRecord) => {
    const now = new Date().toISOString();
    const copy: WalloraCollectionRecord = {
      ...rec,
      id: `col-${Date.now()}`,
      slug: `${rec.slug}-copy-${Math.floor(Math.random() * 99)}`,
      name: `${rec.name} (Copy)`,
      published: false,
      displayOrder: collections.length + 1,
      createdAt: now,
      updatedAt: now,
    };
    persistCollections([...collections, copy]);
  };

  const handleUploadThumbnail = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditing({ ...editing, thumbnail: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Live Pricing Engine Evaluation when editing
  const editingEcon = editing ? evaluateCollectionEconomics(editing, products, settings) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
            WALLORA Collections &amp; Custom Combos
          </h2>
          <p className="text-xs sm:text-sm text-[#777777]">
            Create Mini Frames (3 Pcs), God Wall sets, Drag-and-Drop Gallery Walls (7–10 Pcs), and Fixed Quantity Combos. Published collections auto-display on the storefront.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetToDefaults}
            className="px-3.5 py-2 bg-white border border-[#E5E5E0] hover:border-[#171717] text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
          >
            <RotateCcw size={13} />
            <span>Reset Presets</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setEditing(
                createBlankCollection(
                  catFilter === 'all' ? 'mini-frame' : catFilter,
                  products,
                  collections.length + 1
                )
              )
            }
            className="px-4 py-2 bg-[#171717] hover:bg-black text-white text-xs font-semibold rounded-[4px] inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>Create Collection / Combo</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`px-3 py-1.5 rounded-[4px] text-xs font-medium border ${
            catFilter === 'all'
              ? 'bg-[#171717] text-white border-[#171717]'
              : 'bg-white text-[#555555] border-[#E5E5E0] hover:border-[#171717]'
          }`}
        >
          All ({collections.length})
        </button>
        {COLLECTION_CATEGORIES_META.map((cat) => {
          const cnt = collections.filter((c) => c.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCatFilter(cat.id)}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-medium border ${
                catFilter === cat.id
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-[#555555] border-[#E5E5E0] hover:border-[#171717]'
              }`}
            >
              {cat.shortLabel} ({cnt})
            </button>
          );
        })}
      </div>

      {/* EDITOR PANEL (When creating or editing a collection) */}
      {editing && editingEcon && (
        <form
          onSubmit={handleSaveCollection}
          className="bg-white border-2 border-[#171717] rounded-[6px] p-5 sm:p-6 space-y-6 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFECE6] pb-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B69A78]">
                Collection &amp; Combo Composer
              </span>
              <h3 className="text-lg font-semibold text-[#171717]">{editing.name}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-3.5 py-2 border border-[#E5E5E0] text-xs font-medium rounded-[4px]"
              >
                Close Editor
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] inline-flex items-center gap-1.5"
              >
                {savedToast ? <Check size={14} className="text-emerald-400" /> : <Save size={14} />}
                <span>{savedToast ? 'Saved & Synced!' : 'Save Collection'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* LEFT 8 COLS: Metadata + Frame Slots + Drag-and-Drop Wall Editor */}
            <div className="xl:col-span-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[11px] font-medium text-[#555555] block mb-1">
                    Category
                  </label>
                  <select
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value as CollectionCategory })
                    }
                    className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-xs bg-white"
                  >
                    {COLLECTION_CATEGORIES_META.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-medium text-[#555555] block mb-1">
                    Collection / Combo Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-xs font-medium"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-medium text-[#555555] block mb-1">
                    Material Spec
                  </label>
                  <input
                    type="text"
                    value={editing.material}
                    onChange={(e) => setEditing({ ...editing, material: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-xs"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-[#555555] block mb-1">
                    Default Front Sheet
                  </label>
                  <div className="grid grid-cols-2 border border-[#E5E5E0] rounded-[4px] overflow-hidden text-xs">
                    {(['acrylic', 'glass'] as FrontSheetOption[]).map((sh) => (
                      <button
                        key={sh}
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            sheet: sh,
                            slots: editing.slots.map((s) => ({ ...s, sheet: sh })),
                          })
                        }
                        className={`py-2 font-semibold capitalize ${
                          editing.sheet === sh
                            ? 'bg-[#171717] text-white'
                            : 'bg-white text-[#555555]'
                        }`}
                      >
                        {sh}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-medium text-[#555555] block mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={editing.description}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-[#555555] block">
                    Collection Thumbnail
                  </label>
                  <div className="flex items-center gap-2">
                    {editing.thumbnail && (
                      <img
                        src={editing.thumbnail}
                        alt="Thumb"
                        className="w-10 h-10 object-cover rounded border border-[#E5E5E0]"
                      />
                    )}
                    <label className="flex-1 py-2 px-3 bg-[#FAF9F6] border border-dashed border-[#B69A78] rounded text-center text-[11px] font-medium cursor-pointer inline-flex items-center justify-center gap-1">
                      <Upload size={12} />
                      <span>Upload Cover</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadThumbnail}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Quantity / Frame Lines Table (Works for Fixed Combos & Multi-Size Collections) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                    Frame Lines &amp; Quantities ({editingEcon.totalFramesCount} Total Frames)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const p = products[0];
                      if (!p) return;
                      setEditing({
                        ...editing,
                        slots: [
                          ...editing.slots,
                          {
                            id: `slot-${Date.now()}`,
                            productId: p.id,
                            label: p.name,
                            image:
                              p.thumbnail ||
                              'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500&auto=format&fit=crop&q=80',
                            sizeLabel: p.frameSize,
                            material: p.material,
                            sheet: editing.sheet,
                            quantity: 1,
                            xPct: 20,
                            yPct: 20,
                            widthPct: 18,
                            heightPct: 48,
                          },
                        ],
                      });
                    }}
                    className="px-3 py-1 bg-[#FAF9F6] border border-[#E5E5E0] hover:border-[#171717] rounded text-[11px] font-medium inline-flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Frame Line
                  </button>
                </div>

                <div className="border border-[#E5E5E0] rounded-[4px] overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-[#FAF9F6] border-b border-[#E5E5E0] text-[10px] uppercase text-[#777777]">
                        <th className="py-2 px-3">Label</th>
                        <th className="py-2 px-2">Linked Central Product</th>
                        <th className="py-2 px-2">Sheet</th>
                        <th className="py-2 px-2 text-center">Qty</th>
                        <th className="py-2 px-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE6]">
                      {editing.slots.map((slot) => (
                        <tr key={slot.id}>
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              value={slot.label}
                              onChange={(e) =>
                                setEditing({
                                  ...editing,
                                  slots: editing.slots.map((s) =>
                                    s.id === slot.id ? { ...s, label: e.target.value } : s
                                  ),
                                })
                              }
                              className="w-full px-2 py-1 border border-[#E5E5E0] rounded text-xs"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <select
                              value={slot.productId}
                              onChange={(e) => {
                                const p = products.find((pr) => pr.id === e.target.value);
                                if (!p) return;
                                setEditing({
                                  ...editing,
                                  slots: editing.slots.map((s) =>
                                    s.id === slot.id
                                      ? {
                                          ...s,
                                          productId: p.id,
                                          sizeLabel: p.frameSize,
                                          material: p.material,
                                        }
                                      : s
                                  ),
                                });
                              }}
                              className="w-full px-2 py-1 border border-[#E5E5E0] rounded text-xs bg-white"
                            >
                              {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.frameSize} • {p.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2">
                            <select
                              value={slot.sheet}
                              onChange={(e) =>
                                setEditing({
                                  ...editing,
                                  slots: editing.slots.map((s) =>
                                    s.id === slot.id
                                      ? { ...s, sheet: e.target.value as FrontSheetOption }
                                      : s
                                  ),
                                })
                              }
                              className="px-2 py-1 border border-[#E5E5E0] rounded text-xs bg-white"
                            >
                              <option value="acrylic">Acrylic</option>
                              <option value="glass">Glass</option>
                            </select>
                          </td>
                          <td className="py-2 px-2 text-center">
                            <input
                              type="number"
                              min={1}
                              value={slot.quantity}
                              onChange={(e) =>
                                setEditing({
                                  ...editing,
                                  slots: editing.slots.map((s) =>
                                    s.id === slot.id
                                      ? { ...s, quantity: Math.max(1, Number(e.target.value) || 1) }
                                      : s
                                  ),
                                })
                              }
                              className="w-16 px-2 py-1 border border-[#E5E5E0] rounded text-center font-semibold"
                            />
                          </td>
                          <td className="py-2 px-2 text-right">
                            {editing.slots.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditing({
                                    ...editing,
                                    slots: editing.slots.filter((s) => s.id !== slot.id),
                                  })
                                }
                                className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Visual Drag-and-Drop Wall Layout Editor */}
              {(editing.category === 'gallery-wall' ||
                editing.category === 'god-wall' ||
                editing.category === 'mini-frame') && (
                <div className="pt-2 border-t border-[#EFECE6]">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#171717] mb-3">
                    Visual Drag-and-Drop Wall Layout Editor
                  </h4>
                  <WallLayoutDragEditor
                    slots={editing.slots}
                    products={products}
                    defaultSheet={editing.sheet}
                    roomMockupImage={editing.roomMockupImage}
                    onChangeSlots={(nextSlots) => setEditing({ ...editing, slots: nextSlots })}
                    onChangeRoomMockup={(url) =>
                      setEditing({ ...editing, roomMockupImage: url })
                    }
                  />
                </div>
              )}
            </div>

            {/* RIGHT 4 COLS: Live Pricing Engine Integration & Publishing Controls */}
            <div className="xl:col-span-4 space-y-5">
              {/* Margin Alert Banner */}
              {editingEcon.marginBelowMinimum ? (
                <div className="p-3.5 bg-rose-50 border border-rose-300 rounded-[4px] flex items-start gap-2.5 text-xs text-rose-900">
                  <AlertTriangle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Margin Below {settings.minAcceptableMarginPct}%</p>
                    <p className="mt-0.5">
                      Current margin is <strong>{editingEcon.netProfitMarginPct}%</strong>. Safe recommended selling price:{' '}
                      <strong>₹{editingEcon.recommendedSafeSellingPrice}</strong>.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          sellingPrice: editingEcon.recommendedSafeSellingPrice,
                        })
                      }
                      className="mt-2 px-2.5 py-1 bg-rose-700 text-white text-[11px] font-semibold rounded"
                    >
                      Approve ₹{editingEcon.recommendedSafeSellingPrice} Price
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-[4px] flex items-center gap-2 text-xs text-emerald-900 font-medium">
                  <ShieldCheck size={16} className="text-emerald-700 shrink-0" />
                  <span>Profit Shield Passed ({editingEcon.netProfitMarginPct}% Net Margin)</span>
                </div>
              )}

              {/* Price & Publish Fields */}
              <div className="bg-[#FAF9F6] border border-[#E5E5E0] rounded-[4px] p-4 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase text-[#777777] block mb-1">
                      Original Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editing.originalPrice}
                      onChange={(e) =>
                        setEditing({ ...editing, originalPrice: Number(e.target.value) || 0 })
                      }
                      className="w-full px-2.5 py-2 border border-[#E5E5E0] bg-white rounded text-sm font-medium tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#777777] block mb-1">
                      Selling Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editing.sellingPrice}
                      onChange={(e) =>
                        setEditing({ ...editing, sellingPrice: Number(e.target.value) || 0 })
                      }
                      className="w-full px-2.5 py-2 border border-[#171717] bg-white rounded text-sm font-bold tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase text-[#777777] block mb-1">
                      Stock Qty
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editing.stockQty}
                      onChange={(e) =>
                        setEditing({ ...editing, stockQty: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full px-2.5 py-2 border border-[#E5E5E0] bg-white rounded text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#777777] block mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={editing.displayOrder}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          displayOrder: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full px-2.5 py-2 border border-[#E5E5E0] bg-white rounded text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <label className="inline-flex items-center gap-2 font-medium text-[#171717] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.published}
                      onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                    />
                    <span>Published on Storefront</span>
                  </label>
                  <label className="inline-flex items-center gap-2 font-medium text-[#171717] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.featuredOnHomepage}
                      onChange={(e) =>
                        setEditing({ ...editing, featuredOnHomepage: e.target.checked })
                      }
                    />
                    <span>Feature on Homepage</span>
                  </label>
                </div>
              </div>

              {/* Automatic Pricing Breakdown from Central Products */}
              <div className="bg-white border border-[#E5E5E0] rounded-[4px] divide-y divide-[#EFECE6] text-xs">
                <div className="px-3.5 py-2 bg-[#F5F3EF] font-semibold">
                  Central Cost &amp; Net Profit Engine
                </div>
                <div className="px-3.5 py-2 flex justify-between text-[#555555]">
                  <span>Raw Frame Cost</span>
                  <span className="tabular-nums">₹{editingEcon.totalRawCost}</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between text-[#555555]">
                  <span>MDF + Sheet + Poster + Other</span>
                  <span className="tabular-nums">
                    ₹
                    {(
                      editingEcon.totalMdfCost +
                      editingEcon.totalSheetCost +
                      editingEcon.totalPosterCost +
                      editingEcon.totalOtherCost
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="px-3.5 py-2 flex justify-between font-medium">
                  <span>Manufacturing Product Cost</span>
                  <span className="tabular-nums">₹{editingEcon.totalProductCost}</span>
                </div>
                <div className="px-3.5 py-2 flex justify-between text-[#555555]">
                  <span>Packing + Shipping</span>
                  <span className="tabular-nums">
                    ₹{(editingEcon.packagingCost + editingEcon.shippingCost).toFixed(2)}
                  </span>
                </div>
                <div className="px-3.5 py-2 flex justify-between text-[#555555]">
                  <span>Platform + RTO Reserve</span>
                  <span className="tabular-nums">
                    ₹{(editingEcon.platformCharges + editingEcon.rtoReserve).toFixed(2)}
                  </span>
                </div>
                <div className="px-3.5 py-2 flex justify-between bg-[#FAF9F6] font-semibold">
                  <span>Total Combo Cost</span>
                  <span className="tabular-nums">₹{editingEcon.totalComboCost}</span>
                </div>
                <div
                  className={`px-3.5 py-2.5 flex justify-between font-bold ${
                    editingEcon.netProfit > 0
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'bg-rose-50 text-rose-800'
                  }`}
                >
                  <span>Net Profit ({editingEcon.netProfitMarginPct}%)</span>
                  <span className="tabular-nums">₹{editingEcon.netProfit}</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* COLLECTIONS LIST TABLE */}
      <div className="bg-white border border-[#E5E5E0] rounded-[6px] overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[960px]">
          <thead>
            <tr className="bg-[#FAF9F6] border-b border-[#E5E5E0] text-[10px] uppercase tracking-wider text-[#777777]">
              <th className="py-3 px-4 font-semibold">Order</th>
              <th className="py-3 px-3 font-semibold">Collection / Combo</th>
              <th className="py-3 px-3 font-semibold">Category</th>
              <th className="py-3 px-3 font-semibold text-center">Frames</th>
              <th className="py-3 px-3 font-semibold text-right">Total Cost</th>
              <th className="py-3 px-3 font-semibold text-right">Selling</th>
              <th className="py-3 px-3 font-semibold text-right">Net Profit</th>
              <th className="py-3 px-3 font-semibold text-center">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Admin Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE6]">
            {visibleCollections.map((rec) => {
              const econ = evaluateCollectionEconomics(rec, products, settings);
              const catMeta = COLLECTION_CATEGORIES_META.find((c) => c.id === rec.category);
              return (
                <tr key={rec.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <span className="w-5 font-semibold text-[#777777]">#{rec.displayOrder}</span>
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(rec, -1)}
                        className="p-1 hover:bg-[#EFECE6] rounded"
                        title="Move Up"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(rec, 1)}
                        className="p-1 hover:bg-[#EFECE6] rounded"
                        title="Move Down"
                      >
                        <ArrowDown size={12} />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={rec.thumbnail || rec.slots[0]?.image}
                        alt={rec.name}
                        className="w-10 h-10 object-cover rounded-[2px] border border-[#E5E5E0] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#171717] truncate max-w-[220px]">
                          {rec.name}
                        </p>
                        <p className="text-[11px] text-[#777777]">
                          {rec.sheet.toUpperCase()} • Stock: {rec.stockQty}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#555555]">{catMeta?.shortLabel}</td>
                  <td className="py-3 px-3 text-center font-medium">{econ.totalFramesCount} Pcs</td>
                  <td className="py-3 px-3 text-right tabular-nums">₹{econ.totalComboCost}</td>
                  <td className="py-3 px-3 text-right font-semibold tabular-nums">
                    ₹{rec.sellingPrice}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">
                    <span
                      className={`font-semibold ${
                        econ.marginBelowMinimum ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      ₹{econ.netProfit} ({econ.netProfitMarginPct}%)
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(rec)}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold inline-flex items-center gap-1 ${
                          rec.published
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        {rec.published ? <Eye size={10} /> : <EyeOff size={10} />}
                        {rec.published ? 'Live' : 'Draft'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFeature(rec)}
                        title="Feature on Homepage"
                        className={`p-1 rounded ${
                          rec.featuredOnHomepage
                            ? 'text-amber-500 bg-amber-50'
                            : 'text-[#9A958E] hover:text-[#171717]'
                        }`}
                      >
                        <Star size={12} fill={rec.featuredOnHomepage ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(rec)}
                        className="p-1.5 hover:bg-[#EFECE6] rounded text-[#171717]"
                        title="Edit"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(rec)}
                        className="p-1.5 hover:bg-[#EFECE6] rounded text-[#555555]"
                        title="Duplicate"
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(rec)}
                        className="p-1.5 hover:bg-rose-50 rounded text-rose-600"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-semibold text-[#171717]">Delete Collection?</h3>
            <p className="text-xs text-[#555555]">
              Remove <strong>{deleteTarget.name}</strong> permanently? If it is live on the frontend, it will disappear immediately.
            </p>
            <div className="flex justify-end gap-2">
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
                  persistCollections(collections.filter((c) => c.id !== deleteTarget.id));
                  if (editing?.id === deleteTarget.id) setEditing(null);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 bg-rose-600 text-white text-xs font-semibold rounded-[4px]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollectionsManagerTab;
