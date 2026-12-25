import { useState, useMemo } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import FrameProductCard from '@/components/FrameProductCard';
import CustomFrameSection from '@/components/CustomFrameSection';
import {
  FRAME_CATALOG,
  SHOP_COLLECTION_META,
  type ShopCollectionSlug,
} from '@/data/frameCatalog';
import { GALLERY_WALL_COLLECTIONS } from '@/data/galleryWallCollections';

const COLLECTION_TABS: { slug: ShopCollectionSlug; label: string }[] = [
  { slug: 'all', label: 'All Collections' },
  { slug: 'a3-frames', label: 'A3 Photo Frames' },
  { slug: 'a4-frames', label: 'A4 Photo Frames' },
  { slug: 'a5-frames', label: 'A5 Photo Frames' },
  { slug: 'custom-frames', label: 'Custom Photo Frames' },
  { slug: 'gallery-walls', label: 'Gallery Wall Collections' },
  { slug: 'multi-frame-sets', label: 'Multi-Frame Sets' },
  { slug: 'individual-frames', label: 'Individual Wall Frames' },
];

const SIZE_FILTERS = ['All', 'A3', 'A4', 'A5', 'Custom', 'Multi-Set'] as const;
const COLOR_FILTERS = ['All', 'Matte Black', 'Dark Chocolate', 'Warm Oak', 'Champagne Gold', 'Ivory White'] as const;
const STYLE_FILTERS = ['All', 'Minimalist', 'Gallery Classic', 'Floating', 'Beveled'] as const;
const COUNT_FILTERS = ['All', '1', '2', '3', '4', '5', '6', '8'] as const;

