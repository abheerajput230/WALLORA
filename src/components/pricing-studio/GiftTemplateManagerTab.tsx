import React, { useState, type ChangeEvent } from 'react';
import {
  Plus,
  Edit3,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Save,
  Check,
  Upload,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  Gift,
  Tags,
  Package,
} from 'lucide-react';
import type {
  GiftOccasionCategory,
  GiftPackagingOption,
  GiftPersonalizationFieldsConfig,
  GiftTemplateRecord,
} from '@/types/giftStudio';
import type { FramePricingProduct, FrontSheetOption, GlobalPricingSettings } from '@/types/pricingStudio';
import { evaluateGiftTemplateEconomics, useGiftStudio } from '@/utils/giftStudioStore';

interface GiftTemplateManagerTabProps {
  products: FramePricingProduct[];
  settings: GlobalPricingSettings;
}

const SIZE_CHOICES = ['A3', 'A4', 'A5', '6×8', '7×9', '8×12', '9×11', '9×13', '13×19', 'Custom'];

const FIELD_TOGGLE_LABELS: { key: keyof GiftPersonalizationFieldsConfig; label: string }[] = [
  { key: 'name', label: 'Recipient Name' },
  { key: 'coupleNames', label: 'Couple Names' },
  { key: 'birthdayDate', label: 'Birthday Date' },
  { key: 'anniversaryDate', label: 'Anniversary Date' },
  { key: 'shortWishes', label: 'Short Wish Headline' },
  { key: 'customMessage', label: 'Custom Message' },
  { key: 'photoUpload', label: 'Customer Photo Upload' },
  { key: 'designVariation', label: 'Design Variations' },
];

