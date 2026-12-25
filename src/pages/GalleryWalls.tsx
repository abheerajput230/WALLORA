import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import GalleryLayoutMockup from '@/components/GalleryLayoutMockup';
import {
  GALLERY_WALL_COLLECTIONS,
  WALLORA_FRAME_SPECS,
  getSizeBreakdown,
} from '@/data/galleryWallCollections';
import { ALL_WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';
import { useWishlist } from '@/context/WishlistContext';

const GalleryWalls = () => {
  const [selectedFinish, setSelectedFinish] = useState<string>('Matte Black');
  const [frameCountFilter, setFrameCountFilter] = useState<string>('All');
  const [showDimensions, setShowDimensions] = useState<boolean>(false);
  const { isWishlisted, toggleWishlist } = useWishlist();

  const filtered = useMemo(() => {
    if (frameCountFilter === 'All') return GALLERY_WALL_COLLECTIONS;
    return GALLERY_WALL_COLLECTIONS.filter(
      (c) => String(c.totalFrames) === frameCountFilter
    );
  }, [frameCountFilter]);

  return (
    <div className="bg-[#FAF7F2] min-h-screen text-[#2A1810]">
      {/* Architectural Header */}
      <div className="border-b border-[#E5DCCD] bg-[#F3EDE3]/70 py-12">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-xs text-[#6E5E50] mb-2 flex items-center gap-2">
            <Link to="/" className="hover:text-[#2A1810]">Home</Link>
            <span>/</span>
            <span className="text-[#2A1810] font-semibold">Gallery Wall Collections</span>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A87B34] block mb-2">
            12 Pre-Planned Architectural Sets
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#2A1810] tracking-tight">
            Gallery Wall &amp; Collage Collections
          </h1>
          <p className="text-sm text-[#5C4938] mt-2.5 max-w-2xl leading-relaxed">
            Professionally balanced wall layouts engineered using our four authoritative WALLORA frame proportions — delivered complete with hanging templates and hardware.
          </p>

          {/* Authoritative Reference Dimensions Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-8">
            {Object.values(WALLORA_FRAME_SPECS).map((spec) => (
              <div
                key={spec.id}
                className="p-3.5 bg-white border border-[#E5DCCD]"
              >
                <p className="text-xs font-bold text-[#2A1810] uppercase tracking-wider">
                  {spec.name}
                </p>
                <p className="text-[11px] text-[#5C4938] mt-1">
                  Outer: <strong>{spec.outerDimensions}</strong>
                </p>
                <p className="text-[11px] text-[#8C7B6B]">
                  Inner: {spec.innerDimensions}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="p-4 bg-white border border-[#E5DCCD] mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E5E50] mr-1">
              Preview Finish:
            </span>
            {['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak', 'Champagne Gold'].map((finish) => (
              <button
                key={finish}
                type="button"
                onClick={() => setSelectedFinish(finish)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  selectedFinish === finish
                    ? 'bg-[#2A1810] text-white border-[#2A1810]'
                    : 'bg-[#FAF7F2] text-[#3D2518] border-[#DFD5C5]'
                }`}
              >
                {finish}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={frameCountFilter}
              onChange={(e) => setFrameCountFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#FAF7F2] border border-[#D8CBB8] text-xs font-medium"
            >
              <option value="All">All Frame Counts (12 Sets)</option>
              <option value="3">3 Frames</option>
              <option value="4">4 Frames</option>
              <option value="5">5 Frames</option>
              <option value="6">6 Frames</option>
              <option value="8">8 Frames</option>
            </select>

            <button
              type="button"
              onClick={() => setShowDimensions(!showDimensions)}
              className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                showDimensions
                  ? 'bg-[#A87B34] text-white border-[#A87B34]'
                  : 'bg-[#FAF7F2] text-[#2A1810] border-[#D8CBB8]'
              }`}
            >
              {showDimensions ? 'Hide Frame Dimensions' : 'Show Frame Dimensions'}
            </button>
          </div>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((collection) => {
            const breakdown = getSizeBreakdown(collection.placements);
            const wishlisted = isWishlisted(collection.id);

            return (
              <div
                key={collection.id}
                className="group bg-white border border-[#E5DCCD] hover:border-[#C69749] transition-all flex flex-col"
              >
                <div className="relative">
                  <Link
                    to={`/gallery-walls/${collection.slug}`}
                    className="block aspect-[4/3] bg-[#F3EDE3] overflow-hidden border-b border-[#E5DCCD]"
                  >
                    {showDimensions ? (
                      <GalleryLayoutMockup
                        collection={collection}
                        finish={selectedFinish}
                        showDimensionsOverlay={true}
                        compact={true}
                      />
                    ) : (
                      <img
                        src={collection.previewPhotos[0]}
                        alt={`${collection.name} Interior Gallery Wall`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    )}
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
                    className={`absolute top-3 right-3 p-2 border ${
                      wishlisted
                        ? 'bg-[#2A1810] border-[#2A1810] text-[#DFB871]'
                        : 'bg-white/90 border-[#E5DCCD] text-[#2A1810]'
                    }`}
                    aria-label="Toggle Wishlist"
                  >
                    <Heart size={14} className={wishlisted ? 'fill-current' : ''} />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <Link
                        to={`/gallery-walls/${collection.slug}`}
                        className="font-display text-xl font-semibold text-[#2A1810] group-hover:text-[#A87B34] transition-colors"
                      >
                        {collection.name}
                      </Link>
                      <span className="text-base font-bold text-[#2A1810]">₹{collection.price}</span>
                    </div>
                    <p className="text-xs text-[#6E5E50] mt-1">
                      {collection.totalFrames} Frames • {collection.roomStyle}
                    </p>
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
                    className="w-full py-2.5 bg-[#2A1810] hover:bg-[#3F261A] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>View Details</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Real Room Wall Gallery Inspiration Lookbook (17 Curated Rooms) */}
        <div className="mt-20 pt-14 border-t border-[#E5DCCD]">
          <div className="max-w-2xl mb-8">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A87B34] block mb-2">
              Real Room Installations
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A1810]">
              WALLORA Wall Gallery Inspiration
            </h2>
            <p className="text-sm text-[#6E5E50] mt-2">
              Browse real living rooms, studies, and dining walls curated with WALLORA frame sets — click any room to shop that layout.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {ALL_WALL_GALLERY_PHOTOS.map((shot) => (
              <Link
                key={shot.id}
                to={`/gallery-walls/${shot.collectionSlug}`}
                className="group bg-white border border-[#E5DCCD] hover:border-[#C69749] transition-all overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/5] bg-[#F3EDE3] overflow-hidden">
                  <img
                    src={shot.image}
                    alt={shot.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-3.5 border-t border-[#EFE7DA]">
                  <p className="font-display text-sm font-semibold text-[#2A1810] line-clamp-1 group-hover:text-[#A87B34] transition-colors">
                    {shot.title}
                  </p>
                  <p className="text-[11px] text-[#6E5E50] mt-0.5">{shot.roomLabel}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GalleryWalls;
