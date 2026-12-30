import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Layers, PackageCheck, ShieldCheck, ShoppingBag } from 'lucide-react';
import { BeveledFrameShell } from '@/components/RealisticFrame';
import { useCart } from '@/context/CartContext';
import {
  COLLECTION_CATEGORIES_META,
  evaluateCollectionEconomics,
  useWalloraCollections,
} from '@/utils/collectionsStore';

const CollectionDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { collections, products, settings } = useWalloraCollections();
  const { addItem } = useCart();

  const [viewMode, setViewMode] = useState<'layout' | 'mockup'>('layout');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedToast, setAddedToast] = useState<boolean>(false);

  const collection = collections.find((c) => c.slug === slug || c.id === slug);

  if (!collection || (!collection.published && !collection.active)) {
    return (
      <div className="py-28 bg-[#F5F3EF] text-center px-4">
        <h1 className="text-3xl font-semibold text-[#171717] mb-3">Collection Not Found</h1>
        <p className="text-sm text-[#777777] mb-6">
          This collection may have been unpublished or moved.
        </p>
        <Link
          to="/"
          className="inline-block px-7 py-3 bg-[#171717] text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px]"
        >
          Back to WALLORA
        </Link>
      </div>
    );
  }

  const econ = evaluateCollectionEconomics(collection, products, settings);
  const catMeta = COLLECTION_CATEGORIES_META.find((c) => c.id === collection.category);
  const sizeBreakdownText = collection.slots
    .map((s) => `${s.quantity}× ${s.sizeLabel}`)
    .join(' + ');

  const handleAddCollection = () => {
    addItem(
      {
        id: collection.id,
        title: collection.name,
        slug: `collection/${collection.slug}`,
        category: catMeta?.title || 'WALLORA Collection',
        subcategory: `${econ.totalFramesCount} Frames • ${collection.sheet.toUpperCase()}`,
        tags: [collection.sheet, collection.material, sizeBreakdownText],
        image: collection.thumbnail || collection.slots[0]?.image || '',
        description: collection.description,
        paperQuality: `${collection.material} • ${
          collection.sheet === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'
        }`,
        rating: 4.9,
        reviews: 94,
      },
      `${econ.totalFramesCount} Frames (${sizeBreakdownText})`,
      true,
      collection.material,
      quantity,
      collection.sellingPrice,
      `${collection.sheet === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'} Collection`
    );
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2400);
  };

  return (
    <div className="bg-[#FFFFFF] text-[#171717] py-10 lg:py-16 border-b border-[#E9E5DF]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#777777] hover:text-[#171717] mb-8"
        >
          <ArrowLeft size={14} />
          <span>Back to Collections</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: Complete Wall Layout Preview & Room Mockup Toggle */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[16/11] bg-[#F5F3EF] border border-[#E9E5DF] rounded-[2px] relative overflow-hidden">
              {viewMode === 'mockup' && collection.roomMockupImage ? (
                <img
                  src={collection.roomMockupImage}
                  alt={collection.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full p-6 sm:p-10 relative">
                  {collection.category === 'mini-frame' ? (
                    <div className="w-full h-full flex items-center justify-center gap-4 sm:gap-6">
                      {collection.slots.slice(0, 3).map((slot) => (
                        <BeveledFrameShell
                          key={slot.id}
                          finish={collection.material}
                          thicknessPx={9}
                          showGlassReflection={true}
                          className="flex-1 aspect-[3/4] max-w-[210px]"
                          contentClassName="bg-white"
                        >
                          <img
                            src={slot.image}
                            alt={slot.label}
                            className="w-full h-full object-cover"
                          />
                        </BeveledFrameShell>
                      ))}
                    </div>
                  ) : (
                    <div className="relative w-full h-full">
                      {collection.slots.map((slot) => (
                        <BeveledFrameShell
                          key={slot.id}
                          finish={collection.material}
                          thicknessPx={7}
                          showGlassReflection={true}
                          style={{
                            position: 'absolute',
                            left: `${slot.xPct}%`,
                            top: `${slot.yPct}%`,
                            width: `${slot.widthPct}%`,
                            height: `${slot.heightPct}%`,
                          }}
                          contentClassName="bg-white relative"
                        >
                          <img
                            src={slot.image}
                            alt={slot.label}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[9px] font-semibold px-1.5 py-0.5 rounded-[2px]">
                            {slot.sizeLabel}
                          </span>
                        </BeveledFrameShell>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {collection.roomMockupImage && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('layout')}
                  className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] rounded-[2px] border ${
                    viewMode === 'layout'
                      ? 'bg-[#171717] text-white border-[#171717]'
                      : 'bg-white text-[#777777] border-[#E9E5DF]'
                  }`}
                >
                  Wall Layout View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('mockup')}
                  className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] rounded-[2px] border ${
                    viewMode === 'mockup'
                      ? 'bg-[#171717] text-white border-[#171717]'
                      : 'bg-white text-[#777777] border-[#E9E5DF]'
                  }`}
                >
                  Room Interior Preview
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: Individual Frame Breakdown, Material, Package Contents & Add to Cart */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
                {catMeta?.title} • {econ.totalFramesCount} Frames Complete Set
              </p>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#171717]">
                {collection.name}
              </h1>
              <p className="text-sm text-[#777777] font-light leading-relaxed">
                {collection.description}
              </p>
            </div>

            {/* Pricing Row */}
            <div className="flex items-baseline gap-3 pb-4 border-b border-[#E9E5DF]">
              <span className="text-3xl font-semibold text-[#171717] tabular-nums">
                ₹{collection.sellingPrice.toLocaleString('en-IN')}
              </span>
              {collection.originalPrice > collection.sellingPrice && (
                <>
                  <span className="text-base text-[#777777] line-through tabular-nums">
                    ₹{collection.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    Save ₹{(collection.originalPrice - collection.sellingPrice).toLocaleString('en-IN')}
                  </span>
                </>
              )}
            </div>

            {/* Key Specs */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-[#F5F3EF] rounded-[2px]">
                <span className="text-[10px] uppercase tracking-wider text-[#777777] block">
                  Total Frames
                </span>
                <span className="font-semibold text-[#171717] mt-0.5 block">
                  {econ.totalFramesCount} Pieces ({sizeBreakdownText})
                </span>
              </div>
              <div className="p-3 bg-[#F5F3EF] rounded-[2px]">
                <span className="text-[10px] uppercase tracking-wider text-[#777777] block">
                  Material &amp; Front
                </span>
                <span className="font-semibold text-[#171717] mt-0.5 block">
                  {collection.material} •{' '}
                  {collection.sheet === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'}
                </span>
              </div>
            </div>

            {/* Individual Frame Breakdown */}
            <div className="space-y-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#171717] flex items-center gap-1.5">
                <Layers size={14} className="text-[#B69A78]" />
                <span>Individual Frame Breakdown</span>
              </h2>
              <div className="border border-[#E9E5DF] rounded-[2px] divide-y divide-[#E9E5DF]">
                {collection.slots.map((slot) => (
                  <div key={slot.id} className="p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={slot.image}
                        alt={slot.label}
                        className="w-10 h-12 object-cover border border-black/15 rounded-[2px] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#171717] truncate">
                          {slot.label}
                        </p>
                        <p className="text-[11px] text-[#777777]">
                          Size: {slot.sizeLabel} •{' '}
                          {slot.sheet === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#171717] shrink-0">
                      Qty {slot.quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Package Contents */}
            <div className="bg-[#F5F3EF] p-4 rounded-[2px] space-y-2 text-xs">
              <p className="font-semibold uppercase tracking-[0.14em] text-[11px] text-[#171717] flex items-center gap-1.5">
                <PackageCheck size={14} className="text-[#B69A78]" />
                <span>What&apos;s Inside the Box</span>
              </p>
              <ul className="space-y-1 text-[#555555] font-light">
                <li className="flex items-center gap-1.5">
                  <ShieldCheck size={12} className="text-[#171717]" />
                  <span>{econ.totalFramesCount} Framed 300 GSM archival prints ready to hang</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <ShieldCheck size={12} className="text-[#171717]" />
                  <span>Pre-installed metal sawtooth wall hangers &amp; spacing guide</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <ShieldCheck size={12} className="text-[#171717]" />
                  <span>Multi-layer bubble wrap &amp; rigid corner protectors</span>
                </li>
              </ul>
            </div>

            {/* Quantity & Add CTA */}
            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center border border-[#E9E5DF] rounded-[2px]">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-3 text-sm font-semibold hover:bg-[#F5F3EF]"
                >
                  −
                </button>
                <span className="px-4 py-3 text-xs font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-3 text-sm font-semibold hover:bg-[#F5F3EF]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddCollection}
                className="flex-1 py-3.5 px-6 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors"
              >
                {addedToast ? <Check size={14} /> : <ShoppingBag size={14} />}
                <span>
                  {addedToast
                    ? 'Collection Added to Bag'
                    : `Add Set • ₹${(collection.sellingPrice * quantity).toLocaleString('en-IN')}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollectionDetailPage;
