import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight, SlidersHorizontal, RefreshCw } from 'lucide-react';
import GalleryLayoutMockup from '@/components/GalleryLayoutMockup';
import {
  GALLERY_WALL_COLLECTIONS,
  GALLERY_LEVELS_META,
  GALLERY_THEMES_LIST,
  getSizeBreakdown,
  shuffleCollectionPlacements,
  type GalleryWallLevel,
  type GalleryPosterTheme,
} from '@/data/galleryWallCollections';
import { useWishlist } from '@/context/WishlistContext';

const GalleryWalls = () => {
  const [selectedFinish, setSelectedFinish] = useState<string>('Curated Mix');
  const [selectedLevel, setSelectedLevel] = useState<'All' | GalleryWallLevel>('All');
  const [selectedTheme, setSelectedTheme] = useState<'All' | GalleryPosterTheme>('All');
  const [frameCountFilter, setFrameCountFilter] = useState<string>('All');
  const [showDimensions, setShowDimensions] = useState<boolean>(false);
  const [globalSeed, setGlobalSeed] = useState<number>(0);
  const [cardSeeds, setCardSeeds] = useState<Record<string, number>>({});
  const { isWishlisted, toggleWishlist } = useWishlist();

  const handleShuffleCard = (collectionId: string) => {
    setCardSeeds((prev) => ({
      ...prev,
      [collectionId]: (prev[collectionId] ?? globalSeed) + 1,
    }));
  };

  const handleShuffleAllCards = () => {
    const next = globalSeed + 1;
    setGlobalSeed(next);
    setCardSeeds({});
  };

  const availableFrameCounts = useMemo(
    () =>
      Array.from(new Set(GALLERY_WALL_COLLECTIONS.map((c) => c.totalFrames))).sort(
        (a, b) => a - b
      ),
    []
  );

  const filtered = useMemo(() => {
    return GALLERY_WALL_COLLECTIONS.filter((c) => {
      if (selectedLevel !== 'All' && c.level !== selectedLevel) return false;
      if (selectedTheme !== 'All' && c.theme !== selectedTheme) return false;
      if (frameCountFilter !== 'All' && String(c.totalFrames) !== frameCountFilter)
        return false;
      return true;
    });
  }, [selectedLevel, selectedTheme, frameCountFilter]);

  const resetFilters = () => {
    setSelectedLevel('All');
    setSelectedTheme('All');
    setFrameCountFilter('All');
  };

  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#171717]">
      {/* Minimal Header */}
      <div className="border-b border-[#E9E5DF] bg-[#F5F3EF]/60 py-8">
        <div className="container mx-auto px-4 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#777777] mb-1">
              Levels 1–5 · 10 Poster Themes
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717] tracking-tight">
              Gallery Wall Collections
            </h1>
            <span className="text-xs text-[#777777] mt-1 inline-block">
              {GALLERY_WALL_COLLECTIONS.length} Curated Frame Sets · Real WALLORA Framed Posters
            </span>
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
        <div className="space-y-4 mb-8">
          {/* Level Tabs (Levels 1 - 5) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedLevel('All')}
              className={`px-3.5 py-2 text-xs font-semibold border transition-colors ${selectedLevel === 'All'
                ? 'bg-[#171717] text-white border-[#171717]'
                : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                }`}
            >
              All Levels ({GALLERY_WALL_COLLECTIONS.length})
            </button>
            {GALLERY_LEVELS_META.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setSelectedLevel(lvl.id)}
                className={`px-3.5 py-2 text-xs font-semibold border transition-colors text-left ${selectedLevel === lvl.id
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                  }`}
                title={lvl.description}
              >
                <span>{lvl.label}</span>
                <span
                  className={`ml-1.5 text-[10px] font-normal ${selectedLevel === lvl.id ? 'text-white/75' : 'text-[#777777]'
                    }`}
                >
                  ({lvl.rangeLabel})
                </span>
              </button>
            ))}
          </div>

          {/* Poster Themes Horizontal Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            <button
              type="button"
              onClick={() => setSelectedTheme('All')}
              className={`px-3 py-1.5 text-[11px] font-semibold border shrink-0 transition-colors ${selectedTheme === 'All'
                ? 'bg-[#171717] text-white border-[#171717]'
                : 'bg-[#F5F3EF]/70 text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                }`}
            >
              All Poster Themes
            </button>
            {GALLERY_THEMES_LIST.map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                className={`px-3 py-1.5 text-[11px] font-medium border shrink-0 transition-colors ${selectedTheme === theme
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-white text-[#404040] border-[#E9E5DF] hover:border-[#171717]'
                  }`}
              >
                {theme}
              </button>
            ))}
          </div>

          {/* Finish, Frame Count & Blueprint Overlay Bar */}
          <div className="p-4 bg-white border border-[#E9E5DF] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#777777] mr-1">
                Preview Finish:
              </span>
              {[
                'Curated Mix',
                'Matte Black',
                'Studio White',
              ].map((finish) => (
                <button
                  key={finish}
                  type="button"
                  onClick={() => setSelectedFinish(finish)}
                  className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${selectedFinish === finish
                    ? 'bg-[#171717] text-white border-[#171717]'
                    : 'bg-[#FFFFFF] text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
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
                aria-label="Filter by number of frames"
                className="px-3 py-1.5 bg-[#FFFFFF] border border-[#E9E5DF] text-xs font-medium"
              >
                <option value="All">
                  All Frame Counts ({GALLERY_WALL_COLLECTIONS.length} Sets)
                </option>
                {availableFrameCounts.map((count) => (
                  <option key={count} value={String(count)}>
                    {count} Frames
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleShuffleAllCards}
                className="px-3 py-1.5 text-xs font-semibold border border-[#171717] bg-[#F5F3EF] hover:bg-[#171717] hover:text-white text-[#171717] inline-flex items-center gap-1.5 transition-colors"
                title="Swap posters inside all gallery wall frames"
              >
                <RefreshCw size={12} />
                <span>Change Posters</span>
              </button>

              <button
                type="button"
                onClick={() => setShowDimensions(!showDimensions)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors ${showDimensions
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-[#FFFFFF] text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                  }`}
              >
                {showDimensions ? 'Hide Frame Dimensions' : 'Show Frame Dimensions'}
              </button>
            </div>
          </div>
        </div>

        {/* Collections Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-[#E9E5DF] bg-[#F5F3EF]/40">
            <p className="text-sm text-[#404040] mb-3">
              No gallery wall sets match the selected combination of level, theme, and count.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((collection) => {
              const wishlisted = isWishlisted(collection.id);
              const activeSeed = cardSeeds[collection.id] ?? globalSeed;
              const activePlacements = shuffleCollectionPlacements(collection, activeSeed);
              const sizeSummary = getSizeBreakdown(activePlacements)
                .map((b) => `${b.count}× ${b.spec.name}`)
                .join(' · ');

              return (
                <div
                  key={collection.id}
                  className="group bg-white border border-[#E9E5DF] hover:border-[#171717] transition-all flex flex-col"
                >
                  <div className="relative">
                    <Link
                      to={`/gallery-walls/${collection.slug}`}
                      className="block overflow-hidden border-b border-[#E9E5DF]"
                    >
                      <GalleryLayoutMockup
                        collection={collection}
                        placementsOverride={activePlacements}
                        finish={selectedFinish}
                        showDimensionsOverlay={showDimensions}
                        showRoomSofa={true}
                        compact={true}
                      />
                    </Link>

                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 pointer-events-none">
                      <span className="px-2 py-0.5 bg-[#171717]/90 text-white text-[10px] font-semibold uppercase tracking-wider">
                        {collection.level}
                      </span>
                      <span className="px-2 py-0.5 bg-white/95 text-[#171717] border border-[#E9E5DF] text-[10px] font-medium">
                        {collection.totalFrames} Frames
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        toggleWishlist({
                          id: collection.id,
                          title: collection.name,
                          subtitle: `${collection.totalFrames} Frames · ${collection.theme}`,
                          price: collection.price,
                          image:
                            collection.placements[0]?.artworkImage ||
                            collection.previewPhotos[0],
                          href: `/gallery-walls/${collection.slug}`,
                          kind: 'gallery-wall',
                        })
                      }
                      className={`absolute top-2.5 right-2.5 p-2 border ${wishlisted
                        ? 'bg-[#171717] border-[#171717] text-white'
                        : 'bg-white/90 border-[#E9E5DF] text-[#171717]'
                        }`}
                      aria-label="Toggle Wishlist"
                    >
                      <Heart size={14} className={wishlisted ? 'fill-current' : ''} />
                    </button>
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#777777]">
                            {collection.theme} · {collection.frameStyle}
                          </p>
                          <Link to={`/gallery-walls/${collection.slug}`}>
                            <h2 className="font-display text-lg font-semibold text-[#171717] mt-0.5 leading-snug group-hover:underline">
                              {collection.name}
                            </h2>
                          </Link>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-base font-bold text-[#171717] block">
                            ₹{collection.price}
                          </span>
                          <span className="text-[11px] text-[#999999] line-through">
                            ₹{collection.originalPrice}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-[#555555] mt-1.5 line-clamp-1">
                        {sizeSummary}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F0ECE6]">
                      <Link
                        to={`/gallery-walls/${collection.slug}`}
                        className="py-2 px-2 bg-[#171717] hover:bg-[#2E2E2E] text-white text-[10px] font-semibold uppercase tracking-wider text-center transition-colors flex items-center justify-center"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleShuffleCard(collection.id)}
                        className="py-2 px-2 border border-[#E9E5DF] bg-[#F5F3EF] hover:border-[#171717] text-[#171717] text-[10px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                        title="Change the posters inside this gallery wall"
                      >
                        <RefreshCw size={11} />
                        <span>Change</span>
                      </button>
                      <Link
                        to={`/make-your-wall?collection=${collection.slug}${activeSeed > 0 ? `&seed=${activeSeed}` : ''}`}
                        className="py-2 px-2 border border-[#171717] bg-white hover:bg-[#F5F3EF] text-[#171717] text-[10px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                      >
                        <SlidersHorizontal size={11} />
                        <span>Customize</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}


      </div>

    </div>
  );
};

export default GalleryWalls;
