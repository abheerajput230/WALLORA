import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ArrowUpRight, Layers, ShoppingBag } from 'lucide-react';
import { BeveledFrameShell } from '@/components/RealisticFrame';
import { useCart } from '@/context/CartContext';
import type { CollectionCategory, WalloraCollectionRecord } from '@/types/pricingStudio';
import {
  COLLECTION_CATEGORIES_META,
  evaluateCollectionEconomics,
  useWalloraCollections,
} from '@/utils/collectionsStore';

const CollectionVisualStage: React.FC<{ rec: WalloraCollectionRecord }> = ({ rec }) => {
  // Mini Frame: always display all 3 frames together side-by-side inside black frames
  if (rec.category === 'mini-frame') {
    const three = rec.slots.slice(0, 3);
    return (
      <div className="w-full h-full bg-[#F5F3EF] p-5 sm:p-6 flex items-center justify-center gap-2.5 sm:gap-3.5">
        {three.map((slot) => (
          <BeveledFrameShell
            key={slot.id}
            finish={rec.material}
            thicknessPx={7}
            showGlassReflection={true}
            className="flex-1 aspect-[3/4]"
            contentClassName="bg-white"
          >
            <img
              src={slot.image}
              alt={slot.label}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </BeveledFrameShell>
        ))}
      </div>
    );
  }

  // God Wall & Gallery Wall: render the complete wall arrangement using admin-saved coordinates
  if (rec.category === 'god-wall' || rec.category === 'gallery-wall') {
    return (
      <div className="w-full h-full bg-[#F5F3EF] relative overflow-hidden">
        {rec.roomMockupImage && (
          <img
            src={rec.roomMockupImage}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
          />
        )}
        <div className="absolute inset-3 sm:inset-4">
          {rec.slots.map((slot) => (
            <BeveledFrameShell
              key={slot.id}
              finish={rec.material}
              thicknessPx={5}
              showGlassReflection={true}
              style={{
                position: 'absolute',
                left: `${slot.xPct}%`,
                top: `${slot.yPct}%`,
                width: `${slot.widthPct}%`,
                height: `${slot.heightPct}%`,
              }}
              contentClassName="bg-white"
            >
              <img
                src={slot.image}
                alt={slot.label}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </BeveledFrameShell>
          ))}
        </div>
      </div>
    );
  }

  // Custom Quantity & Admin Special Combos: crisp cover photo with visual qty badges
  return (
    <div className="w-full h-full bg-[#F5F3EF] relative overflow-hidden">
      <img
        src={rec.thumbnail || rec.roomMockupImage || rec.slots[0]?.image}
        alt={rec.name}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(23,23,23,0) 58%, rgba(23,23,23,0.55) 100%)',
        }}
      />
      <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
        {rec.slots.map((s) => (
          <span
            key={s.id}
            className="px-2 py-0.5 bg-white/95 text-[#171717] text-[10px] font-semibold rounded-[2px]"
          >
            {s.quantity}× {s.sizeLabel}
          </span>
        ))}
      </div>
    </div>
  );
};

