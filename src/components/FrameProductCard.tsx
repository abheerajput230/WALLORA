import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { FrameCatalogItem } from '@/data/frameCatalog';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import FrameAssetMockup from '@/components/FrameAssetMockup';

interface FrameProductCardProps {
  item: FrameCatalogItem;
}

const COLOR_DOTS: Record<string, string> = {
  'Matte Black': '#191919',
  'Dark Chocolate': '#3B2316',
  'Warm Oak': '#A6784B',
  'Champagne Gold': '#C69749',
  'Ivory White': '#F5F1E8',
};

export const FrameProductCard: React.FC<FrameProductCardProps> = ({ item }) => {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(item.id);

  const handleAdd = (e: React.MouseEvent) => {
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
    <div className="group bg-white border border-[#E5DCCD] hover:border-[#C69749] transition-all duration-300 flex flex-col">
      <Link
        to={`/frame/${item.id}`}
        className="relative block aspect-[4/5] bg-[#F3EDE3] overflow-hidden p-5 sm:p-6 flex items-center justify-center"
      >
        {/* Authentic PNG Frame Mockup for Matte Black / Designated PNG Frames, or Moulding Frame */}
        {item.frameDesignId ? (
          <FrameAssetMockup
            designId={item.frameDesignId}
            imageSrc={item.image}
            alt={item.title}
            className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="w-full h-full p-2.5 shadow-[8px_14px_24px_rgba(32,18,10,0.22)] transition-transform duration-500 group-hover:scale-[1.03]"
            style={{
              backgroundColor: COLOR_DOTS[item.color] || '#191919',
            }}
          >
            <div
              className="w-full h-full overflow-hidden"
              style={{
                backgroundColor: item.hasWhitePati ? '#FAF7F2' : '#111111',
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

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Save to Wishlist"
          className={`absolute top-3 right-3 z-10 p-2 border transition-colors ${
            wishlisted
              ? 'bg-[#2A1810] border-[#2A1810] text-[#DFB871]'
              : 'bg-white/90 border-[#E5DCCD] text-[#3D2518] hover:border-[#2A1810]'
          }`}
        >
          <Heart size={15} className={wishlisted ? 'fill-current' : ''} />
        </button>

        {item.hasWhitePati ? (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-[#C69749] text-[#2A1810] text-[10px] font-bold uppercase tracking-widest">
            White Pati • Premium
          </span>
        ) : item.isBestSeller ? (
          <span className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-[#2A1810] text-[#FAF7F2] text-[10px] font-semibold uppercase tracking-widest">
            Best Seller
          </span>
        ) : null}
      </Link>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-[11px] text-[#7A6A5C] uppercase tracking-wider mb-1">
            <span>{item.size} Frame</span>
            <span className="inline-flex items-center gap-1 text-[#2A1810] font-semibold">
              <Star size={11} className="fill-[#C69749] text-[#C69749]" />
              {item.rating}
            </span>
          </div>

          <Link
            to={`/frame/${item.id}`}
            className="font-display text-base sm:text-lg font-semibold text-[#2A1810] group-hover:text-[#A87B34] transition-colors line-clamp-1"
          >
            {item.title}
          </Link>

          <div className="flex items-center gap-2 mt-1.5 text-xs text-[#6E5E50]">
            <span
              className="w-3 h-3 rounded-full border border-black/20 shrink-0"
              style={{ backgroundColor: COLOR_DOTS[item.color] || '#191919' }}
            />
            <span className="truncate">
              {item.color} • {item.dimensions}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-[#EFE7DA] flex items-center justify-between gap-2">
          <div>
            <span className="text-base sm:text-lg font-bold text-[#2A1810]">₹{item.price}</span>
            <span className="text-xs text-[#9C8D7E] line-through ml-1.5">
              ₹{item.originalPrice}
            </span>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="px-3.5 py-2 bg-[#2A1810] hover:bg-[#3F261A] text-[#FAF7F2] text-xs font-semibold tracking-wide flex items-center gap-1.5 transition-colors"
          >
            <ShoppingBag size={13} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FrameProductCard;
