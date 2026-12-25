import { Link } from 'react-router-dom';
import { Heart, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';

const Wishlist = () => {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();

  return (
    <div className="bg-[#FAF7F2] text-[#2A1810] min-h-[70vh] py-12 lg:py-16">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5DCCD] mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#A87B34] font-semibold mb-2">
              Curated Selections
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium">
              Your Saved Wishlist ({items.length})
            </h1>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="text-xs uppercase tracking-wider text-[#7A6356] hover:text-[#2A1810] underline underline-offset-4 self-start sm:self-end"
            >
              Clear All Saved Items
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="border border-[#E5DCCD] bg-white py-16 px-6 text-center max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 mx-auto border border-[#E5DCCD] bg-[#F3EDE3] flex items-center justify-center text-[#A87B34]">
              <Heart className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-medium">Your Wishlist is Empty</h2>
            <p className="text-sm text-[#5C4438] leading-relaxed">
              Save your favourite frames and curated gallery wall collections while browsing to
              compare sizes and finishes later.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                to="/shop/all"
                className="bg-[#2A1810] text-[#FAF7F2] px-5 py-2.5 text-sm font-medium hover:bg-[#3D2518] transition-colors"
              >
                Explore Shop Frames
              </Link>
              <Link
                to="/gallery-walls"
                className="border border-[#2A1810] text-[#2A1810] px-5 py-2.5 text-sm font-medium hover:bg-[#2A1810] hover:text-[#FAF7F2] transition-colors"
              >
                Browse Gallery Walls
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="border border-[#E5DCCD] bg-white flex flex-col justify-between group"
              >
                <Link to={item.href} className="block bg-[#F3EDE3] aspect-[4/3] overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.18em] text-[#7A6356]">
                      WALLORA {item.kind === 'gallery-wall' ? 'Gallery Wall' : 'Frame'}
                    </div>
                  )}
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#A87B34] font-semibold mb-1">
                      {item.kind === 'gallery-wall' ? 'Gallery Wall Collection' : 'Photo Frame'}
                    </p>
                    <Link to={item.href} className="block">
                      <h2 className="font-display text-lg font-medium hover:text-[#A87B34] transition-colors">
                        {item.title}
                      </h2>
                    </Link>
                    <p className="text-xs text-[#7A6356] mt-1">{item.subtitle}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E5DCCD] flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#2A1810]">
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="p-2 border border-[#E5DCCD] text-[#7A6356] hover:text-red-700 hover:border-red-300 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <Link
                        to={item.href}
                        className="inline-flex items-center gap-1.5 bg-[#2A1810] text-[#FAF7F2] px-3.5 py-2 text-xs font-medium hover:bg-[#3D2518] transition-colors"
                      >
                        View <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
