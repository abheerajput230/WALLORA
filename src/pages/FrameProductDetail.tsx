import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Heart, Check, ShieldCheck, Truck, Star } from 'lucide-react';
import { FRAME_CATALOG } from '@/data/frameCatalog';
import FrameProductCard from '@/components/FrameProductCard';
import FrameAssetMockup from '@/components/FrameAssetMockup';
import {
  WALLORA_FRAME_DESIGNS,
  getFrameDesignById,
  type FrameDesignId,
} from '@/data/frameDesigns';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

const FINISH_OPTIONS = ['Matte Black', 'Dark Chocolate', 'Warm Oak', 'Champagne Gold', 'Ivory White'];

const FrameProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const item = FRAME_CATALOG.find((f) => f.id === id);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>(item?.color || 'Matte Black');
  const [selectedDesignId, setSelectedDesignId] = useState<FrameDesignId>(
    item?.frameDesignId || (item?.hasWhitePati ? 'white-pati-classic' : 'classic-borderless')
  );
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  if (!item) {
    return (
      <div className="py-28 bg-[#FAF7F2] text-center px-4">
        <h1 className="font-display text-3xl font-semibold text-[#2A1810] mb-3">
          Frame Not Found
        </h1>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 bg-[#2A1810] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const gallery = item.galleryImages.length > 0 ? item.galleryImages : [item.image];
  const wishlisted = isWishlisted(item.id);

  const defaultDesign = getFrameDesignById(
    item.frameDesignId || (item.hasWhitePati ? 'white-pati-classic' : 'classic-borderless')
  );
  const selectedDesign = getFrameDesignById(selectedDesignId);
  const baseNormalPrice = item.hasWhitePati ? item.price - defaultDesign.premiumAddon : item.price;
  const baseNormalOriginal = item.hasWhitePati
    ? item.originalPrice - defaultDesign.premiumAddon
    : item.originalPrice;
  const unitPrice = baseNormalPrice + selectedDesign.premiumAddon;
  const unitOriginalPrice = baseNormalOriginal + selectedDesign.premiumAddon;

  const COLOR_HEX: Record<string, string> = {
    'Matte Black': '#191919',
    'Dark Chocolate': '#3B2316',
    'Warm Oak': '#A6784B',
    'Champagne Gold': '#C69749',
    'Ivory White': '#F5F1E8',
  };

  const cartProduct = {
    id: `${item.id}-${selectedDesign.id}`,
    title: item.title,
    slug: item.slug,
    category: item.categoryLabel,
    subcategory: selectedDesign.name,
    tags: [item.size, selectedColor, selectedDesign.shortName, item.material],
    image: item.image,
    description: `${item.description} (${selectedDesign.name})`,
    paperQuality: `${item.material} • ${item.dimensions}`,
    rating: item.rating,
    reviews: item.reviews,
  };

  const handleAddToCart = () => {
    addItem(
      cartProduct,
      item.size,
      true,
      selectedColor,
      quantity,
      unitPrice,
      `${item.dimensions} • ${selectedDesign.shortName}`
    );
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2400);
  };

  const handleBuyNow = () => {
    addItem(
      cartProduct,
      item.size,
      true,
      selectedColor,
      quantity,
      unitPrice,
      `${item.dimensions} • ${selectedDesign.shortName}`
    );
    navigate('/checkout');
  };

  const related = FRAME_CATALOG.filter((f) => f.id !== item.id).slice(0, 4);

  return (
    <div className="bg-[#FAF7F2] min-h-screen text-[#2A1810] pb-20">
      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="text-xs text-[#6E5E50] mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-[#2A1810]">Home</Link>
          <span>/</span>
          <Link to={`/shop/${item.categorySlug}`} className="hover:text-[#2A1810]">
            {item.categoryLabel}
          </Link>
          <span>/</span>
          <span className="text-[#2A1810] font-semibold">{item.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Image Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="aspect-[4/4] bg-[#F3EDE3] border border-[#E5DCCD] p-8 sm:p-10 flex flex-col items-center justify-center relative">
              <span
                className={`absolute top-4 left-4 z-10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${
                  selectedDesign.hasWhitePati
                    ? 'bg-[#C69749] text-[#2A1810]'
                    : 'bg-[#2A1810] text-[#FAF7F2]'
                }`}
              >
                {selectedDesign.tierLabel}
              </span>

              {selectedColor === 'Matte Black' ? (
                <FrameAssetMockup
                  designId={selectedDesign.id}
                  imageSrc={gallery[activeImageIdx] || item.image}
                  alt={item.title}
                  className="w-4/5 h-4/5"
                />
              ) : (
                <div
                  className="w-4/5 h-4/5 p-3 shadow-[12px_18px_32px_rgba(30,16,8,0.24)] transition-colors duration-300"
                  style={{ backgroundColor: COLOR_HEX[selectedColor] || '#191919' }}
                >
                  <div
                    className="w-full h-full transition-all duration-200 overflow-hidden"
                    style={{
                      backgroundColor: selectedDesign.hasWhitePati ? '#FAF7F2' : '#111111',
                      padding:
                        selectedDesign.id === 'white-pati-museum'
                          ? '22px'
                          : selectedDesign.hasWhitePati
                          ? '14px'
                          : '0px',
                    }}
                  >
                    <img
                      src={gallery[activeImageIdx] || item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-square border overflow-hidden ${
                      activeImageIdx === idx ? 'border-[#2A1810]' : 'border-[#E5DCCD]'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="lg:col-span-6 bg-white border border-[#E5DCCD] p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs text-[#A87B34] font-semibold uppercase tracking-widest mb-1.5">
                <span>{item.categoryLabel}</span>
                <span className="inline-flex items-center gap-1 text-[#2A1810]">
                  <Star size={13} className="fill-[#C69749] text-[#C69749]" />
                  {item.rating} ({item.reviews} reviews)
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1810]">
                {item.title}
              </h1>
            </div>

            <div className="flex items-baseline gap-3 pb-5 border-b border-[#EFE7DA]">
              <span className="font-display text-3xl font-bold text-[#2A1810]">
                ₹{unitPrice * quantity}
              </span>
              <span className="text-sm text-[#9C8D7E] line-through">
                ₹{unitOriginalPrice * quantity}
              </span>
              <span className="ml-auto text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 border border-[#E5DCCD] bg-[#FAF7F2] text-[#A87B34]">
                {selectedDesign.hasWhitePati ? 'White Pati • Premium' : 'No White Pati • Normal'}
              </span>
            </div>

            <p className="text-sm text-[#5C4938] leading-relaxed">{item.description}</p>

            {/* Dimensions Specs */}
            <div className="grid grid-cols-2 gap-3 p-4 bg-[#FAF7F2] border border-[#E5DCCD] text-xs">
              <div>
                <span className="text-[#6E5E50] block">Outer Size</span>
                <strong className="text-[#2A1810]">{item.dimensions}</strong>
              </div>
              <div>
                <span className="text-[#6E5E50] block">Inner Aperture</span>
                <strong className="text-[#2A1810]">{item.innerDimensions}</strong>
              </div>
              <div>
                <span className="text-[#6E5E50] block">Material</span>
                <strong className="text-[#2A1810]">{item.material}</strong>
              </div>
              <div>
                <span className="text-[#6E5E50] block">Profile Style</span>
                <strong className="text-[#2A1810]">{item.style}</strong>
              </div>
            </div>

            {/* Frame Design & Border Tier (Normal vs White Pati Premium) */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#2A1810] block mb-2.5">
                Frame Design Style:{' '}
                <span className="text-[#A87B34]">{selectedDesign.name}</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {WALLORA_FRAME_DESIGNS.map((design) => {
                  const active = selectedDesign.id === design.id;
                  return (
                    <button
                      key={design.id}
                      type="button"
                      onClick={() => setSelectedDesignId(design.id)}
                      className={`p-2.5 border text-left flex items-center gap-3 transition-all ${
                        active
                          ? 'bg-[#2A1810] text-[#FAF7F2] border-[#2A1810]'
                          : 'bg-[#FAF7F2] text-[#2A1810] border-[#D8CBB8] hover:border-[#A87B34]'
                      }`}
                    >
                      <img
                        src={design.image}
                        alt={design.shortName}
                        className="w-10 h-12 object-contain bg-white border border-black/15 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{design.shortName}</p>
                        <p
                          className={`text-[10px] font-bold mt-0.5 ${
                            design.hasWhitePati
                              ? active
                                ? 'text-[#DFB871]'
                                : 'text-[#A87B34]'
                              : active
                              ? 'text-[#E5DCCD]'
                              : 'text-[#6E5E50]'
                          }`}
                        >
                          {design.hasWhitePati
                            ? `Premium White Pati (+₹${design.premiumAddon})`
                            : 'Normal (No Pati)'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Finish Selector */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#2A1810] block mb-2">
                Frame Color: <span className="text-[#A87B34]">{selectedColor}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {FINISH_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-3 py-2 border text-xs font-semibold transition-colors ${
                      selectedColor === c
                        ? 'bg-[#2A1810] text-white border-[#2A1810]'
                        : 'bg-[#FAF7F2] text-[#2A1810] border-[#D8CBB8]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Wishlist */}
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#D8CBB8] bg-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 hover:bg-[#EDE4D6]"
                >
                  <Minus size={14} />
                </button>
                <span className="px-5 text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-3 hover:bg-[#EDE4D6]"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    id: item.id,
                    title: item.title,
                    subtitle: `${item.dimensions} • ${selectedColor} • ${selectedDesign.shortName}`,
                    price: unitPrice,
                    image: item.image,
                    href: `/frame/${item.id}`,
                    kind: 'frame',
                  })
                }
                className={`p-3 border ${
                  wishlisted
                    ? 'bg-[#2A1810] border-[#2A1810] text-[#DFB871]'
                    : 'bg-white border-[#D8CBB8] text-[#2A1810]'
                }`}
                aria-label="Add to Wishlist"
              >
                <Heart size={18} className={wishlisted ? 'fill-current' : ''} />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                className="py-3.5 px-5 border border-[#2A1810] bg-white hover:bg-[#F3EDE3] text-[#2A1810] text-xs font-semibold uppercase tracking-[0.14em] flex items-center justify-center gap-2"
              >
                {addedToast ? <Check size={15} /> : <ShoppingBag size={15} />}
                <span>{addedToast ? 'Added to Cart' : 'Add to Cart'}</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="py-3.5 px-5 bg-[#2A1810] hover:bg-[#3F261A] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Buy Now
              </button>
            </div>

            <div className="pt-4 border-t border-[#EFE7DA] space-y-2 text-xs text-[#6E5E50]">
              <p className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-[#A87B34]" />
                <span>Includes shatterproof acrylic front &amp; pre-installed wall mounting hooks</span>
              </p>
              <p className="flex items-center gap-2">
                <Truck size={15} className="text-[#A87B34]" />
                <span>Free express shipping on orders above ₹699</span>
              </p>
            </div>
          </div>
        </div>

        {/* Related Frames */}
        <div className="mt-20 pt-12 border-t border-[#E5DCCD]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A1810] mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((r) => (
              <FrameProductCard key={r.id} item={r} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FrameProductDetail;