function createEmptyTemplate(
  categories: GiftOccasionCategory[],
  products: FramePricingProduct[]
): GiftTemplateRecord {
  const now = new Date().toISOString();
  const baseProd = products[0];
  return {
    id: `tpl-${Date.now()}`,
    slug: `custom-gift-template-${Date.now()}`,
    name: 'New Personalized Gift Template',
    categoryId: categories[0]?.id || 'occ-birthday',
    description: 'Editable celebration gift frame template.',
    previewImage:
      baseProd?.thumbnail ||
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=700&auto=format&fit=crop&q=80',
    additionalPreviews: [],
    linkedProductId: baseProd?.id || '',
    availableSizes: ['9×13', '9×11', '13×19', 'A3'],
    material: baseProd?.material || 'Matte Black Engineered Wood',
    enableAcrylic: true,
    enableGlass: true,
    defaultSheet: 'acrylic',
    baseSellingPrice: 449,
    discountedPrice: 349,
    customPrintingSurcharge: 35,
    stockQty: 25,
    active: true,
    published: false,
    featured: false,
    enabledFields: {
      name: true,
      coupleNames: false,
      birthdayDate: false,
      anniversaryDate: false,
      customMessage: true,
      shortWishes: true,
      photoUpload: true,
      designVariation: true,
    },
    designVariations: [
      { id: 'v-ivory', name: 'Warm Ivory Matte', accentHex: '#F5F3EF' },
      { id: 'v-noir', name: 'Matte Black Signature', accentHex: '#171717' },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export const GiftTemplateManagerTab: React.FC<GiftTemplateManagerTabProps> = ({
  products,
  settings,
}) => {
  const {
    categories,
    templates,
    packagingOptions,
    persistCategories,
    persistTemplates,
    persistPackaging,
    resetDefaults,
  } = useGiftStudio();

  const [subTab, setSubTab] = useState<'templates' | 'categories' | 'packaging'>('templates');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [editing, setEditing] = useState<GiftTemplateRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GiftTemplateRecord | null>(null);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  // New Category form state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const filteredTemplates = templates.filter(
    (t) => catFilter === 'all' || t.categoryId === catFilter
  );

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const cleanSlug =
      editing.slug.trim() ||
      editing.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const nextRec: GiftTemplateRecord = {
      ...editing,
      slug: cleanSlug,
      updatedAt: new Date().toISOString(),
    };
    const exists = templates.some((t) => t.id === nextRec.id);
    const updated = exists
      ? templates.map((t) => (t.id === nextRec.id ? nextRec : t))
      : [nextRec, ...templates];
    persistTemplates(updated);
    setEditing(nextRec);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleUploadPreview = (e: ChangeEvent<HTMLInputElement>, isAdditional = false) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (isAdditional) {
          setEditing({
            ...editing,
            additionalPreviews: [...editing.additionalPreviews, reader.result],
          });
        } else {
          setEditing({ ...editing, previewImage: reader.result });
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDuplicateTemplate = (tpl: GiftTemplateRecord) => {
    const now = new Date().toISOString();
    const copy: GiftTemplateRecord = {
      ...tpl,
      id: `tpl-${Date.now()}`,
      slug: `${tpl.slug}-copy-${Math.floor(Math.random() * 99)}`,
      name: `${tpl.name} (Copy)`,
      published: false,
      createdAt: now,
      updatedAt: now,
    };
    persistTemplates([copy, ...templates]);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const slug = newCatName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const created: GiftOccasionCategory = {
      id: `occ-${Date.now()}`,
      name: newCatName.trim(),
      slug,
      description: newCatDesc.trim() || `Personalized ${newCatName.trim()} photo frames & prints.`,
      coverImage:
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=700&auto=format&fit=crop&q=80',
      featuredOnHomepage: true,
      active: true,
      displayOrder: categories.length + 1,
    };
    persistCategories([...categories, created]);
    setNewCatName('');
    setNewCatDesc('');
  };

  const editingEcon = editing
    ? evaluateGiftTemplateEconomics(editing, products, settings)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
            WALLORA Gift Template Manager
          </h2>
          <p className="text-xs sm:text-sm text-[#777777]">
            Manage reusable personalized templates, 15+ occasion categories, enabled customer fields, and special gift packaging.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetDefaults}
            className="px-3.5 py-2 bg-white border border-[#E5E5E0] hover:border-[#171717] text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
          >
            <RotateCcw size={13} />
            <span>Reset Gift Studio</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('templates');
              setEditing(createEmptyTemplate(categories, products));
            }}
            className="px-4 py-2 bg-[#171717] hover:bg-black text-white text-xs font-semibold rounded-[4px] inline-flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>New Gift Template</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5E5E0] pb-3">
        {[
          { id: 'templates', label: `Gift Templates (${templates.length})`, icon: Gift },
          { id: 'categories', label: `Occasion Categories (${categories.length})`, icon: Tags },
          { id: 'packaging', label: `Special Packaging (${packagingOptions.length})`, icon: Package },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as never)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-[4px] border inline-flex items-center gap-1.5 ${
                active
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-[#555555] border-[#E5E5E0] hover:border-[#171717]'
              }`}
            >
              <Icon size={13} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: TEMPLATES */}
      {subTab === 'templates' && (
        <div className="space-y-6">
          {/* Template Editor */}
          {editing && editingEcon && (
            <form
              onSubmit={handleSaveTemplate}
              className="bg-white border-2 border-[#171717] rounded-[6px] p-5 sm:p-6 space-y-6 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFECE6] pb-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B69A78]">
                    Reusable Design Template Editor
                  </span>
                  <h3 className="text-lg font-semibold text-[#171717]">{editing.name}</h3>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="px-3.5 py-2 border border-[#E5E5E0] text-xs font-medium rounded-[4px]"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] inline-flex items-center gap-1.5"
                  >
                    {savedToast ? (
                      <Check size={14} className="text-emerald-400" />
                    ) : (
                      <Save size={14} />
                    )}
                    <span>{savedToast ? 'Saved Template!' : 'Save Template'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Left 8 Cols */}
                <div className="xl:col-span-8 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-medium text-[#555555] block mb-1">
                        Template Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={editing.name}
                        onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                        className="w-full px-3 py-2 border border-[#E5E5E0] rounded text-xs font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-[#555555] block mb-1">
                        Occasion Category
                      </label>
                      <select
                        value={editing.categoryId}
                        onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                        className="w-full px-3 py-2 border border-[#E5E5E0] rounded text-xs bg-white"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-medium text-[#555555] block mb-1">
                        Template Description
                      </label>
                      <textarea
                        rows={2}
                        value={editing.description}
                        onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                        className="w-full px-3 py-2 border border-[#E5E5E0] rounded text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-medium text-[#555555] block mb-1">
                        Linked Central Base Frame SKU (for Costing)
                      </label>
                      <select
                        value={editing.linkedProductId}
                        onChange={(e) => {
                          const p = products.find((pr) => pr.id === e.target.value);
                          setEditing({
                            ...editing,
                            linkedProductId: e.target.value,
                            material: p?.material || editing.material,
                          });
                        }}
                        className="w-full px-3 py-2 border border-[#E5E5E0] rounded text-xs bg-white"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.sku} — {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-medium text-[#555555] block mb-1">
                        Frame Material Label
                      </label>
                      <input
                        type="text"
                        value={editing.material}
                        onChange={(e) => setEditing({ ...editing, material: e.target.value })}
                        className="w-full px-3 py-2 border border-[#E5E5E0] rounded text-xs"
                      />
                    </div>
                  </div>

                  {/* Available Frame Sizes & Front Sheet Options */}
                  <div className="space-y-3 border-t border-[#EFECE6] pt-4">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[#171717] block">
                      Available Frame Sizes
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {SIZE_CHOICES.map((sz) => {
                        const checked = editing.availableSizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => {
                              const nextSizes = checked
                                ? editing.availableSizes.filter((s) => s !== sz)
                                : [...editing.availableSizes, sz];
                              if (nextSizes.length > 0) {
                                setEditing({ ...editing, availableSizes: nextSizes });
                              }
                            }}
                            className={`px-2.5 py-1 text-xs rounded border ${
                              checked
                                ? 'bg-[#171717] text-white border-[#171717]'
                                : 'bg-[#FAF9F6] text-[#555555] border-[#E5E5E0]'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-4 pt-1 text-xs">
                      <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editing.enableAcrylic}
                          onChange={(e) =>
                            setEditing({ ...editing, enableAcrylic: e.target.checked })
                          }
                        />
                        <span>Enable Acrylic Sheet</span>
                      </label>
                      <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editing.enableGlass}
                          onChange={(e) =>
                            setEditing({ ...editing, enableGlass: e.target.checked })
                          }
                        />
                        <span>Enable Clear Glass</span>
                      </label>
                    </div>
                  </div>

                  {/* Personalization Fields Configurator */}
                  <div className="space-y-3 border-t border-[#EFECE6] pt-4">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[#171717] block">
                      Enabled Customer Personalization Inputs (Shown on Gift Details Page)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      {FIELD_TOGGLE_LABELS.map((item) => (
                        <label
                          key={item.key}
                          className="p-2.5 bg-[#FAF9F6] border border-[#E5E5E0] rounded flex items-center gap-2 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={editing.enabledFields[item.key]}
                            onChange={(e) =>
                              setEditing({
                                ...editing,
                                enabledFields: {
                                  ...editing.enabledFields,
                                  [item.key]: e.target.checked,
                                },
                              })
                            }
                          />
                          <span className="truncate">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Design Preview Images */}
                  <div className="space-y-3 border-t border-[#EFECE6] pt-4 text-xs">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-[#171717] block">
                      Template Preview &amp; Additional Design Previews
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <img
                        src={editing.previewImage}
                        alt="Primary preview"
                        className="w-16 h-20 object-cover rounded border border-[#171717]"
                      />
                      {editing.additionalPreviews.map((img, i) => (
                        <div key={i} className="relative">
                          <img
                            src={img}
                            alt={`Extra ${i + 1}`}
                            className="w-16 h-20 object-cover rounded border border-[#E5E5E0]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                additionalPreviews: editing.additionalPreviews.filter(
                                  (_, idx) => idx !== i
                                ),
                              })
                            }
                            className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full w-4 h-4 text-[10px] leading-none"
                          >
                            ×
                          </button>
                        </div>
                      ))}

                      <label className="px-3 py-2 bg-[#FAF9F6] border border-dashed border-[#B69A78] rounded cursor-pointer inline-flex items-center gap-1.5">
                        <Upload size={13} />
                        <span>Upload Main Design</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadPreview(e, false)}
                          className="sr-only"
                        />
                      </label>
                      <label className="px-3 py-2 bg-white border border-[#E5E5E0] rounded cursor-pointer inline-flex items-center gap-1.5">
                        <Plus size={13} />
                        <span>Add Extra Preview</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadPreview(e, true)}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Right 4 Cols: Pricing Integration & Publishing */}
                <div className="xl:col-span-4 space-y-4">
                  {editingEcon.isBelowMinMargin ? (
                    <div className="p-3.5 bg-rose-50 border border-rose-300 rounded flex items-start gap-2 text-xs text-rose-900">
                      <AlertTriangle size={15} className="text-rose-600 shrink-0 mt-0.5" />
                      <span>
                        Net profit margin ({editingEcon.profitMarginPct}%) is below your{' '}
                        {settings.minAcceptableMarginPct}% threshold.
                      </span>
                    </div>
                  ) : (
                    <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded flex items-center gap-2 text-xs text-emerald-900 font-medium">
                      <ShieldCheck size={15} className="text-emerald-700 shrink-0" />
                      <span>Healthy Gift Margin ({editingEcon.profitMarginPct}%)</span>
                    </div>
                  )}

                  <div className="bg-[#FAF9F6] border border-[#E5E5E0] rounded p-4 space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] uppercase text-[#777777] block mb-1">
                          Base MRP (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editing.baseSellingPrice}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              baseSellingPrice: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2.5 py-2 border border-[#E5E5E0] bg-white rounded font-medium tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase text-[#777777] block mb-1">
                          Selling Price (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editing.discountedPrice}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              discountedPrice: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2.5 py-2 border border-[#171717] bg-white rounded font-bold tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] uppercase text-[#777777] block mb-1">
                          Custom Print Surcharge
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editing.customPrintingSurcharge}
                          onChange={(e) =>
                            setEditing({
                              ...editing,
                              customPrintingSurcharge: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2.5 py-2 border border-[#E5E5E0] bg-white rounded tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase text-[#777777] block mb-1">
                          Stock Qty
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={editing.stockQty}
                          onChange={(e) =>
                            setEditing({ ...editing, stockQty: Number(e.target.value) || 0 })
                          }
                          className="w-full px-2.5 py-2 border border-[#E5E5E0] bg-white rounded tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editing.published}
                          onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                        />
                        <span>Publish on Gift Studio Storefront</span>
                      </label>
                      <label className="inline-flex items-center gap-2 font-medium cursor-pointer block">
                        <input
                          type="checkbox"
                          checked={editing.active}
                          onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                        />
                        <span>Active</span>
                      </label>
                      <label className="inline-flex items-center gap-2 font-medium cursor-pointer block">
                        <input
                          type="checkbox"
                          checked={editing.featured}
                          onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                        />
                        <span>Featured Gift Template</span>
                      </label>
                    </div>
                  </div>

                  {/* Gift Costing Breakdown */}
                  <div className="bg-white border border-[#E5E5E0] rounded divide-y divide-[#EFECE6] text-xs">
                    <div className="px-3.5 py-2 bg-[#F5F3EF] font-semibold">
                      Central Gift Cost Breakdown
                    </div>
                    <div className="px-3.5 py-2 flex justify-between text-[#555555]">
                      <span>Raw + MDF + Sheet + Poster</span>
                      <span className="tabular-nums">
                        ₹
                        {(
                          editingEcon.rawFrameCost +
                          editingEcon.mdfCost +
                          editingEcon.sheetCost +
                          editingEcon.posterPrintingCost
                        ).toFixed(2)}
                      </span>
                    </div>
                    <div className="px-3.5 py-2 flex justify-between text-[#555555]">
                      <span>Custom Print Surcharge</span>
                      <span className="tabular-nums">₹{editingEcon.customPrintingSurcharge}</span>
                    </div>
                    <div className="px-3.5 py-2 flex justify-between text-[#555555]">
                      <span>Packing + Ship + Platform Fees</span>
                      <span className="tabular-nums">
                        ₹
                        {(
                          editingEcon.packagingCost +
                          editingEcon.shippingCost +
                          editingEcon.platformFees
                        ).toFixed(2)}
                      </span>
                    </div>
                    <div className="px-3.5 py-2 flex justify-between font-semibold bg-[#FAF9F6]">
                      <span>Total Cost</span>
                      <span className="tabular-nums">₹{editingEcon.totalProductCost}</span>
                    </div>
                    <div className="px-3.5 py-2.5 flex justify-between font-bold bg-emerald-50 text-emerald-900">
                      <span>Net Profit ({editingEcon.profitMarginPct}%)</span>
                      <span className="tabular-nums">₹{editingEcon.netProfit}</span>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Category filter */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCatFilter('all')}
              className={`px-3 py-1 rounded text-xs border ${
                catFilter === 'all'
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white border-[#E5E5E0] text-[#555555]'
              }`}
            >
              All Categories ({templates.length})
            </button>
            {categories.map((cat) => {
              const cnt = templates.filter((t) => t.categoryId === cat.id).length;
              if (cnt === 0 && catFilter !== cat.id) return null;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCatFilter(cat.id)}
                  className={`px-3 py-1 rounded text-xs border ${
                    catFilter === cat.id
                      ? 'bg-[#171717] text-white border-[#171717]'
                      : 'bg-white border-[#E5E5E0] text-[#555555]'
                  }`}
                >
                  {cat.name} ({cnt})
                </button>
              );
            })}
          </div>

          {/* Templates Table */}
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[860px]">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E5E5E0] text-[10px] uppercase text-[#777777]">
                  <th className="py-3 px-4">Template</th>
                  <th className="py-3 px-3">Occasion</th>
                  <th className="py-3 px-3">Sizes</th>
                  <th className="py-3 px-3 text-right">Total Cost</th>
                  <th className="py-3 px-3 text-right">Selling</th>
                  <th className="py-3 px-3 text-right">Net Profit</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {filteredTemplates.map((tpl) => {
                  const cat = categories.find((c) => c.id === tpl.categoryId);
                  const econ = evaluateGiftTemplateEconomics(tpl, products, settings);
                  return (
                    <tr key={tpl.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={tpl.previewImage}
                            alt={tpl.name}
                            className="w-10 h-12 object-cover rounded border border-[#E5E5E0] shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-[#171717]">{tpl.name}</p>
                            <p className="text-[11px] text-[#777777]">Stock: {tpl.stockQty}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-[#555555]">{cat?.name || 'Special'}</td>
                      <td className="py-3 px-3 text-[#555555]">{tpl.availableSizes.join(', ')}</td>
                      <td className="py-3 px-3 text-right tabular-nums">
                        ₹{econ.totalProductCost}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold tabular-nums">
                        ₹{econ.effectiveSellingPrice}
                      </td>
                      <td className="py-3 px-3 text-right tabular-nums">
                        <span
                          className={`font-semibold ${
                            econ.isBelowMinMargin ? 'text-rose-600' : 'text-emerald-700'
                          }`}
                        >
                          ₹{econ.netProfit} ({econ.profitMarginPct}%)
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              persistTemplates(
                                templates.map((t) =>
                                  t.id === tpl.id ? { ...t, published: !t.published } : t
                                )
                              )
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold inline-flex items-center gap-1 ${
                              tpl.published
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-neutral-200 text-neutral-700'
                            }`}
                          >
                            {tpl.published ? <Eye size={10} /> : <EyeOff size={10} />}
                            {tpl.published ? 'Live' : 'Draft'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              persistTemplates(
                                templates.map((t) =>
                                  t.id === tpl.id ? { ...t, featured: !t.featured } : t
                                )
                              )
                            }
                            className={`p-1 rounded ${
                              tpl.featured ? 'text-amber-500 bg-amber-50' : 'text-[#9A958E]'
                            }`}
                          >
                            <Star size={12} fill={tpl.featured ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(tpl)}
                            className="p-1.5 hover:bg-[#EFECE6] rounded"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateTemplate(tpl)}
                            className="p-1.5 hover:bg-[#EFECE6] rounded text-[#555555]"
                          >
                            <Copy size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tpl)}
                            className="p-1.5 hover:bg-rose-50 rounded text-rose-600"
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
        </div>
      )}

      {/* SUB-TAB 2: OCCASION CATEGORIES */}
      {subTab === 'categories' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddCategory}
            className="bg-white border border-[#E5E5E0] rounded-[6px] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="text-[11px] font-medium text-[#555555] block mb-1">
                Add New Occasion Category *
              </label>
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Retirement Gifts"
                className="w-full px-3 py-2 border border-[#E5E5E0] rounded text-xs"
              />
            </div>
            <div className="sm:col-span-6">
              <label className="text-[11px] font-medium text-[#555555] block mb-1">
                Subtitle / Description
              </label>
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Short category subtitle"
                className="w-full px-3 py-2 border border-[#E5E5E0] rounded text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2 bg-[#171717] text-white text-xs font-semibold rounded"
              >
                + Add Category
              </button>
            </div>
          </form>

          <div className="bg-white border border-[#E5E5E0] rounded-[6px] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#E5E5E0] text-[10px] uppercase text-[#777777]">
                  <th className="py-3 px-4">Occasion Category</th>
                  <th className="py-3 px-3">Templates</th>
                  <th className="py-3 px-3 text-center">Homepage Featured</th>
                  <th className="py-3 px-4 text-center">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {categories.map((cat) => {
                  const cnt = templates.filter((t) => t.categoryId === cat.id).length;
                  return (
                    <tr key={cat.id}>
                      <td className="py-2.5 px-4">
                        <p className="font-semibold text-[#171717]">{cat.name}</p>
                        <p className="text-[11px] text-[#777777]">{cat.description}</p>
                      </td>
                      <td className="py-2.5 px-3 font-medium">{cnt}</td>
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={cat.featuredOnHomepage}
                          onChange={(e) =>
                            persistCategories(
                              categories.map((c) =>
                                c.id === cat.id
                                  ? { ...c, featuredOnHomepage: e.target.checked }
                                  : c
                              )
                            )
                          }
                        />
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={cat.active}
                          onChange={(e) =>
                            persistCategories(
                              categories.map((c) =>
                                c.id === cat.id ? { ...c, active: e.target.checked } : c
                              )
                            )
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: SPECIAL GIFT PACKAGING */}
      {subTab === 'packaging' && (
        <div className="bg-white border border-[#E5E5E0] rounded-[6px] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E5E5E0] text-[10px] uppercase text-[#777777]">
                <th className="py-3 px-4">Packaging Option</th>
                <th className="py-3 px-3 text-right">Internal Cost (₹)</th>
                <th className="py-3 px-3 text-right">Customer Add-on Price (₹)</th>
                <th className="py-3 px-4 text-center">Enabled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {packagingOptions.map((pkg: GiftPackagingOption) => (
                <tr key={pkg.id}>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#171717]">{pkg.name}</p>
                    <p className="text-[11px] text-[#777777]">{pkg.description}</p>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={pkg.internalCost}
                      onChange={(e) =>
                        persistPackaging(
                          packagingOptions.map((p) =>
                            p.id === pkg.id
                              ? { ...p, internalCost: Math.max(0, Number(e.target.value) || 0) }
                              : p
                          )
                        )
                      }
                      className="w-24 px-2.5 py-1.5 border border-[#E5E5E0] rounded text-right tabular-nums"
                    />
                  </td>
                  <td className="py-3 px-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={pkg.customerPrice}
                      onChange={(e) =>
                        persistPackaging(
                          packagingOptions.map((p) =>
                            p.id === pkg.id
                              ? { ...p, customerPrice: Math.max(0, Number(e.target.value) || 0) }
                              : p
                          )
                        )
                      }
                      className="w-24 px-2.5 py-1.5 border border-[#171717] rounded text-right font-semibold tabular-nums"
                    />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      checked={pkg.active}
                      onChange={(e) =>
                        persistPackaging(
                          packagingOptions.map((p) =>
                            p.id === pkg.id ? { ...p, active: e.target.checked } : p
                          )
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Template Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-semibold text-[#171717]">Delete Gift Template?</h3>
            <p className="text-xs text-[#555555]">
              Permanently remove reusable template <strong>{deleteTarget.name}</strong>?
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
                  persistTemplates(templates.filter((t) => t.id !== deleteTarget.id));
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

export default GiftTemplateManagerTab;
