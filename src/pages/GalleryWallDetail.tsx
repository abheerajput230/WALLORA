import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Minus,
  Plus,
  ShoppingBag,
  Heart,
  Check,
  ShieldCheck,
  Hammer,
  PackageCheck,
} from 'lucide-react';
import GalleryLayoutMockup from '@/components/GalleryLayoutMockup';
import {
  GALLERY_WALL_COLLECTIONS,
  WALLORA_FRAME_SPECS,
  getSizeBreakdown,
} from '@/data/galleryWallCollections';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

type PreviewTab = 'room-mockup' | 'dimensions-blueprint' | 'interior-photo-1' | 'interior-photo-2';

const GalleryWallDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const collection = GALLERY_WALL_COLLECTIONS.find((c) => c.slug === slug);

  const [selectedFinish, setSelectedFinish] = useState<string>(
    collection?.availableFinishes[0] || 'Matte Black'
  );
  const [previewTab, setPreviewTab] = useState<PreviewTab>('interior-photo-1');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedToast, setAddedToast] = useState<boolean>(false);

  if (!collection) {
    return (
      <div className="py-28 bg-[#FAF7F2] text-center px-4">
        <h1 className="font-display text-3xl font-semibold text-[#2A1810] mb-3">
          Gallery Wall Set Not Found
        </h1>
        <Link
          to="/gallery-walls"
          className="inline-block px-6 py-3 bg-[#2A1810] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Explore All Gallery Walls
        </Link>
      </div>
    );
  }

  const breakdown = getSizeBreakdown(collection.placements);
  const wishlisted = isWishlisted(collection.id);

  const buildCartProduct = () => ({
    id: collection.id,
    title: `${collection.name} Gallery Wall (${collection.totalFrames} Frames)`,
    slug: `gallery-${collection.slug}`,
    category: 'Gallery Wall Collections',
    subcategory: collection.roomStyle,
    tags: [selectedFinish, `${collection.totalFrames} Frames`],
    image: collection.previewPhotos[0],
    description: collection.description,
    paperQuality: `${collection.totalFrames} Frames • Hanging Template Included`,
    rating: 4.9,
    reviews: 120,
  });

  const handleAddToCart = () => {
    addItem(
      buildCartProduct(),
      `${collection.totalFrames}-Frame Set`,
      true,
      selectedFinish,
      quantity,
      collection.price,
      breakdown.map((b) => `${b.count}× ${b.spec.name}`).join(' + ')
    );
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2400);
  };

  const handleBuyNow = () => {
    addItem(
      buildCartProduct(),
      `${collection.totalFrames}-Frame Set`,
      true,
      selectedFinish,
      quantity,
      collection.price,
      breakdown.map((b) => `${b.count}× ${b.spec.name}`).join(' + ')
    );
    navigate('/checkout');
  };

  const otherCollections = GALLERY_WALL_COLLECTIONS.filter(
    (c) => c.slug !== collection.slug
  ).slice(0, 3);

  return (
    <div className="bg-[#FAF7F2] min-h-screen text-[#2A1810] pb-20">
      <div className="container mx-auto px-4 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="text-xs text-[#6E5E50] mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-[#2A1810]">Home</Link>
          <span>/</span>
          <Link to="/gallery-walls" className="hover:text-[#2A1810]">Gallery Walls</Link>
          <span>/</span>
          <span className="text-[#2A1810] font-semibold">{collection.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Large Room Mockup & Multiple Preview Views */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white border border-[#E5DCCD] p-2">
              {previewTab === 'room-mockup' && (
                <GalleryLayoutMockup
                  collection={collection}
                  finish={selectedFinish}
                  showRoomSofa={true}
                />
              )}
              {previewTab === 'dimensions-blueprint' && (
                <GalleryLayoutMockup
                  collection={collection}
                  finish={selectedFinish}
                  showDimensionsOverlay={true}
                  showRoomSofa={false}
                />
              )}
              {previewTab === 'interior-photo-1' && (
                <div className="aspect-[16/11] overflow-hidden bg-[#F3EDE3]">
                  <img
                    src={collection.previewPhotos[0]}
                    alt={`${collection.name} interior view 1`}
                    className="w-full h-full object-contain bg-[#F3EDE3]"
                  />
                </div>
              )}
              {previewTab === 'interior-photo-2' && (
                <div className="aspect-[16/11] overflow-hidden bg-[#F3EDE3]">
                  <img
                    src={collection.previewPhotos[1] || collection.previewPhotos[0]}
                    alt={`${collection.name} interior view 2`}
                    className="w-full h-full object-contain bg-[#F3EDE3]"
                  />
                </div>
              )}
            </div>

            {/* Thumbnail Preview Selector */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { id: 'interior-photo-1', label: 'Room Photo' },
                { id: 'interior-photo-2', label: 'Room View 2' },
                { id: 'room-mockup', label: 'Interactive Mockup' },
                { id: 'dimensions-blueprint', label: 'Dimensions Map' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPreviewTab(tab.id as PreviewTab)}
                  className={`py-2.5 px-2 border text-xs font-semibold text-center transition-colors ${
                    previewTab === tab.id
                      ? 'border-[#2A1810] bg-[#2A1810] text-white'
                      : 'border-[#DFD5C5] bg-white text-[#3D2518] hover:border-[#C69749]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Authoritative Individual Frame Dimensions Table */}
            <div className="bg-white border border-[#E5DCCD] p-6 mt-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#2A1810]">
                Authoritative Frame Dimensions &amp; Breakdown
              </h2>
              <p className="text-xs text-[#6E5E50]">
                Every frame in the <strong>{collection.name}</strong> set adheres strictly to WALLORA&apos;s precision architectural dimensions:
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DCCD] text-[#6E5E50] uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 pr-4">Frame Tier</th>
                      <th className="py-2.5 pr-4">Qty in Set</th>
                      <th className="py-2.5 pr-4">Outer Frame Size</th>
                      <th className="py-2.5">Inner Photo Size</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E8DA]">
                    {breakdown.map((b) => (
                      <tr key={b.tier} className="text-[#2A1810]">
                        <td className="py-3 pr-4 font-semibold">{b.spec.name}</td>
                        <td className="py-3 pr-4 font-bold text-[#A87B34]">{b.count} Frames</td>
                        <td className="py-3 pr-4 font-medium">{b.spec.outerDimensions}</td>
                        <td className="py-3 text-[#6E5E50]">{b.spec.innerDimensions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-3 border-t border-[#F0E8DA]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5E50] mb-2">
                  Full WALLORA Standard Reference
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#5C4938]">
                  {Object.values(WALLORA_FRAME_SPECS).map((s) => (
                    <div key={s.id} className="p-2 bg-[#FAF7F2] border border-[#EDE5D8]">
                      <strong>{s.name}:</strong> Outer {s.outerDimensions} | Inner {s.innerDimensions}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Configuration & Purchase Panel */}
          <div className="lg:col-span-5 bg-white border border-[#E5DCCD] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A87B34]">
                {collection.totalFrames}-Frame Complete Collection
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1810] mt-1">
                {collection.name}
              </h1>
              <p className="text-xs text-[#6E5E50] mt-1">{collection.roomStyle}</p>
            </div>

            <div className="flex items-baseline gap-3 pb-5 border-b border-[#EFE7DA]">
              <span className="font-display text-3xl font-bold text-[#2A1810]">
                ₹{collection.price * quantity}
              </span>
              <span className="text-sm text-[#9C8D7E] line-through">
                ₹{collection.originalPrice * quantity}
              </span>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                Complete Set Pricing
              </span>
            </div>

            <p className="text-sm text-[#5C4938] leading-relaxed">{collection.description}</p>

            {/* Frame Finish Selector */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#2A1810] block mb-2.5">
                Frame Finish: <span className="text-[#A87B34]">{selectedFinish}</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {collection.availableFinishes.map((finish) => (
                  <button
                    key={finish}
                    type="button"
                    onClick={() => setSelectedFinish(finish)}
                    className={`py-2.5 px-3 border text-xs font-semibold text-left transition-all ${
                      selectedFinish === finish
                        ? 'border-[#2A1810] bg-[#2A1810] text-white'
                        : 'border-[#DFD5C5] bg-[#FAF7F2] text-[#2A1810] hover:border-[#A87B34]'
                    }`}
                  >
                    {finish}
                  </button>
                ))}
              </div>
            </div>

            {/* Included Frame Breakdown Summary */}
            <div className="p-4 bg-[#F3EDE3]/70 border border-[#E5DCCD] space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2A1810]">
                Included in This Box ({collection.totalFrames} Frames)
              </p>
              {breakdown.map((b) => (
                <div key={b.tier} className="flex justify-between text-xs text-[#4A382B]">
                  <span>
                    {b.count}× {b.spec.name}
                  </span>
                  <span>Outer {b.spec.outerDimensions}</span>
                </div>
              ))}
              <p className="text-[11px] text-[#A87B34] pt-1 font-medium">
                + 1:1 Paper Hanging Template, Wall Hooks &amp; Level Guide
              </p>
            </div>

            {/* Quantity & Wishlist */}
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#D8CBB8] bg-[#FAF7F2]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 hover:bg-[#EDE4D6] text-[#2A1810]"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="px-5 text-sm font-bold text-[#2A1810]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-3 hover:bg-[#EDE4D6] text-[#2A1810]"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    id: collection.id,
                    title: collection.name,
                    subtitle: `${collection.totalFrames} Frames • ${selectedFinish}`,
                    price: collection.price,
                    image: collection.previewPhotos[0],
                    href: `/gallery-walls/${collection.slug}`,
                    kind: 'gallery-wall',
                  })
                }
                className={`p-3 border flex items-center justify-center transition-colors ${
                  wishlisted
                    ? 'bg-[#2A1810] border-[#2A1810] text-[#DFB871]'
                    : 'bg-white border-[#D8CBB8] text-[#2A1810] hover:border-[#2A1810]'
                }`}
                aria-label="Save to Wishlist"
              >
                <Heart size={18} className={wishlisted ? 'fill-current' : ''} />
              </button>
            </div>

            {/* Purchase CTAs: Add to Cart & Buy Now */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                className="py-3.5 px-5 border border-[#2A1810] bg-white hover:bg-[#F3EDE3] text-[#2A1810] text-xs font-semibold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors"
              >
                {addedToast ? (
                  <>
                    <Check size={15} className="text-[#A87B34]" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={15} />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="py-3.5 px-5 bg-[#2A1810] hover:bg-[#3F261A] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                Buy Now
              </button>
            </div>

            <div className="pt-4 border-t border-[#EFE7DA] space-y-2 text-xs text-[#6E5E50]">
              <p className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-[#A87B34]" />
                <span>Shatterproof crystal acrylic glazing &amp; conservation backing</span>
              </p>
              <p className="flex items-center gap-2">
                <Hammer size={15} className="text-[#A87B34]" />
                <span>Includes full-size alignment stencil for 10-minute mounting</span>
              </p>
              <p className="flex items-center gap-2">
                <PackageCheck size={15} className="text-[#A87B34]" />
                <span>Complimentary express shipping across India above ₹699</span>
              </p>
            </div>
          </div>
        </div>

        {/* Related Gallery Walls */}
        <div className="mt-20 pt-12 border-t border-[#E5DCCD]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A1810] mb-8">
            Other Gallery Wall Arrangements
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherCollections.map((c) => (
              <Link
                key={c.id}
                to={`/gallery-walls/${c.slug}`}
                className="group bg-white border border-[#E5DCCD] hover:border-[#C69749] transition-colors block"
              >
                <div className="aspect-[4/3] bg-[#F3EDE3] overflow-hidden border-b border-[#E5DCCD]">
                  <img
                    src={c.previewPhotos[0]}
                    alt={`${c.name} Gallery Wall`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#2A1810]">{c.name}</h3>
                    <p className="text-xs text-[#6E5E50]">{c.totalFrames} Frames</p>
                  </div>
                  <span className="font-bold text-sm text-[#2A1810]">₹{c.price}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GalleryWallDetail;
