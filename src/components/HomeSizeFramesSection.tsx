import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { SIZE_FRAME_CATALOG } from '@/data/sizeFrameCatalog';
import { getNormalSinglePrice } from '@/data/websitePriceList';
import { useWishlist } from '@/context/WishlistContext';

type SortMode = 'default' | 'price-asc' | 'price-desc';

export const HomeSizeFramesSection: React.FC = () => {
  const [sortBy, setSortBy] = useState<SortMode>('default');
  const { isWishlisted, toggleWishlist } = useWishlist();

  const itemsWithPrices = useMemo(() => {
    const mapped = SIZE_FRAME_CATALOG.map((item) => ({
      ...item,
      price: getNormalSinglePrice(item.sizeKey, '0.75'),
    }));

    if (sortBy === 'price-asc') {
      return [...mapped].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...mapped].sort((a, b) => b.price - a.price);
    }
    return mapped;
  }, [sortBy]);

  return (
    <section className="py-14 lg:py-20 bg-[#FFFFFF] border-b border-[#E9E5DF]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Bar matching reference screenshots */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#171717]">
              Shop By Frame Size
            </h2>
            <p className="text-xs sm:text-sm text-[#777777] mt-1">
              Showing 1–{itemsWithPrices.length} of {itemsWithPrices.length} results • Matte Black Clear Glass Frames (300 GSM Print Included)
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              aria-label="Sort frames"
              className="px-3.5 py-2 text-xs font-medium text-[#171717] bg-white border border-[#E9E5DF] rounded-[4px] focus:outline-none focus:border-[#171717] cursor-pointer"
            >
              <option value="default">Default sorting</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
        </div>

        {/* Size Frame Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {itemsWithPrices.map((item) => {
            const wishId = `size-frame-${item.slug}`;
            const wished = isWishlisted(wishId);

            return (
              <div key={item.slug} className="group flex flex-col">
                <div className="relative aspect-square rounded-2xl overflow-hidden border border-[#E9E5DF] bg-[#F3EAE0] shadow-[0_2px_10px_rgba(23,23,23,0.03)] group-hover:shadow-md transition-all duration-300">
                  <Link to={`/size-frame/${item.slug}`} className="block w-full h-full">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>

                  {/* Wishlist Heart Pill (top-right) */}
                  <button
                    type="button"
                    aria-label={`Save ${item.title} to wishlist`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist({
                        id: wishId,
                        title: item.title,
                        subtitle: `${item.posterSpec} • Clear Glass`,
                        price: item.price,
                        image: item.image,
                        href: `/size-frame/${item.slug}`,
                        kind: 'frame',
                      });
                    }}
                    className="absolute top-3 right-3 z-20 w-9 h-9 rounded-xl bg-white/95 hover:bg-white border border-black/5 shadow-sm flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
                  >
                    <Heart
                      size={16}
                      className={wished ? 'fill-rose-500 text-rose-500' : 'text-[#555555]'}
                    />
                  </button>
                </div>

                {/* Title & Starting Price below card */}
                <Link to={`/size-frame/${item.slug}`} className="pt-3 space-y-0.5 block">
                  <h3 className="text-sm font-medium text-[#171717] group-hover:text-[#777777] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm font-bold text-[#171717] tabular-nums">
                    ₹{item.price}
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

export default HomeSizeFramesSection;
