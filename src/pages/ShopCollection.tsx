import { useState, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ProductCard from '@/components/ProductCard';
import CustomFrameSection from '@/components/CustomFrameSection';
import { getRawCategories, getRawProducts } from '@/data/rawPosters';
import type { BorderWidthId, SheetTypeId } from '@/data/offlineRates';

const ShopCollection = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const assetProducts = useMemo(() => getRawProducts(), []);
  const categories = useMemo(() => getRawCategories(), []);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [frameColor, setFrameColor] = useState<'black' | 'wood' | 'white' | 'gold'>('black');
  const [borderWidth, setBorderWidth] = useState<BorderWidthId>('0.5');
  const [sheetType, setSheetType] = useState<SheetTypeId>('acrylic');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [sortBy, setSortBy] = useState<'featured' | 'rating'>('featured');

  const filtered = useMemo(() => {
    let list = [...assetProducts];
    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [assetProducts, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#171717]">
      {/* Header */}
      <div className="border-b border-[#E9E5DF] bg-[#F5F3EF]/60 py-6">
        <div className="container mx-auto px-4 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] tracking-tight">
              A4 Framed Collection
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Showing {filtered.length} designs from studio assets • Exclusively in 9 × 13&quot; Frame (Poster: A4 • 8 × 12 in). Short/small frame sizes currently unavailable.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="inline-flex bg-white border border-[#E9E5DF] rounded-[2px] p-0.5">
              {(['0.5', '0.75'] as BorderWidthId[]).map((bw) => (
                <button
                  key={bw}
                  type="button"
                  onClick={() => setBorderWidth(bw)}
                  className={`px-2.5 py-1 text-[11px] font-medium ${
                    borderWidth === bw ? 'bg-[#171717] text-white' : 'text-[#555555]'
                  }`}
                >
                  {bw}&quot; Border
                </button>
              ))}
            </div>
            <div className="inline-flex bg-white border border-[#E9E5DF] rounded-[2px] p-0.5">
              {(['acrylic', 'glass'] as SheetTypeId[]).map((sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setSheetType(sh)}
                  className={`px-2.5 py-1 text-[11px] font-medium ${
                    sheetType === sh ? 'bg-[#171717] text-white' : 'text-[#555555]'
                  }`}
                >
                  {sh === 'acrylic' ? 'Acrylic' : 'Glass'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Category & Controls Bar */}
      <div className="container mx-auto px-4 lg:px-8 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F5F3EF]/60 border border-[#E9E5DF] p-3 rounded-[2px]">
          <div className="flex items-center gap-2">
            {(
              [
                { id: 'black', label: 'Black', hex: '#171717' },
                { id: 'wood', label: 'Oak', hex: '#8B5E3C' },
                { id: 'white', label: 'White', hex: '#FFFFFF' },
                { id: 'gold', label: 'Gold', hex: '#C69749' },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                onClick={() => setFrameColor(c.id)}
                className={`w-6 h-6 rounded-full border border-[#D4CFC7] ${
                  frameColor === c.id ? 'ring-2 ring-[#171717] ring-offset-1' : ''
                }`}
                style={{ backgroundColor: c.hex }}
                aria-label={c.label}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search designs..."
              className="flex-1 sm:w-52 px-3 py-1.5 bg-white border border-[#E9E5DF] rounded-[2px] text-xs focus:outline-none focus:border-[#171717]"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'rating')}
              className="px-3 py-1.5 bg-white border border-[#E9E5DF] rounded-[2px] text-xs"
            >
              <option value="featured">Featured</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap border rounded-[2px] transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Assets Grid */}
        {filtered.length === 0 ? (
          <div className="p-14 text-center bg-white border border-[#E9E5DF]">
            <p className="text-sm font-medium text-[#171717] mb-2">No matching A4 designs found</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2 bg-[#171717] text-white text-xs font-medium uppercase tracking-wider"
            >
              Reset
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((item, idx) => (
              <ProductCard
                key={item.id}
                product={item}
                index={idx}
                framed={true}
                frameColor={frameColor}
                size="9 × 13"
                borderWidth={borderWidth}
                sheetType={sheetType}
              />
            ))}
          </div>
        )}
      </div>

      {categorySlug === 'custom-frames' && <CustomFrameSection />}
    </div>
  );
};

export default ShopCollection;
