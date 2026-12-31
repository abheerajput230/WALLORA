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
import {
  getNormalSinglePrice,
  normalizeStandardSizeKey,
  type StandardSizeKey,
} from '@/data/websitePriceList';
import { type BorderWidthId } from '@/data/offlineRates';

interface ThemeTab {
  id: string;
  label: string;
  matchKey: string;
}

const THEME_TABS: ThemeTab[] = [
  { id: 'signature', label: 'Signature Art Prints', matchKey: 'Signature Art Prints' },
  { id: 'abstract', label: 'Abstract Art', matchKey: 'Abstract Art' },
  { id: 'aesthetic', label: 'Aesthetic Prints', matchKey: 'Aesthetic Prints' },
  { id: 'typography', label: 'Typography Art', matchKey: 'Typography Art' },
  { id: 'minimalist', label: 'Minimalist Collection', matchKey: 'Minimalist Collection' },
  { id: 'nature', label: 'Nature & Landscapes', matchKey: 'Nature & Landscapes' },
  { id: 'fashion', label: 'Fashion & Portraits', matchKey: 'Fashion & Portraits' },
  { id: 'architecture', label: 'Architecture & Cityscapes', matchKey: 'Architecture & Cityscapes' },
  { id: 'vintage', label: 'Vintage & Retro', matchKey: 'Vintage & Retro' },
  { id: 'floral', label: 'Floral & Botanical', matchKey: 'Floral & Botanical' },
  { id: 'bikes', label: 'Bikes & Superbikes', matchKey: 'Bikes & Superbikes' },
  { id: 'cars', label: 'Cars & Automotive', matchKey: 'Cars & Automotive' },
  { id: 'gym', label: 'Gym & Motivational', matchKey: 'Gym & Motivational' },
  { id: 'sports', label: 'Sports & Legends', matchKey: 'Sports & Legends' },
  { id: 'movies', label: 'Movies & Cinema', matchKey: 'Movies & Cinema' },
  { id: 'gods', label: 'Gods & Devotional', matchKey: 'Gods & Devotional' },
  { id: 'india', label: 'Desi Aesthetics', matchKey: 'Desi Aesthetics' },
  { id: 'music', label: 'Music & Legends', matchKey: 'Music & Legends' },
  { id: 'gaming', label: 'Anime & Gaming', matchKey: 'Anime & Gaming' },
  { id: 'kids', label: 'Kids & Nursery', matchKey: 'Kids & Nursery' },
];

type GenreSizeKey = '6x8' | '7x9' | '9x11' | '9x13' | '13x19';

const GENRE_SIZE_OPTIONS: { id: GenreSizeKey; standardKey: StandardSizeKey; label: string; poster: string }[] = [
  { id: '6x8', standardKey: '6×8', label: '6×8"', poster: '5×7" Poster' },
  { id: '7x9', standardKey: '7×9', label: '7×9"', poster: '6×8" Poster' },
  { id: '9x11', standardKey: '9×11', label: '9×11"', poster: '8×10" Poster' },
  { id: '9x13', standardKey: '9×13', label: '9×13"', poster: '8×12" Poster' },
  { id: '13x19', standardKey: '13×19', label: '13×19"', poster: '12×18" Poster' },
];

export const FrameThemesSection: React.FC = () => {
  const { addItem } = useCart();
  const [activeThemeId, setActiveThemeId] = useState<string>('gods');
  const [selectedDesignId] = useState<FrameDesignId>('classic-borderless');
  const [selectedSize, setSelectedSize] = useState<GenreSizeKey>('9x13');
  const [borderWidth, setBorderWidth] = useState<BorderWidthId>('0.75');
  const [addedId, setAddedId] = useState<string | null>(null);

  const activeTheme = THEME_TABS.find((t) => t.id === activeThemeId) || THEME_TABS[0];
  const selectedDesign = getFrameDesignById(selectedDesignId);
  const sizeMeta = GENRE_SIZE_OPTIONS.find((s) => s.id === selectedSize) || GENRE_SIZE_OPTIONS[3];
  const unitPrice =
    getNormalSinglePrice(normalizeStandardSizeKey(sizeMeta.standardKey), borderWidth) +
    selectedDesign.premiumAddon;

  const themeArtworks = useMemo(() => {
    const items = getThemedRawPosters(activeTheme.matchKey, false);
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
    const sheetLabel = 'Clear Glass';
    const specLabel = `Single Frame • ${sizeMeta.label} (${borderWidth}" • ${sheetLabel}) • ${sizeMeta.poster}`;
    addItem(
      {
        id: `${artId}-${selectedDesign.id}-${selectedSize}-${borderWidth}-single`,
        title: `${title} (${sizeMeta.label})`,
        slug: artId,
        category: activeTheme.matchKey,
        subcategory: selectedDesign.name,
        tags: [sizeMeta.label, 'Single Frame', 'Matte Black', `${borderWidth}" Border`, sheetLabel],
        image: imageSrc,
        description: `${title} in ${sizeMeta.label} frame with ${borderWidth}" border, ${sheetLabel}, and ${sizeMeta.poster} included.`,
        paperQuality: `${sizeMeta.poster} 300 GSM • ${sheetLabel}`,
        rating: 4.9,
        reviews: 92,
      },
      `${sizeMeta.label} (${borderWidth}" • ${sheetLabel})`,
      true,
      'Matte Black',
      1,
      unitPrice,
      specLabel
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

          {/* Minimal Size, Sheet & Border Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex border border-[#E9E5DF] rounded-[2px]">
              {GENRE_SIZE_OPTIONS.map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setSelectedSize(sz.id)}
                  className={`px-2.5 py-1.5 text-[11px] font-medium transition-colors ${selectedSize === sz.id
                    ? 'bg-[#171717] text-white'
                    : 'text-[#777777] hover:text-[#171717]'
                    }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>

            <div className="inline-flex border border-[#E9E5DF] rounded-[2px] px-2.5 py-1.5 text-[11px] font-medium bg-[#171717] text-white">
              Clear Glass
            </div>

            <div className="inline-flex border border-[#E9E5DF] rounded-[2px]">
              {(['0.75', '1'] as BorderWidthId[]).map((bw) => (
                <button
                  key={bw}
                  type="button"
                  onClick={() => setBorderWidth(bw)}
                  className={`px-2.5 py-1.5 text-[11px] font-medium transition-colors ${borderWidth === bw
                    ? 'bg-[#171717] text-white'
                    : 'text-[#777777] hover:text-[#171717]'
                    }`}
                >
                  {bw}&quot;
                </button>
              ))}
            </div>

            {/* White Pati Border Selector temporarily hidden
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
            */}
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
                className={`text-xs uppercase tracking-[0.16em] whitespace-nowrap pb-1 border-b-2 transition-colors ${active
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
        {themeArtworks.length === 0 ? (
          <div className="bg-[#F5F3EF] border border-[#E9E5DF] rounded-[2px] py-14 px-6 text-center">
            <p className="text-sm font-medium text-[#171717]">
              {activeTheme.label} collection is ready for your artwork.
            </p>
            <p className="text-xs text-[#777777] mt-1">
              Drop images inside <code className="text-[#171717] font-mono">src/assets/{activeTheme.matchKey}</code> to display framed prints here automatically.
            </p>
          </div>
        ) : (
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
                      {sizeMeta.label} • {borderWidth}&quot; Glass • {sizeMeta.poster}
                    </p>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default FrameThemesSection;
