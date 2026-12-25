import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Layers,
  Maximize,
  Sliders,
  Hammer,
  PackageCheck,
  Star,
  Heart,
} from 'lucide-react';
import Hero from '@/components/Hero';
import CustomFrameSection from '@/components/CustomFrameSection';
import FrameThemesSection from '@/components/FrameThemesSection';
import FrameProductCard from '@/components/FrameProductCard';
import {
  GALLERY_WALL_COLLECTIONS,
  getSizeBreakdown,
} from '@/data/galleryWallCollections';
import {
  SHOP_BY_SIZE_CARDS,
  FRAME_CATALOG,
  CUSTOMER_REVIEWS,
} from '@/data/frameCatalog';
import { useWishlist } from '@/context/WishlistContext';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Award,
    title: 'Premium Frame Quality',
    desc: 'Kiln-dried solid hardwood and architectural anodized mouldings built to stay warp-free for decades.',
  },
  {
    icon: Layers,
    title: 'Modern Designs',
    desc: 'Interior-designer-calibrated profiles in Matte Black, Dark Chocolate, Warm Oak, and Champagne Gold.',
  },
  {
    icon: Maximize,
    title: 'Multiple Size Options',
    desc: 'Authoritative Large (Tall), Medium, Baby, Small, A3, A4, and A5 dimensions for every wall scale.',
  },
  {
    icon: Sliders,
    title: 'Custom Frame Solutions',
    desc: 'Order made-to-measure frames in cm or inches and preview your own artwork inside before checkout.',
  },
  {
    icon: Hammer,
    title: 'Easy Wall Mounting',
    desc: 'Every gallery wall set ships with pre-installed hangers, nails, and an exact paper spacing template.',
  },
  {
    icon: PackageCheck,
    title: 'Secure Packaging',
    desc: 'Corner guards, bubble wrap sleeves, and 5-ply corrugated outer boxes ensure damage-free arrival.',
  },
];

