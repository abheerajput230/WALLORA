import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import GalleryLayoutMockup from '@/components/GalleryLayoutMockup';
import DynamicCollectionsSection from '@/components/DynamicCollectionsSection';
import ThreeLayerFrameSection from '@/components/ThreeLayerFrameSection';
import { GALLERY_WALL_COLLECTIONS } from '@/data/galleryWallCollections';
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
    <div className="bg-[#FFFFFF] min-h-screen text-[#171717]">
      {/* Minimal Header */}
      <div className="border-b border-[#E9E5DF] bg-[#F5F3EF]/60 py-8">
        <div className="container mx-auto px-4 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717] tracking-tight">
              Gallery Wall Collections
            </h1>
            <span className="text-xs text-[#777777] mt-1 inline-block">12 Curated Frame Sets</span>
          </div>
          <Link
            to="/make-your-wall"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#171717] text-white text-xs font-medium uppercase tracking-[0.12em] rounded-[4px] hover:bg-[#B69A78] hover:text-[#171717] transition-colors self-start sm:self-auto"
          >
            Design Your Own Wall — Make Your Wall
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="p-4 bg-white border border-[#E9E5DF] mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#777777] mr-1">
              Preview Finish:
            </span>
            {['Matte Black', 'Dark Chocolate Walnut', 'Warm Oak', 'Champagne Gold'].map((finish) => (
              <button
                key={finish}
                type="button"
                onClick={() => setSelectedFinish(finish)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${
                  selectedFinish === finish
                    ? 'bg-[#171717] text-white border-[#171717]'
                    : 'bg-[#FFFFFF] text-[#171717] border-[#E9E5DF]'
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
              className="px-3 py-1.5 bg-[#FFFFFF] border border-[#E9E5DF] text-xs font-medium"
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
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-[#FFFFFF] text-[#171717] border-[#E9E5DF]'
              }`}
            >
              {showDimensions ? 'Hide Frame Dimensions' : 'Show Frame Dimensions'}
            </button>
          </div>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((collection) => {
            const wishlisted = isWishlisted(collection.id);

            return (
              <div
                key={collection.id}
                className="group bg-white border border-[#E9E5DF] hover:border-[#171717] transition-all flex flex-col"
              >
                <div className="relative">
                  <Link
                    to={`/gallery-walls/${collection.slug}`}
                    className="block aspect-[4/3] bg-[#F5F3EF] overflow-hidden border-b border-[#E9E5DF]"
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
                        subtitle: `${collection.totalFrames} Frames`,
                        price: collection.price,
                        image: collection.previewPhotos[0],
                        href: `/gallery-walls/${collection.slug}`,
                        kind: 'gallery-wall',
                      })
                    }
                    className={`absolute top-2.5 right-2.5 p-2 border ${
                      wishlisted
                        ? 'bg-[#171717] border-[#171717] text-white'
                        : 'bg-white/90 border-[#E9E5DF] text-[#171717]'
                    }`}
                    aria-label="Toggle Wishlist"
                  >
                    <Heart size={14} className={wishlisted ? 'fill-current' : ''} />
                  </button>
                </div>

                <Link
                  to={`/gallery-walls/${collection.slug}`}
                  className="p-4 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold text-[#171717] group-hover:text-[#171717] transition-colors truncate">
                      {collection.name}
                    </h2>
                    <p className="text-[11px] text-[#777777]">
                      {collection.totalFrames} Frames
                    </p>
                  </div>
                  <span className="text-base font-bold text-[#171717] shrink-0">₹{collection.price}</span>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Real Room Wall Gallery Inspiration Lookbook */}
        <div className="mt-16 pt-12 border-t border-[#E9E5DF]">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] mb-6">
            Interior Wall Lookbook
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {ALL_WALL_GALLERY_PHOTOS.map((shot) => (
              <Link
                key={shot.id}
                to={`/gallery-walls/${shot.collectionSlug}`}
                className="group bg-white border border-[#E9E5DF] hover:border-[#171717] transition-all overflow-hidden"
              >
                <div className="aspect-[4/5] bg-[#F5F3EF] overflow-hidden">
                  <img
                    src={shot.image}
                    alt={shot.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Admin-Published Dynamic Collections & Custom Combos */}
      <DynamicCollectionsSection />

      {/* 3-Layer Split Panoramic Frames */}
      <ThreeLayerFrameSection />
    </div>
  );
};

export default GalleryWalls;
