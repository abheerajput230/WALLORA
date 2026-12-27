import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { products, CATEGORIES_LIST, SIZES_LIST, PosterSize } from '@/data/products';
import { getRawProducts, getRawCategories } from '@/data/rawPosters';
import type { BorderWidthId, SheetTypeId } from '@/data/offlineRates';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const filterParam = searchParams.get('filter');
  const searchQuery = searchParams.get('search');

  const [selectedCategory, setSelectedCategory] = useState<string | null>(categoryParam);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>('default');
  const [localSearch, setLocalSearch] = useState<string>(searchQuery || '');
  const [globalFrameColor, setGlobalFrameColor] = useState<'black' | 'wood' | 'white' | 'gold'>('black');
  const [globalSize, setGlobalSize] = useState<PosterSize>('A4');
  const [borderWidth, setBorderWidth] = useState<BorderWidthId>('0.5');
  const [sheetType, setSheetType] = useState<SheetTypeId>('acrylic');
  const [withMat, setWithMat] = useState<boolean>(false);

  // Keep state synced with URL param changes
  useMemo(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  // Combine real raw posters + catalog products
  const allCatalogProducts = useMemo(() => {
    const raw = getRawProducts();
    return [...raw, ...products];
  }, []);

  // Dynamically merged categories cleanly deduplicated
  const allAvailableCategories = useMemo(() => {
    const rawCats = getRawCategories().filter(c => c !== 'All');
    const set = new Set([...rawCats, ...CATEGORIES_LIST]);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, []);

  // Category counts across all catalog products
  const getCategoryCount = (catName: string) => {
    const sel = catName.toLowerCase().trim();
    return allCatalogProducts.filter(p => {
      const pCat = p.category.toLowerCase().trim();
      const pSub = (p.subcategory || '').toLowerCase().trim();
      return (
        pCat === sel ||
        pCat.includes(sel) ||
        sel.includes(pCat) ||
        pSub === sel ||
        pSub.includes(sel) ||
        (sel.includes('god') && (pCat.includes('devo') || pCat.includes('spirit'))) ||
        (sel.includes('marvel') && (pCat.includes('super') || pCat.includes('marvel') || pCat.includes('dc'))) ||
        (sel.includes('sport') && (pCat.includes('sport') || pCat.includes('football') || pCat.includes('cricket'))) ||
        (sel.includes('car') && (pCat.includes('car') || pCat.includes('garage') || pCat.includes('auto'))) ||
        (sel.includes('bike') && pCat.includes('bike')) ||
        (sel.includes('anime') && pCat.includes('anime')) ||
        (sel.includes('movie') && (pCat.includes('cinema') || pCat.includes('movie'))) ||
        (sel.includes('gym') && (pCat.includes('gym') || pCat.includes('fit'))) ||
        (sel.includes('india') && (pCat.includes('india') || pCat.includes('desi')))
      );
    }).length;
  };

  const filteredProducts = useMemo(() => {
    let result = [...allCatalogProducts];

    // Filter by quick filter params
    if (filterParam === 'bestseller') {
      result = result.filter(p => p.isBestSeller);
    } else if (filterParam === 'new') {
      result = result.filter(p => p.isNew);
    }

    // Filter by selected category (fuzzy matching across category and subcategory)
    if (selectedCategory) {
      const sel = selectedCategory.toLowerCase().trim();
      result = result.filter(p => {
        const pCat = p.category.toLowerCase().trim();
        const pSub = (p.subcategory || '').toLowerCase().trim();
        return (
          pCat === sel ||
          pCat.includes(sel) ||
          sel.includes(pCat) ||
          pSub === sel ||
          pSub.includes(sel) ||
          (sel.includes('god') && (pCat.includes('devo') || pCat.includes('spirit'))) ||
          (sel.includes('marvel') && (pCat.includes('super') || pCat.includes('marvel') || pCat.includes('dc'))) ||
          (sel.includes('sport') && (pCat.includes('sport') || pCat.includes('football') || pCat.includes('cricket'))) ||
          (sel.includes('car') && (pCat.includes('car') || pCat.includes('garage') || pCat.includes('auto'))) ||
          (sel.includes('bike') && pCat.includes('bike')) ||
          (sel.includes('anime') && pCat.includes('anime')) ||
          (sel.includes('movie') && (pCat.includes('cinema') || pCat.includes('movie'))) ||
          (sel.includes('gym') && (pCat.includes('gym') || pCat.includes('fit'))) ||
          (sel.includes('india') && (pCat.includes('india') || pCat.includes('desi')))
        );
      });
    }

    // Filter by search query
    const query = (localSearch || searchQuery || '').trim().toLowerCase();
    if (query) {
      result = result.filter(
        p =>
          p.title.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.subcategory.toLowerCase().includes(query) ||
          p.tags.some(t => t.toLowerCase().includes(query))
      );
    }

    // Sort
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.id.localeCompare(b.id));
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'reviews') {
      result.sort((a, b) => b.reviews - a.reviews);
    }

    return result;
  }, [allCatalogProducts, filterParam, selectedCategory, localSearch, searchQuery, sortBy]);

  const handleCategorySelect = (category: string | null) => {
    setSelectedCategory(category);
    if (category) {
      searchParams.set('category', category);
    } else {
      searchParams.delete('category');
    }
    setSearchParams(searchParams);
    setShowFilters(false);
  };

  const clearAllFilters = () => {
    setSelectedCategory(null);
    setLocalSearch('');
    setSortBy('default');
    setSearchParams({});
  };

  const getPageTitle = () => {
    if (filterParam === 'bestseller') return 'Bestsellers';
    if (filterParam === 'new') return 'New Arrivals';
    if (selectedCategory) return selectedCategory;
    if (searchQuery) return `"${searchQuery}"`;
    return 'Framed Art';
  };

  return (
    <div className="pt-3 sm:pt-5 pb-16 bg-[#F5F3EF] min-h-screen">
      <div className="container mx-auto px-3 sm:px-4 lg:px-8">
        {/* =========================================================================
            ULTRA-SLIM TOP TOOLBAR (Zero Clutter - Focus 100% on Frames!)
            ========================================================================= */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-neutral-900 truncate">
              {getPageTitle()}
            </h1>
            <span className="text-xs font-semibold text-neutral-500 shrink-0">
              ({filteredProducts.length})
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(true)}
            className="px-3 py-1.5 bg-white border border-[#E9E5DF] hover:border-neutral-900 text-neutral-900 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <SlidersHorizontal size={14} />
            <span>Filter &amp; Sort</span>
          </button>
        </div>

        {/* Single Compact Controls Strip: Finish Dots + Sizes + Mat */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 bg-white border border-[#E9E5DF] rounded-xl px-2.5 py-2">
          {/* 4 Color Swatch Dots (Compact) */}
          <div className="flex items-center gap-1.5">
            {[
              { id: 'black', label: 'Black', color: '#171717' },
              { id: 'wood', label: 'Oak', color: '#8B5E3C' },
              { id: 'white', label: 'White', color: '#FFFFFF', border: true },
              { id: 'gold', label: 'Gold', color: '#C69749' },
            ].map(f => (
              <button
                key={f.id}
                type="button"
                title={f.label}
                onClick={() => setGlobalFrameColor(f.id as any)}
                className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform ${
                  globalFrameColor === f.id ? 'ring-2 ring-neutral-900 ring-offset-1 scale-105' : 'opacity-75 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: f.color,
                  border: f.border ? '1px solid #E9E5DF' : 'none',
                }}
                aria-label={f.label}
              />
            ))}
          </div>

          {/* Sizes (6×8, 7×9, 9×11, 9×13/A4, A3, 12×18, 18×24) */}
          <div className="inline-flex flex-wrap bg-[#F5F3EF] border border-neutral-200 rounded-lg p-0.5 gap-0.5">
            {SIZES_LIST.map(sz => (
              <button
                key={sz}
                type="button"
                onClick={() => setGlobalSize(sz)}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                  globalSize === sz
                    ? 'bg-neutral-900 text-white'
                    : 'text-neutral-700 hover:bg-white'
                }`}
              >
                {sz === 'A4' ? '9×13"' : sz}
              </button>
            ))}
          </div>

          {/* Border Width (0.5" vs 0.75") & Front Sheet (Acrylic vs Glass) */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="inline-flex bg-[#F5F3EF] border border-neutral-200 rounded-lg p-0.5 gap-0.5">
              {(['0.5', '0.75'] as BorderWidthId[]).map(bw => (
                <button
                  key={bw}
                  type="button"
                  onClick={() => setBorderWidth(bw)}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    borderWidth === bw ? 'bg-neutral-900 text-white' : 'text-neutral-700 hover:bg-white'
                  }`}
                >
                  {bw}&quot;
                </button>
              ))}
            </div>

            <div className="inline-flex bg-[#F5F3EF] border border-neutral-200 rounded-lg p-0.5 gap-0.5">
              {(['acrylic', 'glass'] as SheetTypeId[]).map(sh => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setSheetType(sh)}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    sheetType === sh ? 'bg-neutral-900 text-white' : 'text-neutral-700 hover:bg-white'
                  }`}
                >
                  {sh === 'acrylic' ? 'Acrylic' : 'Glass'}
                </button>
              ))}
            </div>
          </div>

          {/* Passe-Partout Mat Pill temporarily hidden
          <button
            type="button"
            onClick={() => setWithMat(!withMat)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap ${
              withMat
                ? 'bg-[#171717] border-[#171717] text-white'
                : 'bg-[#F5F3EF] border-neutral-200 text-neutral-700'
            }`}
          >
            Mat {withMat ? 'ON +₹100' : '+₹100'}
          </button>
          */}
        </div>

        {/* Clean 1-Row Category Pills (Zero Duplicates) */}
        <div className="mb-4 overflow-x-auto pb-1 no-scrollbar">
          <div className="flex items-center gap-1.5 min-w-max">
            <button
              type="button"
              onClick={() => handleCategorySelect(null)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-colors ${!selectedCategory
                ? 'bg-neutral-900 text-white'
                : 'bg-white border border-[#E9E5DF] text-neutral-700 hover:border-neutral-400'
                }`}
            >
              All
            </button>
            {allAvailableCategories.map(cat => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategorySelect(cat)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors ${isSelected
                    ? 'bg-neutral-900 text-white font-bold'
                    : 'bg-white border border-[#E9E5DF] text-neutral-700 hover:border-neutral-400'
                    }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search / Sort / Categories Slide-Over Drawer */}
        {showFilters && (
          <div className="fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-neutral-900/50 backdrop-blur-xs"
              onClick={() => setShowFilters(false)}
            />
            <div className="relative ml-auto w-full max-w-xs bg-white h-full p-5 overflow-y-auto z-10 flex flex-col gap-5 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                <h3 className="font-display text-lg font-bold">Filter &amp; Sort</h3>
                <button type="button" onClick={() => setShowFilters(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={e => setLocalSearch(e.target.value)}
                  placeholder="Search art..."
                  className="w-full pl-9 pr-8 py-2 bg-[#F5F3EF] border border-neutral-300 rounded-lg text-xs focus:outline-none focus:border-neutral-900"
                />
                {localSearch && (
                  <button
                    type="button"
                    onClick={() => setLocalSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 block mb-1.5">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="w-full py-2 px-3 bg-[#F5F3EF] border border-neutral-300 rounded-lg text-xs font-semibold text-neutral-800"
                >
                  <option value="default">Featured</option>
                  <option value="rating">Highest Rated</option>
                  <option value="reviews">Most Popular</option>
                </select>
              </div>

              <div className="flex-1 overflow-y-auto">
                <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 block mb-2">
                  Themes
                </label>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleCategorySelect(null)}
                    className={`w-full py-2 px-3 rounded-lg text-xs font-semibold text-left flex justify-between ${!selectedCategory ? 'bg-neutral-900 text-white' : 'text-neutral-700 hover:bg-neutral-100'}`}
                  >
                    <span>All Themes</span>
                    <span>{allCatalogProducts.length}</span>
                  </button>
                  {allAvailableCategories.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategorySelect(cat)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-medium text-left flex justify-between ${selectedCategory === cat ? 'bg-neutral-900 text-white font-bold' : 'text-neutral-700 hover:bg-neutral-100'}`}
                    >
                      <span>{cat}</span>
                      <span>{getCategoryCount(cat)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {(selectedCategory || localSearch) && (
                <button
                  type="button"
                  onClick={() => {
                    clearAllFilters();
                    setShowFilters(false);
                  }}
                  className="w-full py-2.5 bg-[#F5F3EF] border border-neutral-300 rounded-lg text-xs font-bold"
                >
                  Reset All
                </button>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            FULL-WIDTH FRAMES SHOWCASE GRID (Maximum Focus on Frames!)
            ========================================================================= */}
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-[#E9E5DF]">
            <h3 className="font-display text-xl font-bold text-neutral-900 mb-2">
              No framed art found
            </h3>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-2 px-5 py-2 bg-neutral-900 text-white rounded-lg text-xs font-semibold"
            >
              Show All Frames
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                framed={true}
                frameColor={globalFrameColor}
                withMat={withMat}
                size={globalSize}
                borderWidth={borderWidth}
                sheetType={sheetType}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