export const DynamicCollectionsSection: React.FC<{ compactHome?: boolean }> = ({
  compactHome = false,
}) => {
  const { collections, products, settings } = useWalloraCollections();
  const { addItem } = useCart();

  const [selectedCat, setSelectedCat] = useState<'all' | CollectionCategory>('all');
  const [addedId, setAddedId] = useState<string | null>(null);

  // Show ONLY published & active collections sorted by displayOrder
  const liveCollections = [...collections]
    .filter((c) => c.published && c.active)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  if (liveCollections.length === 0) return null;

  const homeFeatured = liveCollections.filter((c) => c.featuredOnHomepage);
  const baseHomeList = homeFeatured.length > 0 ? homeFeatured : liveCollections;

  const filtered = compactHome
    ? baseHomeList.slice(0, 3)
    : selectedCat === 'all'
      ? liveCollections
      : liveCollections.filter((c) => c.category === selectedCat);

  const handleQuickAddCollection = (e: React.MouseEvent, rec: WalloraCollectionRecord) => {
    e.preventDefault();
    e.stopPropagation();
    const econ = evaluateCollectionEconomics(rec, products, settings);
    const sizeSummary = rec.slots.map((s) => `${s.quantity}× ${s.sizeLabel}`).join(' + ');

    addItem(
      {
        id: rec.id,
        title: rec.name,
        slug: `collection/${rec.slug}`,
        category:
          COLLECTION_CATEGORIES_META.find((m) => m.id === rec.category)?.title ||
          'WALLORA Collection',
        subcategory: `${econ.totalFramesCount} Frames • ${rec.sheet.toUpperCase()}`,
        tags: [rec.sheet, rec.material, sizeSummary],
        image: rec.thumbnail || rec.slots[0]?.image || '',
        description: rec.description,
        paperQuality: `${rec.material} • ${
          rec.sheet === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'
        }`,
        rating: 4.9,
        reviews: 84,
      },
      `${econ.totalFramesCount} Frames (${sizeSummary})`,
      true,
      rec.material,
      1,
      rec.sellingPrice,
      `${rec.sheet === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'} Collection`
    );
    setAddedId(rec.id);
    setTimeout(() => setAddedId(null), 2000);
  };

  return (
    <section
      id="curated-collections"
      className="py-12 lg:py-16 bg-[#FFFFFF] border-b border-[#E9E5DF]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
              Wall Combos
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#171717]">
              Ready-Made Wall Combos.
            </h2>
            <p className="text-sm sm:text-base text-[#777777] font-light">
              Ready-made frame combinations for your walls — mini trios, devotional sets, and full gallery collages.
            </p>
          </div>

          {compactHome ? (
            <Link
              to="/gallery-walls"
              className="px-6 py-3 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] inline-flex items-center gap-2 shrink-0 self-start lg:self-auto transition-colors"
            >
              <span>Explore Combos</span>
              <ArrowUpRight size={14} />
            </Link>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCat('all')}
                className={`px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] rounded-[2px] border transition-colors ${
                  selectedCat === 'all'
                    ? 'bg-[#171717] text-white border-[#171717]'
                    : 'bg-white text-[#777777] border-[#E9E5DF] hover:border-[#171717] hover:text-[#171717]'
                }`}
              >
                All ({liveCollections.length})
              </button>
              {COLLECTION_CATEGORIES_META.map((cat) => {
                const cnt = liveCollections.filter((c) => c.category === cat.id).length;
                if (cnt === 0) return null;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCat(cat.id)}
                    className={`px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] rounded-[2px] border transition-colors ${
                      selectedCat === cat.id
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-white text-[#777777] border-[#E9E5DF] hover:border-[#171717] hover:text-[#171717]'
                    }`}
                  >
                    {cat.shortLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Published Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
          {filtered.map((rec) => {
            const econ = evaluateCollectionEconomics(rec, products, settings);
            const sizeSummary = rec.slots.map((s) => `${s.quantity}× ${s.sizeLabel}`).join(' • ');
            const catMeta = COLLECTION_CATEGORIES_META.find((c) => c.id === rec.category);
            const isAdded = addedId === rec.id;

            return (
              <div
                key={rec.id}
                className="group flex flex-col border border-[#E9E5DF] bg-white rounded-[2px] overflow-hidden hover:border-[#171717]/40 transition-colors"
              >
                <Link
                  to={`/collection/${rec.slug}`}
                  className="relative aspect-[4/3] block overflow-hidden border-b border-[#E9E5DF]"
                >
                  <CollectionVisualStage rec={rec} />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 bg-[#171717] text-white text-[10px] font-medium uppercase tracking-[0.14em] rounded-[2px]">
                      {econ.totalFramesCount} Frames
                    </span>
                    {rec.featuredOnHomepage && (
                      <span className="px-2 py-1 bg-[#B69A78] text-[#111111] text-[10px] font-semibold uppercase tracking-[0.14em] rounded-[2px]">
                        Featured
                      </span>
                    )}
                  </div>
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#B69A78]">
                      {catMeta?.shortLabel} • {rec.sheet === 'acrylic' ? 'Acrylic' : 'Clear Glass'}
                    </p>
                    <Link to={`/collection/${rec.slug}`} className="block">
                      <h3 className="text-lg font-semibold text-[#171717] group-hover:text-[#B69A78] transition-colors leading-snug">
                        {rec.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-[#777777] flex items-center gap-1.5">
                      <Layers size={12} className="text-[#B69A78] shrink-0" />
                      <span className="truncate">{sizeSummary}</span>
                    </p>
                    <p className="text-[11px] text-[#777777] font-light">{rec.material}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E9E5DF] space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-semibold text-[#171717] tabular-nums">
                          ₹{rec.sellingPrice.toLocaleString('en-IN')}
                        </span>
                        {rec.originalPrice > rec.sellingPrice && (
                          <span className="text-xs text-[#777777] line-through tabular-nums">
                            ₹{rec.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-emerald-700">
                        {rec.stockQty > 0 ? 'In Stock' : 'Made to Order'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        to={`/collection/${rec.slug}`}
                        className="py-2.5 px-3 border border-[#E9E5DF] hover:border-[#171717] text-[#171717] text-[11px] font-medium uppercase tracking-[0.14em] rounded-[2px] inline-flex items-center justify-center gap-1 transition-colors"
                      >
                        <span>View Details</span>
                        <ArrowUpRight size={13} />
                      </Link>
                      <button
                        type="button"
                        onClick={(e) => handleQuickAddCollection(e, rec)}
                        className="py-2.5 px-3 bg-[#171717] hover:bg-black text-white text-[11px] font-medium uppercase tracking-[0.14em] rounded-[2px] inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        {isAdded ? <Check size={13} /> : <ShoppingBag size={13} />}
                        <span>{isAdded ? 'Added' : 'Add Set'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default DynamicCollectionsSection;
