import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Heart, Check, ChevronDown, Truck } from 'lucide-react';
import { FRAME_CATALOG } from '@/data/frameCatalog';
import FrameProductCard from '@/components/FrameProductCard';
import FrameAssetMockup from '@/components/FrameAssetMockup';
import { BeveledFrameShell } from '@/components/RealisticFrame';
import {
  WALLORA_FRAME_DESIGNS,
  getFrameDesignById,
  type FrameDesignId,
} from '@/data/frameDesigns';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

const FINISH_OPTIONS = [
  { label: 'Matte Black', hex: '#171717' },
  { label: 'Dark Chocolate', hex: '#3B2316' },
  { label: 'Warm Oak', hex: '#A6784B' },
  { label: 'Champagne Gold', hex: '#B69A78' },
  { label: 'Ivory White', hex: '#F5F3EF' },
];

type GalleryAngle = 'product' | 'lifestyle' | 'closeup' | 'dimensions';

const FrameProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const item = FRAME_CATALOG.find((f) => f.id === id);

  const [activeAngle, setActiveAngle] = useState<GalleryAngle>('product');
  const [selectedColor, setSelectedColor] = useState<string>(item?.color || 'Matte Black');
  const [selectedDesignId, setSelectedDesignId] = useState<FrameDesignId>(
    item?.frameDesignId || (item?.hasWhitePati ? 'white-pati-classic' : 'classic-borderless')
  );
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>('materials');

  if (!item) {
    return (
      <div className="py-32 bg-[#F5F3EF] text-center px-4">
        <h1 className="text-3xl font-semibold text-[#171717] mb-4">Frame Not Found</h1>
        <Link
          to="/shop"
          className="inline-block px-7 py-3 bg-[#171717] text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px]"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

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

  const activeFinishHex =
    FINISH_OPTIONS.find((f) => f.label === selectedColor)?.hex || '#171717';
  const lifestyleImg = item.galleryImages[1] || item.image;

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
    setTimeout(() => setAddedToast(false), 2200);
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

  const accordionRows = [
    {
      id: 'materials',
      title: 'Materials & Craftsmanship',
      body: `${item.material} profile hand-finished in ${selectedColor} with internal corner-key reinforcement.`,
    },
    {
      id: 'dimensions',
      title: 'Frame Dimensions',
      body: `Outer dimensions: ${item.dimensions}. Inner display aperture: ${item.innerDimensions}.`,
    },
    {
      id: 'glass',
      title: 'Acrylic Glass Front',
      body: 'Crystal-clear, UV-filtered shatterproof 2mm acrylic front offering true color fidelity without mirror glare.',
    },
    {
      id: 'backboard',
      title: 'MDF Backboard & Hanging Hardware',
      body: 'Moisture-resistant high-density MDF backboard with swivel metal tabs and pre-installed portrait/landscape D-ring hooks.',
    },
    {
      id: 'packaging',
      title: 'Protective Packaging',
      body: 'Delivered in reinforced corner protectors, foam sleeves, and 5-ply corrugated outer cartons for transit safety.',
    },
  ];

  const related = FRAME_CATALOG.filter((f) => f.id !== item.id).slice(0, 4);

  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#171717] pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 lg:pt-12">
        <div className="text-[11px] uppercase tracking-[0.18em] text-[#777777] mb-8 flex items-center gap-2">
          <Link to="/" className="hover:text-[#171717]">Home</Link>
          <span>/</span>
          <Link to={`/shop/${item.categorySlug}`} className="hover:text-[#171717]">
            {item.categoryLabel}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Multi-Angle Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[4/4] bg-[#F5F3EF] rounded-[2px] flex items-center justify-center relative overflow-hidden p-8 sm:p-14">
              {activeAngle === 'product' && (
                selectedColor === 'Matte Black' ? (
                  <FrameAssetMockup
                    designId={selectedDesign.id}
                    imageSrc={item.image}
                    alt={item.title}
                    className="w-4/5 h-4/5 !shadow-none"
                  />
                ) : (
                  <BeveledFrameShell
                    finish={selectedColor}
                    thicknessPx={12}
                    showGlassReflection={true}
                    className="w-4/5 h-4/5"
                    contentStyle={{
                      backgroundColor: selectedDesign.hasWhitePati ? '#FFFFFF' : '#171717',
                      padding:
                        selectedDesign.id === 'white-pati-museum'
                          ? '22px'
                          : selectedDesign.hasWhitePati
                          ? '14px'
                          : '0px',
                    }}
                  >
                    <div className="w-full h-full overflow-hidden">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                  </BeveledFrameShell>
                )
              )}

              {activeAngle === 'lifestyle' && (
                <img
                  src={lifestyleImg}
                  alt={`${item.title} interior mockup`}
                  className="w-full h-full object-cover"
                />
              )}

              {activeAngle === 'closeup' && (
                <div className="w-full h-full flex items-center justify-center overflow-hidden bg-[#EBE7DF]">
                  <img
                    src={selectedDesign.image}
                    alt="Frame corner detail"
                    className="w-[140%] h-[140%] object-cover object-left-top scale-110"
                  />
                </div>
              )}

              {activeAngle === 'dimensions' && (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-6">
                  <div
                    className="w-56 h-72 border-[10px] flex items-center justify-center bg-white relative"
                    style={{ borderColor: activeFinishHex }}
                  >
                    <div className="border border-dashed border-[#777777] w-40 h-56 flex flex-col items-center justify-center p-4">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#777777]">
                        Inner Window
                      </span>
                      <span className="text-sm font-semibold text-[#171717] mt-1">
                        {item.innerDimensions}
                      </span>
                    </div>
                    <span className="absolute -bottom-8 text-xs font-medium text-[#171717]">
                      Outer: {item.dimensions}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 4 Angle Selector Thumbnails */}
            <div className="grid grid-cols-4 gap-3">
              {(
                [
                  { id: 'product', label: 'Studio View' },
                  { id: 'lifestyle', label: 'Room Mockup' },
                  { id: 'closeup', label: 'Frame Corner' },
                  { id: 'dimensions', label: 'Dimensions' },
                ] as const
              ).map((angle) => (
                <button
                  key={angle.id}
                  type="button"
                  onClick={() => setActiveAngle(angle.id)}
                  className={`py-3 border text-[11px] font-medium uppercase tracking-[0.14em] rounded-[2px] transition-colors ${
                    activeAngle === angle.id
                      ? 'border-[#171717] bg-[#171717] text-white'
                      : 'border-[#E9E5DF] bg-[#FFFFFF] text-[#777777] hover:border-[#171717] hover:text-[#171717]'
                  }`}
                >
                  {angle.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Info, Variants & Details Accordion */}
          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-3 pb-6 border-b border-[#E9E5DF]">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
                {item.size} Collection
              </p>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#171717]">
                {item.title}
              </h1>
              <div className="flex items-baseline gap-3 pt-1">
                <span className="text-2xl font-semibold text-[#171717]">
                  ₹{unitPrice * quantity}
                </span>
                {unitOriginalPrice > unitPrice && (
                  <span className="text-sm text-[#777777] line-through font-light">
                    ₹{unitOriginalPrice * quantity}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#777777] font-light leading-relaxed pt-1">
                {item.description}
              </p>
            </div>

            {/* Frame Style / Border */}
            {/* Frame Style / White Pati Selector temporarily hidden
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] text-[#777777] font-medium">
                  Frame Style
                </span>
                <span className="font-medium text-[#171717]">{selectedDesign.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {WALLORA_FRAME_DESIGNS.map((design) => {
                  const active = selectedDesign.id === design.id;
                  return (
                    <button
                      key={design.id}
                      type="button"
                      onClick={() => setSelectedDesignId(design.id)}
                      className={`p-2.5 border text-left flex items-center gap-3 rounded-[2px] transition-colors ${
                        active
                          ? 'border-[#171717] bg-[#F5F3EF]'
                          : 'border-[#E9E5DF] bg-white hover:border-[#171717]'
                      }`}
                    >
                      <img
                        src={design.image}
                        alt={design.shortName}
                        className="w-9 h-11 object-contain bg-[#F5F3EF] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#171717] truncate">
                          {design.shortName}
                        </p>
                        <p className="text-[10px] text-[#777777] mt-0.5">
                          {design.hasWhitePati ? `White Pati (+₹${design.premiumAddon})` : 'Standard'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            */}

            {/* Finish Swatches */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] text-[#777777] font-medium">
                  Finish
                </span>
                <span className="font-medium text-[#171717]">{selectedColor}</span>
              </div>
              <div className="flex items-center gap-3">
                {FINISH_OPTIONS.map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    onClick={() => setSelectedColor(f.label)}
                    title={f.label}
                    className={`w-8 h-8 rounded-full border border-black/15 transition-transform ${
                      selectedColor === f.label
                        ? 'ring-2 ring-[#171717] ring-offset-2 scale-105'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: f.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#E9E5DF] rounded-[2px]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-3 text-[#171717] hover:bg-[#F5F3EF]"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="px-5 text-sm font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-3 text-[#171717] hover:bg-[#F5F3EF]"
                    aria-label="Increase quantity"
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
                      subtitle: `${item.dimensions} • ${selectedColor}`,
                      price: unitPrice,
                      image: item.image,
                      href: `/frame/${item.id}`,
                      kind: 'frame',
                    })
                  }
                  className={`p-3 border rounded-[2px] transition-colors ${
                    wishlisted
                      ? 'bg-[#171717] border-[#171717] text-white'
                      : 'border-[#E9E5DF] text-[#171717] hover:border-[#171717]'
                  }`}
                  aria-label="Add to Wishlist"
                >
                  <Heart size={18} strokeWidth={1.6} className={wishlisted ? 'fill-current' : ''} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="py-3.5 px-6 border border-[#171717] text-[#171717] hover:bg-[#F5F3EF] text-xs font-medium uppercase tracking-[0.16em] rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {addedToast && <Check size={14} />}
                  <span>{addedToast ? 'Added to Cart' : 'Add to Cart'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="py-3.5 px-6 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.16em] rounded-[2px] transition-colors"
                >
                  Buy Now
                </button>
              </div>

              <div className="pt-2 flex items-center gap-2 text-xs text-[#777777]">
                <Truck size={14} strokeWidth={1.6} className="text-[#171717]" />
                <span>Complimentary express shipping across India above ₹699. Dispatches in 2–3 days.</span>
              </div>
            </div>

            {/* Product Details Accordion */}
            <div className="border-t border-[#E9E5DF] divide-y divide-[#E9E5DF] pt-2">
              {accordionRows.map((row) => {
                const isOpen = openAccordion === row.id;
                return (
                  <div key={row.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : row.id)}
                      className="w-full py-4 flex items-center justify-between text-left text-xs font-medium uppercase tracking-[0.16em] text-[#171717]"
                    >
                      <span>{row.title}</span>
                      <ChevronDown
                        size={15}
                        className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-sm text-[#777777] font-light leading-relaxed">
                        {row.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-24 pt-16 border-t border-[#E9E5DF]">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#171717] mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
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