const Index = () => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const bestSellers = FRAME_CATALOG.filter((item) => item.isBestSeller).slice(0, 4);

  return (
    <div className="bg-[#FAF7F2] text-[#2A1810]">
      {/* B. Hero Section */}
      <Hero />

      {/* C. Shop By Frame Size */}
      <section className="py-20 border-b border-[#E5DCCD]">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A87B34] block mb-2">
                Curated Proportions
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1810] tracking-tight">
                Shop By Frame Size
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold uppercase tracking-[0.15em] text-[#2A1810] hover:text-[#A87B34] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>View All Frames</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SHOP_BY_SIZE_CARDS.map((card) => (
              <div
                key={card.id}
                className="group bg-white border border-[#E5DCCD] hover:border-[#C69749] transition-all duration-300 flex flex-col"
              >
                <div className="aspect-[4/4] bg-[#F3EDE3] p-7 flex items-center justify-center overflow-hidden">
                  <div
                    className="w-4/5 h-4/5 p-2.5 shadow-[10px_14px_24px_rgba(32,18,10,0.22)] transition-transform duration-500 group-hover:scale-[1.04]"
                    style={{
                      backgroundColor:
                        card.frameColor === 'black'
                          ? '#181818'
                          : card.frameColor === 'wood'
                          ? '#8C5E36'
                          : card.frameColor === 'gold'
                          ? '#C69749'
                          : '#F4F1EA',
                    }}
                  >
                    <div className="w-full h-full bg-[#FAF7F2] p-2 overflow-hidden">
                      <img
                        src={card.image}
                        alt={card.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#2A1810]">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#6E5E50] mt-1">{card.dimensions}</p>
                    <p className="text-xs font-semibold text-[#A87B34] mt-2">
                      Starting from ₹{card.startingPrice}
                    </p>
                  </div>

                  <Link
                    to={card.slug === 'custom-frames' ? '/custom-frames' : `/shop/${card.slug}`}
                    className="w-full py-2.5 border border-[#2A1810] text-[#2A1810] group-hover:bg-[#2A1810] group-hover:text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em] text-center transition-colors"
                  >
                    View Collection
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* D. Types of Frames & Curated Art Themes (Gods, Cars, Bikes, Art...) */}
      <FrameThemesSection />

      {/* E. Custom Frames Section */}
      <CustomFrameSection />

      {/* F. Gallery Wall / Collage Collections (All 12 Signature Layouts) */}
      <section className="py-20 border-b border-[#E5DCCD]">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A87B34] block mb-2">
                Signature Interior Ensembles
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1810] tracking-tight">
                Gallery Wall &amp; Collage Collections
              </h2>
              <p className="text-sm text-[#6E5E50] mt-2 leading-relaxed">
                Twelve thoughtfully proportioned wall arrangements combining Large (Tall), Medium, Baby, and Small WALLORA frames — ready to purchase as complete sets.
              </p>
            </div>
            <Link
              to="/gallery-walls"
              className="text-xs font-semibold uppercase tracking-[0.15em] text-[#2A1810] hover:text-[#A87B34] inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <span>Browse All 12 Sets</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {GALLERY_WALL_COLLECTIONS.map((collection) => {
              const breakdown = getSizeBreakdown(collection.placements);
              const wishlisted = isWishlisted(collection.id);

              return (
                <div
                  key={collection.id}
                  className="group bg-white border border-[#E5DCCD] hover:border-[#C69749] transition-all duration-300 flex flex-col"
                >
                  <div className="relative">
                    <Link
                      to={`/gallery-walls/${collection.slug}`}
                      className="block aspect-[4/3] bg-[#F3EDE3] overflow-hidden border-b border-[#E5DCCD]"
                    >
                      <img
                        src={collection.previewPhotos[0]}
                        alt={`${collection.name} Gallery Wall`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        toggleWishlist({
                          id: collection.id,
                          title: collection.name,
                          subtitle: `${collection.totalFrames} Frames • ${collection.roomStyle}`,
                          price: collection.price,
                          image: collection.previewPhotos[0],
                          href: `/gallery-walls/${collection.slug}`,
                          kind: 'gallery-wall',
                        })
                      }
                      aria-label={`Save ${collection.name} to wishlist`}
                      className={`absolute top-3 right-3 p-2 border transition-colors ${
                        wishlisted
                          ? 'bg-[#2A1810] border-[#2A1810] text-[#DFB871]'
                          : 'bg-white/90 border-[#E5DCCD] text-[#3D2518] hover:border-[#2A1810]'
                      }`}
                    >
                      <Heart size={14} className={wishlisted ? 'fill-current' : ''} />
                    </button>

                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#2A1810] text-[#FAF7F2] text-[10px] font-semibold uppercase tracking-widest">
                      {collection.totalFrames} Frames
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/gallery-walls/${collection.slug}`}
                          className="font-display text-xl font-semibold text-[#2A1810] group-hover:text-[#A87B34] transition-colors"
                        >
                          {collection.name}
                        </Link>
                        <div className="text-right shrink-0">
                          <span className="text-base font-bold text-[#2A1810]">
                            ₹{collection.price}
                          </span>
                          <span className="text-[11px] text-[#9C8D7E] line-through block">
                            ₹{collection.originalPrice}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-[#6E5E50] mt-1">{collection.roomStyle}</p>

                      {/* Individual frame sizes breakdown */}
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {breakdown.map((b) => (
                          <span
                            key={b.tier}
                            className="px-2 py-0.5 bg-[#F3EDE3] text-[#3D2518] text-[10px] font-medium"
                          >
                            {b.count}× {b.spec.name} ({b.spec.outerDimensions})
                          </span>
                        ))}
                      </div>
                    </div>

                    <Link
                      to={`/gallery-walls/${collection.slug}`}
                      className="w-full py-2.5 bg-[#2A1810] hover:bg-[#3F261A] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em] text-center transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* G. Best Sellers */}
      <section className="py-20 bg-[#F3EDE3]/60 border-b border-[#E5DCCD]">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A87B34] block mb-2">
                Most Coveted Pieces
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1810] tracking-tight">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold uppercase tracking-[0.15em] text-[#2A1810] hover:text-[#A87B34] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Shop Full Catalog</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((item) => (
              <FrameProductCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* G. Why Choose WALLORA */}
      <section className="py-20 border-b border-[#E5DCCD]">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A87B34] block mb-2">
              The WALLORA Standard
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1810] tracking-tight">
              Why Choose WALLORA
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_ITEMS.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-7 bg-white border border-[#E5DCCD] space-y-3"
                >
                  <div className="w-10 h-10 bg-[#F3EDE3] text-[#2A1810] flex items-center justify-center">
                    <Icon size={20} className="text-[#A87B34]" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#2A1810]">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6E5E50] leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* H. Customer Reviews */}
      <section className="py-20 bg-[#F3EDE3]/50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A87B34] block mb-2">
              Verified Homes
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1810] tracking-tight">
              Loved by Interior Enthusiasts
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {CUSTOMER_REVIEWS.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-[#E5DCCD] flex flex-col justify-between overflow-hidden"
              >
                <div className="aspect-[16/10] bg-[#EFE8DC] overflow-hidden">
                  <img
                    src={rev.productImage}
                    alt={rev.productPurchased}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 mb-2.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          className="fill-[#C69749] text-[#C69749]"
                        />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-[#4A382B] leading-relaxed italic">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EFE7DA] flex items-center gap-3">
                    <img
                      src={rev.avatar}
                      alt={rev.name}
                      className="w-9 h-9 rounded-full object-cover border border-[#E5DCCD]"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#2A1810]">
                        {rev.name} • {rev.city}
                      </p>
                      <p className="text-[11px] text-[#A87B34]">{rev.productPurchased}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
