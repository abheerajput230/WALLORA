import { useEffect, useState } from 'react';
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
  SlidersHorizontal,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import GalleryLayoutMockup from '@/components/GalleryLayoutMockup';
import {
  GALLERY_WALL_COLLECTIONS,
  WALLORA_FRAME_SPECS,
  getSizeBreakdown,
  shuffleCollectionPlacements,
  cycleSlotPoster,
  type GalleryFramePlacement,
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

  const [selectedFinish, setSelectedFinish] = useState<string>('Curated Mix');
  const [previewTab, setPreviewTab] = useState<PreviewTab>('room-mockup');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedToast, setAddedToast] = useState<boolean>(false);
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [slotClickCounts, setSlotClickCounts] = useState<Record<number, number>>({});
  const [placements, setPlacements] = useState<GalleryFramePlacement[]>(
    () => collection?.placements || []
  );

  useEffect(() => {
    setPlacements(collection?.placements || []);
    setShuffleSeed(0);
    setSlotClickCounts({});
  }, [collection?.id]);

  const handleShuffleAllPosters = () => {
    if (!collection) return;
    const nextSeed = shuffleSeed + 1;
    setShuffleSeed(nextSeed);
    setPlacements(shuffleCollectionPlacements(collection, nextSeed));
  };

  const handleCycleSlotPoster = (slotNumber: number) => {
    if (!collection) return;
    const nextStep = (slotClickCounts[slotNumber] || 0) + 1;
    setSlotClickCounts((prev) => ({ ...prev, [slotNumber]: nextStep }));
    setPlacements((prev) => cycleSlotPoster(collection, prev, slotNumber, 1));
  };

  if (!collection) {
    return (
      <div className="py-28 bg-[#FFFFFF] text-center px-4">
        <h1 className="font-display text-3xl font-semibold text-[#171717] mb-3">
          Gallery Wall Set Not Found
        </h1>
        <Link
          to="/gallery-walls"
          className="inline-block px-6 py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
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
    <div className="bg-[#FFFFFF] min-h-screen text-[#171717] pb-20">
      <div className="container mx-auto px-4 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="text-xs text-[#777777] mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-[#171717]">Home</Link>
          <span>/</span>
          <Link to="/gallery-walls" className="hover:text-[#171717]">Gallery Walls</Link>
          <span>/</span>
          <span className="text-[#171717] font-semibold">{collection.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Large Room Mockup & Multiple Preview Views */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white border border-[#E9E5DF] p-2">
              {previewTab === 'room-mockup' && (
                <GalleryLayoutMockup
                  collection={collection}
                  placementsOverride={placements}
                  onSlotClick={handleCycleSlotPoster}
                  finish={selectedFinish}
                  showRoomSofa={true}
                />
              )}
              {previewTab === 'dimensions-blueprint' && (
                <GalleryLayoutMockup
                  collection={collection}
                  placementsOverride={placements}
                  finish={selectedFinish}
                  showDimensionsOverlay={true}
                  showRoomSofa={false}
                />
              )}
              {previewTab === 'interior-photo-1' && (
                <div className="aspect-[16/11] overflow-hidden bg-[#F5F3EF]">
                  <img
                    src={collection.previewPhotos[0]}
                    alt={`${collection.name} interior view 1`}
                    className="w-full h-full object-contain bg-[#F5F3EF]"
                  />
                </div>
              )}
              {previewTab === 'interior-photo-2' && (
                <div className="aspect-[16/11] overflow-hidden bg-[#F5F3EF]">
                  <img
                    src={collection.previewPhotos[1] || collection.previewPhotos[0]}
                    alt={`${collection.name} interior view 2`}
                    className="w-full h-full object-contain bg-[#F5F3EF]"
                  />
                </div>
              )}
            </div>

            {/* Interactive Change Posters Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-[#F5F3EF] border border-[#E9E5DF]">
              <p className="text-[11px] text-[#555555]">
                Click any frame above or click <strong className="text-[#171717]">Change Posters</strong> to swap artworks inside the frames.
              </p>
              <button
                type="button"
                onClick={handleShuffleAllPosters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#171717] hover:bg-[#2E2E2E] text-white text-[11px] font-semibold uppercase tracking-wider transition-colors shrink-0"
              >
                <RefreshCw size={12} />
                <span>Change Posters</span>
              </button>
            </div>

            {/* Thumbnail Preview Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'room-mockup', label: 'Framed Wall View' },
                { id: 'dimensions-blueprint', label: 'Dimensions Map' },
                { id: 'interior-photo-1', label: 'Room Style Ref 1' },
                { id: 'interior-photo-2', label: 'Room Style Ref 2' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPreviewTab(tab.id as PreviewTab)}
                  className={`py-2.5 px-2 border text-xs font-semibold text-center transition-colors ${
                    previewTab === tab.id
                      ? 'border-[#171717] bg-[#171717] text-white'
                      : 'border-[#E9E5DF] bg-white text-[#171717] hover:border-[#171717]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Included Posters & Slot Arrangement */}
            <div className="bg-white border border-[#E9E5DF] p-6 mt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#171717]">
                    Included Posters &amp; Frame Arrangement ({placements.length})
                  </h2>
                  <p className="text-xs text-[#777777]">
                    Click Change on any frame card to rotate a different poster into that opening.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShuffleAllPosters}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E9E5DF] bg-[#F5F3EF] hover:border-[#171717] text-[11px] font-semibold uppercase tracking-wider transition-colors"
                  >
                    <RefreshCw size={12} />
                    <span>Change All</span>
                  </button>
                  <Link
                    to={`/make-your-wall?collection=${collection.slug}${shuffleSeed > 0 ? `&seed=${shuffleSeed}` : ''}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#171717] text-[11px] font-semibold uppercase tracking-wider hover:bg-[#171717] hover:text-white transition-colors"
                  >
                    <SlidersHorizontal size={12} />
                    <span>Customize Posters</span>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {placements.map((p) => {
                  const spec = WALLORA_FRAME_SPECS[p.tier];
                  return (
                    <div
                      key={p.slotNumber}
                      className="border border-[#E9E5DF] bg-[#FAF9F6] p-2.5 flex flex-col justify-between gap-2"
                    >
                      <div className="aspect-[3/4] bg-white border border-[#E9E5DF] overflow-hidden flex items-center justify-center p-1.5">
                        <img
                          src={p.artworkImage}
                          alt={p.artworkTitle || `Slot ${p.slotNumber}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-bold text-[#171717] uppercase tracking-wider">
                          <span>Slot #{p.slotNumber}</span>
                          <span className="text-[#777777] font-medium">{spec.name}</span>
                        </div>
                        <p className="text-xs font-medium text-[#171717] truncate" title={p.artworkTitle}>
                          {p.artworkTitle || `WALLORA Poster #${p.slotNumber}`}
                        </p>
                        <div className="flex items-center justify-between gap-1 text-[10px] text-[#777777] pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleCycleSlotPoster(p.slotNumber)}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#E9E5DF] bg-white hover:border-[#171717] text-[#171717] font-semibold transition-colors"
                          >
                            <RefreshCw size={9} />
                            <span>Change</span>
                          </button>
                          {p.artworkId && (
                            <Link
                              to={`/product/${p.artworkId}`}
                              className="inline-flex items-center gap-0.5 text-[#171717] font-semibold hover:underline shrink-0"
                            >
                              <span>View</span>
                              <ExternalLink size={9} />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Authoritative Individual Frame Dimensions Table */}
            <div className="bg-white border border-[#E9E5DF] p-6 mt-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#171717]">
                Authoritative Frame Dimensions &amp; Breakdown
              </h2>
              <p className="text-xs text-[#777777]">
                Every frame in the <strong>{collection.name}</strong> set adheres strictly to WALLORA&apos;s precision architectural dimensions:
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E9E5DF] text-[#777777] uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 pr-4">Frame Tier</th>
                      <th className="py-2.5 pr-4">Qty in Set</th>
                      <th className="py-2.5 pr-4">Outer Frame Size</th>
                      <th className="py-2.5">Inner Photo Size</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9E5DF]">
                    {breakdown.map((b) => (
                      <tr key={b.tier} className="text-[#171717]">
                        <td className="py-3 pr-4 font-semibold">{b.spec.name}</td>
                        <td className="py-3 pr-4 font-bold text-[#171717]">{b.count} Frames</td>
                        <td className="py-3 pr-4 font-medium">{b.spec.outerDimensions}</td>
                        <td className="py-3 text-[#777777]">{b.spec.innerDimensions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-3 border-t border-[#E9E5DF]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777777] mb-2">
                  Full WALLORA Standard Reference
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#777777]">
                  {Object.values(WALLORA_FRAME_SPECS).map((s) => (
                    <div key={s.id} className="p-2 bg-[#FFFFFF] border border-[#E9E5DF]">
                      <strong>{s.name}:</strong> Outer {s.outerDimensions} | Inner {s.innerDimensions}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Configuration & Purchase Panel */}
          <div className="lg:col-span-5 bg-white border border-[#E9E5DF] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#777777]">
                {collection.level} · {collection.theme} · {collection.totalFrames} Frames
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717] mt-1">
                {collection.name}
              </h1>
              <p className="text-xs text-[#777777] mt-1">{collection.roomStyle}</p>
            </div>

            <div className="flex items-baseline gap-3 pb-5 border-b border-[#E9E5DF]">
              <span className="font-display text-3xl font-bold text-[#171717]">
                ₹{collection.price * quantity}
              </span>
              <span className="text-sm text-[#A3A3A3] line-through">
                ₹{collection.originalPrice * quantity}
              </span>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                Complete Set Pricing
              </span>
            </div>

            <p className="text-sm text-[#777777] leading-relaxed">{collection.description}</p>

            {/* Frame Finish Selector */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#171717] block mb-2.5">
                Frame Finish: <span className="text-[#171717]">{selectedFinish}</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Curated Mix', 'Matte Black', 'Studio White'].map((finish) => (
                  <button
                    key={finish}
                    type="button"
                    onClick={() => setSelectedFinish(finish)}
                    className={`py-2.5 px-3 border text-xs font-semibold text-center transition-all ${
                      selectedFinish === finish
                        ? 'border-[#171717] bg-[#171717] text-white'
                        : 'border-[#E9E5DF] bg-[#FFFFFF] text-[#171717] hover:border-[#171717]'
                    }`}
                  >
                    {finish}
                  </button>
                ))}
              </div>
            </div>

            {/* Included Frame Breakdown Summary */}
            <div className="p-4 bg-[#F5F3EF]/70 border border-[#E9E5DF] space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                Included in This Box ({collection.totalFrames} Frames)
              </p>
              {breakdown.map((b) => (
                <div key={b.tier} className="flex justify-between text-xs text-[#404040]">
                  <span>
                    {b.count}× {b.spec.name}
                  </span>
                  <span>Outer {b.spec.outerDimensions}</span>
                </div>
              ))}
              <p className="text-[11px] text-[#171717] pt-1 font-medium">
                + 1:1 Paper Hanging Template, Wall Hooks &amp; Level Guide
              </p>
            </div>

            {/* Quantity & Wishlist */}
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#E9E5DF] bg-[#FFFFFF]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 hover:bg-[#E9E5DF] text-[#171717]"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="px-5 text-sm font-bold text-[#171717]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-3 hover:bg-[#E9E5DF] text-[#171717]"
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
                    ? 'bg-[#171717] border-[#171717] text-white'
                    : 'bg-white border-[#E9E5DF] text-[#171717] hover:border-[#171717]'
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
                className="py-3.5 px-5 border border-[#171717] bg-white hover:bg-[#F5F3EF] text-[#171717] text-xs font-semibold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors"
              >
                {addedToast ? (
                  <>
                    <Check size={15} className="text-[#171717]" />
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
                className="py-3.5 px-5 bg-[#171717] hover:bg-[#262626] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                Buy Now
              </button>
            </div>

            <Link
              to={`/make-your-wall?collection=${collection.slug}`}
              className="w-full py-3 px-5 border border-[#E9E5DF] bg-[#F5F3EF] hover:border-[#171717] text-[#171717] text-xs font-semibold uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors"
            >
              <SlidersHorizontal size={14} />
              <span>Customize Layout &amp; Posters in Make Your Wall</span>
            </Link>

            <div className="pt-4 border-t border-[#E9E5DF] space-y-2 text-xs text-[#777777]">
              <p className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-[#171717]" />
                <span>Shatterproof crystal acrylic glazing &amp; conservation backing</span>
              </p>
              <p className="flex items-center gap-2">
                <Hammer size={15} className="text-[#171717]" />
                <span>Includes full-size alignment stencil for 10-minute mounting</span>
              </p>
              <p className="flex items-center gap-2">
                <PackageCheck size={15} className="text-[#171717]" />
                <span>Complimentary express shipping across India above ₹699</span>
              </p>
            </div>
          </div>
        </div>

        {/* Related Gallery Walls */}
        <div className="mt-20 pt-12 border-t border-[#E9E5DF]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] mb-8">
            Other Gallery Wall Arrangements
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherCollections.map((c) => (
              <Link
                key={c.id}
                to={`/gallery-walls/${c.slug}`}
                className="group bg-white border border-[#E9E5DF] hover:border-[#171717] transition-colors block"
              >
                <div className="overflow-hidden border-b border-[#E9E5DF]">
                  <GalleryLayoutMockup
                    collection={c}
                    finish="Curated Mix"
                    showRoomSofa={true}
                    compact={true}
                  />
                </div>
                <div className="p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#171717]">{c.name}</h3>
                    <p className="text-xs text-[#777777]">{c.totalFrames} Frames</p>
                  </div>
                  <span className="font-bold text-sm text-[#171717]">₹{c.price}</span>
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
