import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Check, Sparkles } from 'lucide-react';
import FrameAssetMockup from '@/components/FrameAssetMockup';
import { getThemedRawPosters } from '@/data/rawPosters';
import {
  WALLORA_FRAME_DESIGNS,
  getFrameDesignById,
  type FrameDesignId,
} from '@/data/frameDesigns';
import { useCart } from '@/context/CartContext';

interface ThemeTab {
  id: string;
  label: string;
  shortLabel: string;
  matchKey: string;
  subtitle: string;
  shopQuery: string;
}

const THEME_TABS: ThemeTab[] = [
  {
    id: 'gods',
    label: 'Gods & Devotional',
    shortLabel: 'Gods & Bhakti',
    matchKey: 'Gods & Devotional',
    subtitle: 'Krishna, Shiva, Ganesha, Hanuman, Rama & Serene Buddha Fine Prints',
    shopQuery: 'Gods & Devotional',
  },
  {
    id: 'cars',
    label: 'Cars & Supercars',
    shortLabel: 'Cars',
    matchKey: 'Cars & Garage',
    subtitle: 'Porsche 911, BMW M3, Rolls Royce & Classic Collector Editions',
    shopQuery: 'Cars & Garage',
  },
  {
    id: 'bikes',
    label: 'Bikes & Superbikes',
    shortLabel: 'Bikes',
    matchKey: 'Bikes',
    subtitle: 'Ducati Panigale, Cafe Racers & Track Legend Framed Prints',
    shopQuery: 'Bikes',
  },
  {
    id: 'art',
    label: 'Art & Vintage',
    shortLabel: 'Art & Vintage',
    matchKey: 'Vintage & Retro',
    subtitle: 'Curated Gallery Prints, Botanical Studies & Aesthetic Editions',
    shopQuery: 'Vintage & Retro',
  },
  {
    id: 'movies',
    label: 'Movies & Cinema',
    shortLabel: 'Movies',
    matchKey: 'Movies & Cinema',
    subtitle: 'Cult Cinema Classics & Iconic Director Editions',
    shopQuery: 'Movies & Cinema',
  },
  {
    id: 'anime',
    label: 'Anime & Manga',
    shortLabel: 'Anime',
    matchKey: 'Anime',
    subtitle: 'Studio Collector Prints & Iconic Anime Panels',
    shopQuery: 'Anime',
  },
  {
    id: 'sports',
    label: 'Sports & Legends',
    shortLabel: 'Sports',
    matchKey: 'Sports',
    subtitle: 'Championship Moments, Football & Court Greats',
    shopQuery: 'Sports',
  },
  {
    id: 'music',
    label: 'Music & Culture',
    shortLabel: 'Music',
    matchKey: 'Music & Artists',
    subtitle: 'Vinyl Era, Iconic Bands & Acoustic Aesthetics',
    shopQuery: 'Music & Artists',
  },
];

const FRAME_SIZE_BASE: Record<'A4' | 'A3', number> = {
  A4: 249,
  A3: 499,
};

