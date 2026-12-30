import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import RealisticFrame from '@/components/RealisticFrame';
import { PosterSize, calculateOriginalPrice } from '@/data/products';
import { getRawProducts, getRawCategories } from '@/data/rawPosters';
import {
  useSignatureRates,
  getOnlineFramePriceForSpec,
  type BorderWidthId,
  type SheetTypeId,
} from '@/data/offlineRates';

const matchesCategoryName = (
  p: { category: string; subcategory?: string },
  catName: string
): boolean => {
  const sel = catName.toLowerCase().trim();
  const pCat = p.category.toLowerCase().trim();
  const pSub = (p.subcategory || '').toLowerCase().trim();
  return (
    pCat === sel ||
    pCat.includes(sel) ||
    sel.includes(pCat) ||
    pSub === sel ||
    pSub.includes(sel) ||
    (sel.includes('god') && (pCat.includes('devo') || pCat.includes('spirit'))) ||
    (sel.includes('marvel') && pCat.includes('marvel') && !pCat.includes('car')) ||
    (sel === 'dc' && pCat === 'dc') ||
    (sel.includes('sport') && (pCat.includes('sport') || pCat.includes('football') || pCat.includes('cricket'))) ||
    (sel.includes('car') && (pCat.includes('car') || pCat.includes('garage') || pCat.includes('auto'))) ||
    (sel.includes('bike') && pCat.includes('bike')) ||
    (sel.includes('anime') && pCat.includes('anime')) ||
    (sel.includes('movie') && (pCat.includes('cinema') || pCat.includes('movie'))) ||
    (sel.includes('gym') && (pCat.includes('gym') || pCat.includes('fit'))) ||
    (sel.includes('india') && (pCat.includes('india') || pCat.includes('desi')))
  );
};

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const filterParam = searchParams.get('filter');
  const searchQuery = searchParams.get('search');

  const [selectedCategory, setSelectedCategory] = useState<string | null>(categoryParam);
  const [localSearch, setLocalSearch] = useState<string>(searchQuery || '');
  const globalFrameColor = 'black' as const;
  const globalSize: PosterSize = '9 × 13';
  const borderWidth: BorderWidthId = '0.75';
  const sheetType: SheetTypeId = 'acrylic';
  const withMat = false;
  const { sizeRates, extraRates } = useSignatureRates();

  const currentUnitPrice =
    getOnlineFramePriceForSpec(globalSize, borderWidth, sheetType, sizeRates, extraRates) ?? 349;
  const compareUnitPrice = calculateOriginalPrice(globalSize, true, withMat);

  // Keep state synced with URL param changes
  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    if (searchQuery !== null) {
      setLocalSearch(searchQuery);
    }
  }, [searchQuery]);

  // Only show real artwork inside src/assets (Gods + raw_posters)
  const allCatalogProducts = useMemo(() => {
    return getRawProducts();
  }, []);

  // Categories strictly derived from src/assets folders
  const allAvailableCategories = useMemo(() => {
    return getRawCategories().filter(c => c !== 'All');
  }, []);

  // Category cards metadata (cover artwork + design count)
  const categoryCards = useMemo(() => {
    return allAvailableCategories.map(catName => {
      const items = allCatalogProducts.filter(p => matchesCategoryName(p, catName));
      return {
        name: catName,
        count: items.length,
        coverImage: items[0]?.image || '',
      };
    });
  }, [allAvailableCategories, allCatalogProducts]);

  const activeSearchQuery = (localSearch || searchQuery || '').trim();
  const isShowingCategoryCards =
    !selectedCategory && !filterParam && activeSearchQuery.length === 0;

  const filteredProducts = useMemo(() => {
    let result = [...allCatalogProducts];

    // Filter by quick filter params
    if (filterParam === 'bestseller') {
      result = result.filter(p => p.isBestSeller);
    } else if (filterParam === 'new') {
      result = result.filter(p => p.isNew);
    }

    // Filter by selected category
    if (selectedCategory) {
      result = result.filter(p => matchesCategoryName(p, selectedCategory));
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

    return result;
  }, [allCatalogProducts, filterParam, selectedCategory, localSearch, searchQuery]);

  const handleCategorySelect = (category: string | null) => {
    setSelectedCategory(category);
    const nextParams = new URLSearchParams(searchParams);
    if (category) {
      nextParams.set('category', category);
      nextParams.delete('filter');
    } else {
      nextParams.delete('category');
    }
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAllFilters = () => {
    setSelectedCategory(null);
    setLocalSearch('');
    setSearchParams({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPageTitle = () => {
    if (filterParam === 'bestseller') return 'Bestsellers';
    if (filterParam === 'new') return 'New Arrivals';
    if (selectedCategory) return selectedCategory;
    if (activeSearchQuery) return `"${activeSearchQuery}"`;
    return 'Framed Collections';
  };

  return (
    <div className="pt-4 sm:pt-6 pb-16 bg-[#F5F3EF] min-h-screen">
      <div className="container mx-auto px-3 sm:px-4 lg:px-8">
        {/* Clean Back Bar when viewing inside a specific category/search */}
        {!isShowingCategoryCards && (
          <div className="flex items-center gap-2.5 mb-4">
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E9E5DF] hover:border-neutral-900 rounded-lg text-xs font-semibold text-neutral-800 shrink-0 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>All Categories</span>
            </button>
            <h1 className="font-display text-lg sm:text-xl font-bold text-neutral-900 truncate">
              {getPageTitle()}
            </h1>
            <span className="text-xs font-semibold text-neutral-500 shrink-0">
              ({filteredProducts.length})
            </span>
          </div>
        )}

        {/* =========================================================================
            CATEGORY CARDS OVERVIEW OR SELECTED CATEGORY FRAMES GRID
            ========================================================================= */}
        {isShowingCategoryCards ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {categoryCards.map(cat => (
              <button
                key={cat.name}
                type="button"
                onClick={() => handleCategorySelect(cat.name)}
                className="group text-left bg-white border border-[#E9E5DF] hover:border-neutral-900 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-md flex flex-col"
              >
                <div className="w-full bg-[#F8F6F2] p-4 sm:p-5 flex items-center justify-center border-b border-[#E9E5DF]/70">
                  <div className="w-full max-w-[175px] transition-transform duration-500 group-hover:scale-[1.03]">
                    {cat.coverImage ? (
                      <RealisticFrame
                        imageSrc={cat.coverImage}
                        alt={cat.name}
                        frameColor={globalFrameColor}
                        aspectRatio="aspect-[9/13]"
                        sizeLabel="9 × 13"
                        showWallShadow={true}
                      />
                    ) : (
                      <div className="aspect-[9/13] w-full border-[10px] border-[#171717] bg-white shadow-[0_14px_28px_rgba(0,0,0,0.16)] flex flex-col items-center justify-center p-4 text-center">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B69A78]">
                          WALLORA
                        </span>
                        <span className="mt-2 font-display text-sm font-bold text-[#171717] leading-snug">
                          {cat.name}
                        </span>
                        <span className="mt-1.5 text-[10px] text-neutral-400">
                          9 × 13&quot; A4
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-3 sm:p-4 flex flex-col gap-2 w-full">
                  <div className="flex items-start justify-between gap-2 w-full">
                    <div className="min-w-0">
                      <h2 className="font-display text-sm sm:text-base font-bold text-neutral-900 truncate">
                        {cat.name}
                      </h2>
                      <p className="text-[11px] font-medium text-neutral-500 mt-0.5">
                        {cat.count} {cat.count === 1 ? 'Frame' : 'Frames'} • 9×13&quot;
                      </p>
                    </div>
                    <span className="w-7 h-7 rounded-full border border-[#E9E5DF] group-hover:bg-neutral-900 group-hover:border-neutral-900 group-hover:text-white flex items-center justify-center text-neutral-700 shrink-0 transition-colors">
                      <ArrowRight size={13} />
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#E9E5DF]/70 flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm sm:text-base font-bold text-neutral-900">
                        ₹{currentUnitPrice}
                      </span>
                      <span className="text-[11px] text-neutral-400 line-through">
                        ₹{compareUnitPrice}
                      </span>
                    </div>
                    <span className="text-[10px] font-medium text-neutral-500">
                      {borderWidth}&quot; • {sheetType === 'acrylic' ? 'Acrylic' : 'Glass'}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-[#E9E5DF]">
            <h3 className="font-display text-xl font-bold text-neutral-900 mb-2">
              {selectedCategory ? `${selectedCategory} — Artwork Coming Soon` : 'No framed art found'}
            </h3>
            {selectedCategory && (
              <p className="text-xs text-neutral-500 mb-3">
                Add images inside <code className="text-neutral-800 font-mono">src/assets/{selectedCategory}</code> to show them here.
              </p>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-2 px-5 py-2 bg-neutral-900 text-white rounded-lg text-xs font-semibold"
            >
              Back to All Categories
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
