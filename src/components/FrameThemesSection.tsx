import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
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
  matchKey: string;
}

const THEME_TABS: ThemeTab[] = [
  { id: 'gods', label: 'Gods & Bhakti', matchKey: 'Gods & Devotional' },
  { id: 'cars', label: 'Cars', matchKey: 'Cars & Supercars' },
  { id: 'bikes', label: 'Bikes', matchKey: 'Bikes & Superbikes' },
  { id: 'art', label: 'Art & Vintage', matchKey: 'Vintage & Retro' },
  { id: 'movies', label: 'Movies', matchKey: 'Movies & Cinema' },
  { id: 'anime', label: 'Anime', matchKey: 'Anime & Manga' },
  { id: 'sports', label: 'Sports', matchKey: 'Sports & Legends' },
  { id: 'music', label: 'Music', matchKey: 'Music & Pop Culture' },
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

  const themeArtworks = useMemo(() => {
    const items = getThemedRawPosters(activeTheme.matchKey);
    const prioritized = [...items].sort((a, b) => {
      const aNamed = !/^(download|whatsapp|\d+)/i.test(a.filename) ? 0 : 1;
      const bNamed = !/^(download|whatsapp|\d+)/i.test(b.filename) ? 0 : 1;
      return aNamed - bNamed;
    });
    return prioritized.slice(0, 4);
  }, [activeTheme.matchKey]);

  const handleQuickAdd = (e: React.MouseEvent, artId: string, title: string, imageSrc: string) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(
      {
        id: `${artId}-${selectedDesign.id}`,
        title: `${title} (${selectedDesign.shortName})`,
        slug: artId,
        category: activeTheme.matchKey,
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
    <section id="frame-themes" className="py-20 lg:py-24 bg-[#FFFFFF] border-b border-[#E9E5DF]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78] mb-2">
              Curated Framed Art
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#171717]">
              Shop By Genre.
            </h2>
          </div>

          {/* Minimal Size & Border Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border border-[#E9E5DF] rounded-[2px]">
              {(['A4', 'A3'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider transition-colors ${
                    selectedSize === sz
                      ? 'bg-[#171717] text-white'
                      : 'text-[#777777] hover:text-[#171717]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <div className="inline-flex border border-[#E9E5DF] rounded-[2px]">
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
                    className={`px-3 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-[#171717] text-white'
                        : 'text-[#777777] hover:text-[#171717]'
                    }`}
                  >
                    {design.id === 'white-pati-museum'
                      ? `Wide Pati +₹${design.premiumAddon}`
                      : design.hasWhitePati
                      ? `White Pati +₹${design.premiumAddon}`
                      : 'Normal'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean Theme Bar */}
        <div className="flex items-center gap-6 overflow-x-auto pb-3 mb-10 border-b border-[#E9E5DF] no-scrollbar">
          {THEME_TABS.map((tab) => {
            const active = activeTheme.id === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveThemeId(tab.id)}
                className={`text-xs uppercase tracking-[0.16em] whitespace-nowrap pb-1 border-b-2 transition-colors ${
                  active
                    ? 'border-[#171717] text-[#171717] font-medium'
                    : 'border-transparent text-[#777777] hover:text-[#171717]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          <Link
            to={`/products?category=${encodeURIComponent(activeTheme.matchKey)}`}
            className="ml-auto text-xs uppercase tracking-[0.16em] text-[#171717] hover:text-[#B69A78] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>View All</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>

        {/* 4-Column Minimal Artwork Showcase */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {themeArtworks.map((art) => {
            const isAdded = addedId === art.id;
            return (
              <div key={art.id} className="group flex flex-col">
                <Link
                  to={`/product/${art.id}`}
                  className="relative aspect-[4/5] bg-[#F5F3EF] rounded-[2px] p-5 sm:p-7 flex items-center justify-center overflow-hidden"
                >
                  <FrameAssetMockup
                    designId={selectedDesign.id}
                    imageSrc={art.imageSrc}
                    alt={art.title}
                    className="w-full h-full !shadow-none transition-transform duration-500 group-hover:scale-[1.03]"
                  />

                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, art.id, art.title, art.imageSrc)}
                    className="absolute inset-x-3 bottom-3 z-10 py-2.5 bg-[#171717]/95 hover:bg-[#171717] text-white text-[11px] font-medium uppercase tracking-[0.16em] rounded-[2px] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex items-center justify-center gap-1.5"
                  >
                    {isAdded ? (
                      <>
                        <Check size={13} />
                        <span>Added</span>
                      </>
                    ) : (
                      <span>Quick Add • ₹{unitPrice}</span>
                    )}
                  </button>
                </Link>

                <Link to={`/product/${art.id}`} className="pt-3.5 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-medium text-[#171717] group-hover:text-[#B69A78] transition-colors truncate">
                      {art.title}
                    </h3>
                    <span className="text-sm font-medium text-[#171717] shrink-0">₹{unitPrice}</span>
                  </div>
                  <p className="text-xs text-[#777777] font-light">
                    {selectedSize} • {selectedDesign.shortName}
                  </p>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FrameThemesSection;
