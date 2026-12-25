import { Link } from 'react-router-dom';
import { Heart, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';

const Wishlist = () => {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();

  return (
    <div className="bg-[#FFFFFF] text-[#171717] min-h-[70vh] py-12 lg:py-16">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E9E5DF] mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#171717] font-semibold mb-2">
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
              className="text-xs uppercase tracking-wider text-[#777777] hover:text-[#171717] underline underline-offset-4 self-start sm:self-end"
            >
              Clear All Saved Items
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="border border-[#E9E5DF] bg-white py-16 px-6 text-center max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 mx-auto border border-[#E9E5DF] bg-[#F5F3EF] flex items-center justify-center text-[#171717]">
              <Heart className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-medium">Your Wishlist is Empty</h2>
            <p className="text-sm text-[#777777] leading-relaxed">
              Save your favourite frames and curated gallery wall collections while browsing to
              compare sizes and finishes later.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                to="/shop/all"
                className="bg-[#171717] text-[#FFFFFF] px-5 py-2.5 text-sm font-medium hover:bg-[#171717] transition-colors"
              >
                Explore Shop Frames
              </Link>
              <Link
                to="/gallery-walls"
                className="border border-[#171717] text-[#171717] px-5 py-2.5 text-sm font-medium hover:bg-[#171717] hover:text-[#FFFFFF] transition-colors"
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
                className="border border-[#E9E5DF] bg-white flex flex-col justify-between group"
              >
                <Link to={item.href} className="block bg-[#F5F3EF] aspect-[4/3] overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.18em] text-[#777777]">
                      WALLORA {item.kind === 'gallery-wall' ? 'Gallery Wall' : 'Frame'}
                    </div>
                  )}
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#171717] font-semibold mb-1">
                      {item.kind === 'gallery-wall' ? 'Gallery Wall Collection' : 'Photo Frame'}
                    </p>
                    <Link to={item.href} className="block">
                      <h2 className="font-display text-lg font-medium hover:text-[#171717] transition-colors">
                        {item.title}
                      </h2>
                    </Link>
                    <p className="text-xs text-[#777777] mt-1">{item.subtitle}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E9E5DF] flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#171717]">
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="p-2 border border-[#E9E5DF] text-[#777777] hover:text-red-700 hover:border-red-300 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <Link
                        to={item.href}
                        className="inline-flex items-center gap-1.5 bg-[#171717] text-[#FFFFFF] px-3.5 py-2 text-xs font-medium hover:bg-[#171717] transition-colors"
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