const ShopCollection = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const activeSlug = (
    categorySlug && categorySlug in SHOP_COLLECTION_META ? categorySlug : 'all'
  ) as ShopCollectionSlug;
  const meta = SHOP_COLLECTION_META[activeSlug];

  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [sizeFilter, setSizeFilter] = useState<string>('All');
  const [colorFilter, setColorFilter] = useState<string>('All');
  const [styleFilter, setStyleFilter] = useState<string>('All');
  const [countFilter, setCountFilter] = useState<string>('All');
  const [patiFilter, setPatiFilter] = useState<'all' | 'normal' | 'premium'>('all');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);

  const showGalleryWallGrid = activeSlug === 'gallery-walls';

  const filteredFrames = useMemo(() => {
    let list = [...FRAME_CATALOG];

    if (activeSlug !== 'all' && activeSlug !== 'gallery-walls') {
      if (activeSlug === 'individual-frames') {
        list = list.filter((i) => i.frameCount === 1);
      } else {
        list = list.filter((i) => i.categorySlug === activeSlug);
      }
    }

    if (sizeFilter !== 'All') list = list.filter((i) => i.size === sizeFilter);
    if (colorFilter !== 'All') list = list.filter((i) => i.color === colorFilter);
    if (styleFilter !== 'All') list = list.filter((i) => i.style === styleFilter);
    if (countFilter !== 'All') list = list.filter((i) => String(i.frameCount) === countFilter);
    if (patiFilter === 'normal') list = list.filter((i) => !i.hasWhitePati);
    if (patiFilter === 'premium') list = list.filter((i) => Boolean(i.hasWhitePati));

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.color.toLowerCase().includes(q) ||
          i.size.toLowerCase().includes(q) ||
          i.categoryLabel.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);

    return list;
  }, [activeSlug, sizeFilter, colorFilter, styleFilter, countFilter, patiFilter, searchQuery, sortBy]);

  const filteredGalleryWalls = useMemo(() => {
    let list = [...GALLERY_WALL_COLLECTIONS];
    if (countFilter !== 'All') list = list.filter((g) => String(g.totalFrames) === countFilter);
    if (styleFilter !== 'All') list = list.filter((g) => g.frameStyle === styleFilter);
    if (colorFilter !== 'All') {
      list = list.filter((g) =>
        g.availableFinishes.some((f) => f.toLowerCase().includes(colorFilter.toLowerCase().split(' ')[0]))
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (g) => g.name.toLowerCase().includes(q) || g.roomStyle.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    return list;
  }, [countFilter, styleFilter, colorFilter, searchQuery, sortBy]);

  const resetFilters = () => {
    setSizeFilter('All');
    setColorFilter('All');
    setStyleFilter('All');
    setCountFilter('All');
    setPatiFilter('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#171717]">
      {/* Minimal Header */}
      <div className="border-b border-[#E9E5DF] bg-[#F5F3EF]/60 py-6">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#171717] tracking-tight">
              {meta.title}
            </h1>
            <span className="text-xs text-[#777777]">{meta.subtitle}</span>
          </div>

          {/* 7 Collection Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-4">
            {COLLECTION_TABS.map((tab) => {
              const active = activeSlug === tab.slug;
              const dest = tab.slug === 'all' ? '/shop' : `/shop/${tab.slug}`;
              return (
                <Link
                  key={tab.slug}
                  to={dest}
                  className={`px-4 py-2 text-xs font-semibold whitespace-nowrap border transition-colors ${
                    active
                      ? 'bg-[#171717] text-[#FFFFFF] border-[#171717]'
                      : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="p-4 sm:p-5 bg-white border border-[#E9E5DF] mb-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#171717]">
              <SlidersHorizontal size={14} className="text-[#171717]" />
              <span>Filter &amp; Sort Collection</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search frames..."
                className="px-3 py-1.5 bg-[#FFFFFF] border border-[#E9E5DF] text-xs focus:outline-none focus:border-[#171717]"
              />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                className="px-3 py-1.5 bg-[#FFFFFF] border border-[#E9E5DF] text-xs font-medium text-[#171717]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>

              {(sizeFilter !== 'All' ||
                colorFilter !== 'All' ||
                styleFilter !== 'All' ||
                countFilter !== 'All' ||
                patiFilter !== 'all' ||
                searchQuery) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:underline"
                >
                  <X size={13} /> Reset
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-[#E9E5DF]">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#777777] block mb-1">
                Border Tier
              </label>
              <select
                value={patiFilter}
                onChange={(e) => setPatiFilter(e.target.value as 'all' | 'normal' | 'premium')}
                className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#E9E5DF] text-xs"
              >
                <option value="all">All Designs</option>
                <option value="normal">No White Pati (Normal)</option>
                <option value="premium">White Pati (Premium)</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#777777] block mb-1">
                Frame Size
              </label>
              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#E9E5DF] text-xs"
              >
                {SIZE_FILTERS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#777777] block mb-1">
                Frame Color
              </label>
              <select
                value={colorFilter}
                onChange={(e) => setColorFilter(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#E9E5DF] text-xs"
              >
                {COLOR_FILTERS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#777777] block mb-1">
                Frame Style
              </label>
              <select
                value={styleFilter}
                onChange={(e) => setStyleFilter(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#E9E5DF] text-xs"
              >
                {STYLE_FILTERS.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#777777] block mb-1">
                Number of Frames
              </label>
              <select
                value={countFilter}
                onChange={(e) => setCountFilter(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#FFFFFF] border border-[#E9E5DF] text-xs"
              >
                {COUNT_FILTERS.map((cnt) => (
                  <option key={cnt} value={cnt}>
                    {cnt === 'All' ? 'All Counts' : `${cnt} ${cnt === '1' ? 'Frame' : 'Frames'}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Display Grid */}
        {showGalleryWallGrid ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGalleryWalls.map((collection) => (
              <Link
                key={collection.id}
                to={`/gallery-walls/${collection.slug}`}
                className="group bg-white border border-[#E9E5DF] hover:border-[#171717] transition-all flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#F5F3EF] overflow-hidden border-b border-[#E9E5DF]">
                  <img
                    src={collection.previewPhotos[0]}
                    alt={`${collection.name} Gallery Wall`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-4 flex justify-between items-center gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold text-[#171717] group-hover:text-[#171717] truncate">
                      {collection.name}
                    </h3>
                    <p className="text-[11px] text-[#777777]">{collection.totalFrames} Frames</p>
                  </div>
                  <span className="text-sm font-bold text-[#171717] shrink-0">₹{collection.price}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : filteredFrames.length === 0 ? (
          <div className="p-16 text-center bg-white border border-[#E9E5DF]">
            <h3 className="font-display text-xl font-semibold text-[#171717] mb-2">
              No matching frames found
            </h3>
            <p className="text-xs text-[#777777] mb-5">
              Try clearing one of your size, color, or frame count filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-2.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredFrames.map((item) => (
              <FrameProductCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      {activeSlug === 'custom-frames' && <CustomFrameSection />}
    </div>
  );
};

export default ShopCollection;