export const FrameThemesSection: React.FC = () => {
  const { addItem } = useCart();
  const [activeThemeId, setActiveThemeId] = useState<string>('gods');
  const [selectedDesignId, setSelectedDesignId] = useState<FrameDesignId>('white-pati-classic');
  const [selectedSize, setSelectedSize] = useState<'A4' | 'A3'>('A4');
  const [addedId, setAddedId] = useState<string | null>(null);

  const activeTheme = THEME_TABS.find((t) => t.id === activeThemeId) || THEME_TABS[0];
  const selectedDesign = getFrameDesignById(selectedDesignId);
  const unitPrice = FRAME_SIZE_BASE[selectedSize] + selectedDesign.premiumAddon;

  // Pick 8 crisp curated artworks per theme tab (prefer named editorial titles first)
  const themeArtworks = useMemo(() => {
    const items = getThemedRawPosters(activeTheme.matchKey);
    const prioritized = [...items].sort((a, b) => {
      const aNamed = !/^(download|whatsapp|\d+)/i.test(a.filename) ? 0 : 1;
      const bNamed = !/^(download|whatsapp|\d+)/i.test(b.filename) ? 0 : 1;
      return aNamed - bNamed;
    });
    return prioritized.slice(0, 8);
  }, [activeTheme.matchKey]);

  // Preload 1 preview thumbnail per theme category card
  const themeThumbs = useMemo(() => {
    const map: Record<string, { src: string; count: number }> = {};
    THEME_TABS.forEach((t) => {
      const list = getThemedRawPosters(t.matchKey);
      const named = list.find((item) => !/^(download|whatsapp|\d+)/i.test(item.filename)) || list[0];
      map[t.id] = { src: named?.imageSrc || '', count: list.length };
    });
    return map;
  }, []);

  const handleQuickAdd = (artId: string, title: string, imageSrc: string) => {
    addItem(
      {
        id: `${artId}-${selectedDesign.id}`,
        title: `${title} (${selectedDesign.shortName})`,
        slug: artId,
        category: activeTheme.label,
        subcategory: selectedDesign.name,
        tags: [selectedSize, 'Matte Black', selectedDesign.shortName],
        image: imageSrc,
        description: `${title} framed in ${selectedDesign.name}.`,
        paperQuality: `300 GSM Archival + ${selectedDesign.shortName}`,
        rating: 4.9,
        reviews: 92,
      },
      selectedSize,
      true,
      'Matte Black',
      1,
      unitPrice,
      `${selectedSize} • ${selectedDesign.shortName}`
    );
    setAddedId(artId);
    setTimeout(() => setAddedId(null), 1800);
  };

  return (
    <section id="frame-themes" className="py-20 bg-white border-b border-[#E5DCCD]">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A87B34] mb-2">
              <Sparkles size={13} /> Framed Artwork By Theme
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1810] tracking-tight">
              Types of Frames &amp; Curated Themes
            </h2>
            <p className="text-sm text-[#6E5E50] mt-2 leading-relaxed">
              Explore Sacred Gods, Supercars, Superbikes, Fine Art, Cinema &amp; More — preview every print live in Normal Borderless or Premium White Pati frames.
            </p>
          </div>

          {/* Frame Border Tier + Size Switcher */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex border border-[#D8CBB8] bg-[#FAF7F2]">
              {(['A4', 'A3'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`px-3.5 py-2 text-xs font-semibold transition-colors ${
                    selectedSize === sz
                      ? 'bg-[#2A1810] text-[#FAF7F2]'
                      : 'text-[#3D2518] hover:bg-[#F3EDE3]'
                  }`}
                >
                  {sz} (₹{FRAME_SIZE_BASE[sz] + selectedDesign.premiumAddon})
                </button>
              ))}
            </div>

            <div className="inline-flex border border-[#D8CBB8] bg-[#FAF7F2]">
              {WALLORA_FRAME_DESIGNS.filter(
                (d) =>
                  d.id === 'classic-borderless' ||
                  d.id === 'white-pati-classic' ||
                  d.id === 'white-pati-museum'
              ).map((design) => {
                const active = selectedDesign.id === design.id;
                return (
                  <button
                    key={design.id}
                    type="button"
                    onClick={() => setSelectedDesignId(design.id)}
                    className={`px-3 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? design.hasWhitePati
                          ? 'bg-[#C69749] text-[#2A1810]'
                          : 'bg-[#2A1810] text-[#FAF7F2]'
                        : 'text-[#3D2518] hover:bg-[#F3EDE3]'
                    }`}
                  >
                    {design.id === 'white-pati-museum'
                      ? `Wide Pati (+₹${design.premiumAddon})`
                      : design.hasWhitePati
                      ? `White Pati (+₹${design.premiumAddon})`
                      : 'Normal (No Pati)'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 1. Theme Category Selector Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-10">
          {THEME_TABS.map((tab) => {
            const active = activeTheme.id === tab.id;
            const thumb = themeThumbs[tab.id];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveThemeId(tab.id)}
                className={`group text-left border transition-all overflow-hidden flex flex-col ${
                  active
                    ? 'border-[#2A1810] bg-[#2A1810] text-[#FAF7F2] shadow-md'
                    : 'border-[#E5DCCD] bg-[#FAF7F2] text-[#2A1810] hover:border-[#C69749]'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-[#F3EDE3] overflow-hidden p-2 flex items-center justify-center">
                  {thumb?.src && (
                    <div className="w-full h-full border-[3px] border-[#1A1A1A] bg-white p-0.5 overflow-hidden">
                      <img
                        src={thumb.src}
                        alt={tab.label}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-semibold truncate">{tab.shortLabel}</p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      active ? 'text-[#DFB871]' : 'text-[#7A6A5C]'
                    }`}
                  >
                    {thumb?.count || 0}+ Prints
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Theme Subheader */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 mb-8 border-b border-[#EFE7DA]">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#2A1810]">
              {activeTheme.label} Frames
            </h3>
            <p className="text-xs text-[#6E5E50] mt-1">{activeTheme.subtitle}</p>
          </div>
          <Link
            to={`/products?category=${encodeURIComponent(activeTheme.shopQuery)}`}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2A1810] hover:text-[#A87B34] inline-flex items-center gap-1.5 shrink-0"
          >
            <span>View All {activeTheme.shortLabel} Prints</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* 2. Framed Artwork Showcase Grid (Live Inside Chosen WALLORA PNG Frame) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {themeArtworks.map((art) => {
            const isAdded = addedId === art.id;
            return (
              <div
                key={art.id}
                className="group bg-[#FAF7F2] border border-[#E5DCCD] hover:border-[#C69749] transition-all flex flex-col"
              >
                <Link
                  to={`/product/${art.id}`}
                  className="relative aspect-[4/5] bg-[#F3EDE3] p-5 sm:p-6 flex items-center justify-center overflow-hidden"
                >
                  <FrameAssetMockup
                    designId={selectedDesign.id}
                    imageSrc={art.imageSrc}
                    alt={art.title}
                    className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                  />

                  <span
                    className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${
                      selectedDesign.hasWhitePati
                        ? 'bg-[#C69749] text-[#2A1810]'
                        : 'bg-[#2A1810] text-[#FAF7F2]'
                    }`}
                  >
                    {selectedDesign.hasWhitePati ? 'White Pati' : 'Borderless'}
                  </span>
                </Link>

                <div className="p-4 bg-white border-t border-[#EFE7DA] flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#A87B34] font-semibold">
                      {activeTheme.label}
                    </p>
                    <Link
                      to={`/product/${art.id}`}
                      className="font-display text-base font-semibold text-[#2A1810] hover:text-[#A87B34] transition-colors line-clamp-1 mt-0.5 block"
                    >
                      {art.title}
                    </Link>
                    <p className="text-[11px] text-[#6E5E50] mt-0.5">
                      {selectedSize} Matte Black • {selectedDesign.shortName}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#EFE7DA] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-base font-bold text-[#2A1810]">₹{unitPrice}</span>
                      <span className="text-[10px] text-[#7A6A5C] ml-1">{selectedSize} Framed</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickAdd(art.id, art.title, art.imageSrc)}
                      className="px-3.5 py-2 bg-[#2A1810] hover:bg-[#3F261A] text-[#FAF7F2] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      {isAdded ? <Check size={13} className="text-[#DFB871]" /> : <ShoppingBag size={13} />}
                      <span>{isAdded ? 'Added' : 'Add'}</span>
                    </button>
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

export default FrameThemesSection;
