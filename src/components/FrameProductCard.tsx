import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Check } from 'lucide-react';
import { FrameCatalogItem } from '@/data/frameCatalog';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import FrameAssetMockup from '@/components/FrameAssetMockup';

interface FrameProductCardProps {
  item: FrameCatalogItem;
}

const COLOR_DOTS: Record<string, string> = {
  'Matte Black': '#171717',
  'Dark Chocolate': '#3B2316',
  'Warm Oak': '#A6784B',
  'Champagne Gold': '#C69749',
  'Ivory White': '#F5F3EF',
};

export const FrameProductCard: React.FC<FrameProductCardProps> = ({ item }) => {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [added, setAdded] = useState(false);

  const wishlisted = isWishlisted(item.id);
  const altImage = item.galleryImages[1];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(
      {
        id: item.id,
        title: item.title,
        slug: item.slug,
        category: item.categoryLabel,
        subcategory: item.style,
        tags: [item.size, item.color, item.material],
        image: item.image,
        description: item.description,
        paperQuality: `${item.material} • ${item.dimensions}`,
        rating: item.rating,
        reviews: item.reviews,
      },
      item.size,
      true,
      item.color,
      1,
      item.price,
      item.dimensions
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      id: item.id,
      title: item.title,
      subtitle: `${item.dimensions} • ${item.color}`,
      price: item.price,
      image: item.image,
      href: `/frame/${item.id}`,
      kind: 'frame',
    });
  };

  return (
    <div className="group flex flex-col">
      <Link
        to={`/frame/${item.id}`}
        className="relative aspect-[4/5] bg-[#F5F3EF] rounded-[2px] overflow-hidden flex items-center justify-center p-5 sm:p-7"
      >
        {/* Primary Frame Presentation */}
        <div
          className={`w-full h-full flex items-center justify-center transition-all duration-500 group-hover:scale-[1.03] ${
            altImage ? 'group-hover:opacity-0' : ''
          }`}
        >
          {item.frameDesignId ? (
            <FrameAssetMockup
              designId={item.frameDesignId}
              imageSrc={item.image}
              alt={item.title}
              className="w-full h-full !shadow-none"
            />
          ) : (
            <div
              className="w-full h-full p-2.5"
              style={{ backgroundColor: COLOR_DOTS[item.color] || '#171717' }}
            >
              <div
                className="w-full h-full overflow-hidden"
                style={{
                  backgroundColor: item.hasWhitePati ? '#FFFFFF' : '#171717',
                  padding: item.hasWhitePati ? '10px' : '0px',
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}
        </div>

        {/* Alternate Interior Image on Hover */}
        {altImage && (
          <img
            src={altImage}
            alt={`${item.title} interior view`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500 pointer-events-none"
          />
        )}

        {/* Minimal Bestseller Text Label (No colorful badges) */}
        {item.isBestSeller && (
          <span className="absolute top-3 left-3 z-10 text-[10px] font-medium uppercase tracking-[0.18em] text-[#171717] bg-white/90 px-2 py-0.5 rounded-[2px]">
            Bestseller
          </span>
        )}

        {/* Minimal Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Save to Wishlist"
          className={`absolute top-3 right-3 z-10 p-1.5 rounded-[2px] transition-colors ${
            wishlisted
              ? 'bg-[#171717] text-white'
              : 'bg-white/90 text-[#171717] hover:bg-[#171717] hover:text-white'
          }`}
        >
          <Heart size={14} strokeWidth={1.6} className={wishlisted ? 'fill-current' : ''} />
        </button>

        {/* Quick Add Slide-Up Strip */}
        <button
          type="button"
          onClick={handleQuickAdd}
          className="absolute inset-x-3 bottom-3 z-10 py-2.5 bg-[#171717]/95 hover:bg-[#171717] text-white text-[11px] font-medium uppercase tracking-[0.16em] rounded-[2px] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex items-center justify-center gap-1.5"
        >
          {added ? (
            <>
              <Check size={13} />
              <span>Added to Bag</span>
            </>
          ) : (
            <span>Quick Add</span>
          )}
        </button>
      </Link>

      {/* Clean Consistent Product Metadata */}
      <Link to={`/frame/${item.id}`} className="pt-3.5 flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1">
          <h3 className="text-sm font-medium text-[#171717] group-hover:text-[#777777] transition-colors line-clamp-2 leading-snug">
            {item.title}
          </h3>
          <p className="text-xs text-[#777777] font-light">
            {item.size} Frame • {item.color}
          </p>
        </div>

        <div className="flex items-baseline gap-2 pt-0.5">
          <span className="text-base font-semibold text-[#171717] tabular-nums">
            ₹{item.price}
          </span>
          {item.originalPrice > item.price && (
            <span className="text-xs text-[#777777] line-through font-light tabular-nums">
              ₹{item.originalPrice}
            </span>
          )}
        </div>
      </Link>
    </div>
  );
};

export default FrameProductCard;
