import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import RealisticFrame, { BeveledFrameShell } from '@/components/RealisticFrame';
import {
  getRawCategorySummaries,
  getRawProducts,
  matchesCategoryName,
} from '@/data/rawPosters';
import { getNormalSinglePrice } from '@/data/websitePriceList';
import hero1Img from '@/assets/hero/hero-1.webp';
import hero2Img from '@/assets/hero/hero-2.webp';
import hero3Img from '@/assets/hero/hero-3.webp';
import godsSlideImg from '@/assets/hero/gods.webp';
import carsSlideImg from '@/assets/hero/cars.webp';
import bikesSlideImg from '@/assets/hero/bikes.webp';
import natureSlideImg from '@/assets/hero/nature.webp';
import floralSlideImg from '@/assets/hero/floral.webp';
import sportsSlideImg from '@/assets/hero/sports.webp';
import gymSlideImg from '@/assets/hero/gym.webp';
import abstractSlideImg from '@/assets/hero/abstract.webp';
import typographySlideImg from '@/assets/hero/typography.webp';

interface HeroSlide {
  id: string;
  kind: 'room' | 'category';
  image: string;
  alt: string;
  label: string;
  to: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'room-1',
    kind: 'room',
    image: hero1Img,
    alt: 'Brick living room interior styled with WALLORA frames',
    label: 'Turn Your Walls Into Art',
    to: '/gallery-walls',
  },
  {
    id: 'room-2',
    kind: 'room',
    image: hero2Img,
    alt: 'Warm arched console gallery wall featuring WALLORA frames',
    label: 'Turn Your Walls Into Art',
    to: '/gallery-walls',
  },
  {
    id: 'room-3',
    kind: 'room',
    image: hero3Img,
    alt: 'Living room corner wall arrangement with WALLORA gallery frames',
    label: 'Turn Your Walls Into Art',
    to: '/gallery-walls',
  },
  {
    id: 'cat-gods',
    kind: 'category',
    image: godsSlideImg,
    alt: 'Gods & Devotional poster in matte black frame',
    label: 'Gods & Devotional',
    to: `/products?category=${encodeURIComponent('Gods & Devotional')}`,
  },
  {
    id: 'cat-cars',
    kind: 'category',
    image: carsSlideImg,
    alt: 'Cars & Automotive poster in matte black frame',
    label: 'Cars & Automotive',
    to: `/products?category=${encodeURIComponent('Cars & Automotive')}`,
  },
  {
    id: 'cat-bikes',
    kind: 'category',
    image: bikesSlideImg,
    alt: 'Bikes & Superbikes poster in matte black frame',
    label: 'Bikes & Superbikes',
    to: `/products?category=${encodeURIComponent('Bikes & Superbikes')}`,
  },
  {
    id: 'cat-nature',
    kind: 'category',
    image: natureSlideImg,
    alt: 'Nature & Landscapes poster in matte black frame',
    label: 'Nature & Landscapes',
    to: `/products?category=${encodeURIComponent('Nature & Landscapes')}`,
  },
  {
    id: 'cat-floral',
    kind: 'category',
    image: floralSlideImg,
    alt: 'Floral & Botanical poster in matte black frame',
    label: 'Floral & Botanical',
    to: `/products?category=${encodeURIComponent('Floral & Botanical')}`,
  },
  {
    id: 'cat-sports',
    kind: 'category',
    image: sportsSlideImg,
    alt: 'Sports & Legends poster in matte black frame',
    label: 'Sports & Legends',
    to: `/products?category=${encodeURIComponent('Sports & Legends')}`,
  },
  {
    id: 'cat-gym',
    kind: 'category',
    image: gymSlideImg,
    alt: 'Gym & Motivational poster in matte black frame',
    label: 'Gym & Motivational',
    to: `/products?category=${encodeURIComponent('Gym & Motivational')}`,
  },
  {
    id: 'cat-abstract',
    kind: 'category',
    image: abstractSlideImg,
    alt: 'Abstract Art poster in matte black frame',
    label: 'Abstract Art',
    to: `/products?category=${encodeURIComponent('Abstract Art')}`,
  },
  {
    id: 'cat-typography',
    kind: 'category',
    image: typographySlideImg,
    alt: 'Typography Art poster in matte black frame',
    label: 'Typography Art',
    to: `/products?category=${encodeURIComponent('Typography Art')}`,
  },
];

const AUTOPLAY_INTERVAL_MS = 5000;
const SWIPE_THRESHOLD_PX = 40;

const Hero = () => {
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const touchStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);
  const categoryStripRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const singleFromPrice = useMemo(() => getNormalSinglePrice('6×8', '0.75'), []);
  const categoryCards = useMemo(() => getRawCategorySummaries(), []);
  const categorySlideFrames = useMemo(() => {
    const catalog = getRawProducts();
    const catSlides = HERO_SLIDES.filter((s) => s.kind === 'category');

    // Collect candidate posters per hero category (starting with the WebP lead asset)
    const poolsByCat = catSlides.map((cs) => {
      const catMatches = catalog
        .filter((p) => matchesCategoryName(p, cs.label))
        .map((p) => p.image);
      return {
        categoryName: cs.label,
        images: [cs.image, ...catMatches.slice(1)].filter(Boolean),
      };
    });

    const map: Record<string, { image: string; categoryName: string }[]> = {};
    catSlides.forEach((slide, sIdx) => {
      const mixedPicks: { image: string; categoryName: string }[] = [];
      const poolCount = poolsByCat.length;

      // Slot 0 spotlights the slide's own featured category; remaining slots mix across all categories
      for (let slotIdx = 0; slotIdx < 12; slotIdx++) {
        const poolIdx = (sIdx + slotIdx) % poolCount;
        const pool = poolsByCat[poolIdx];
        const roundIdx = Math.floor(slotIdx / poolCount) + (sIdx % 3);
        const imgSrc = pool.images[roundIdx % pool.images.length];
        mixedPicks.push({
          image: imgSrc,
          categoryName: pool.categoryName,
        });
      }
      map[slide.id] = mixedPicks;
    });
    return map;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReducedMotion(mq.matches);
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const goToSlide = useCallback((index: number) => {
    const total = HERO_SLIDES.length;
    setActiveSlide(((index % total) + total) % total);
  }, []);

  const goPrev = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      goToSlide(activeSlide - 1);
    },
    [activeSlide, goToSlide]
  );

  const goNext = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      goToSlide(activeSlide + 1);
    },
    [activeSlide, goToSlide]
  );

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused]);

  const updateCategoryScrollButtons = useCallback(() => {
    const el = categoryStripRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateCategoryScrollButtons();
    window.addEventListener('resize', updateCategoryScrollButtons);
    return () => window.removeEventListener('resize', updateCategoryScrollButtons);
  }, [updateCategoryScrollButtons, categoryCards.length]);

  const scrollCategoryStrip = (direction: 'left' | 'right') => {
    const el = categoryStripRef.current;
    if (!el) return;
    const offset = Math.round(el.clientWidth * 0.8);
    el.scrollBy({
      left: direction === 'left' ? -offset : offset,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const currentSlide = HERO_SLIDES[activeSlide];
  const nextSlideIdx = (activeSlide + 1) % HERO_SLIDES.length;
  const progressPct = ((activeSlide + 1) / HERO_SLIDES.length) * 100;

  const handleSlideActivate = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    navigate(currentSlide.to);
  };

  return (
    <section className="bg-[#F5F3EF] border-b border-[#E9E5DF]">
      {/* 1. Full-Width Room & Framed Category Carousel */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured WALLORA gallery interiors and categories"
        tabIndex={0}
        onClick={handleSlideActivate}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate(currentSlide.to);
          } else if (e.key === 'ArrowLeft') {
            goPrev();
          } else if (e.key === 'ArrowRight') {
            goNext();
          }
        }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
          didSwipeRef.current = false;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
          const deltaX = endX - touchStartXRef.current;
          touchStartXRef.current = null;
          if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX) {
            didSwipeRef.current = true;
            window.setTimeout(() => {
              didSwipeRef.current = false;
            }, 350);
            if (deltaX < 0) goToSlide(activeSlide + 1);
            else goToSlide(activeSlide - 1);
          }
        }}
        className="relative w-full h-[390px] sm:h-[520px] lg:h-[600px] overflow-hidden bg-[#151515] select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#B69A78]"
      >
        {/* Render ONLY Current and Next Slide */}
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeSlide;
          const isNext = idx === nextSlideIdx;
          if (!isCurrent && !isNext) return null;

          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 ${prefersReducedMotion
                ? ''
                : 'transition-opacity duration-700 ease-out'
                } ${isCurrent ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'}`}
            >
              {slide.kind === 'room' ? (
                <div className="w-full h-full pt-16 pb-20 sm:p-0 bg-[#151515] flex items-center justify-center">
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    loading="eager"
                    decoding={isCurrent ? 'sync' : 'async'}
                    draggable={false}
                    className="w-full h-full object-contain sm:object-cover object-center"
                  />
                </div>
              ) : (
                <div
                  className="relative w-full h-full flex items-center justify-center pt-16 pb-24 sm:py-16 px-3 sm:px-8 lg:px-12"
                  style={{
                    background:
                      'linear-gradient(180deg, #E8E2D7 0%, #EFEAE0 52%, #DFD7C8 100%)',
                  }}
                >
                  {/* Soft Studio Wall Lighting */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 38%, rgba(255,255,255,0.65) 0%, rgba(232,226,215,0) 68%)',
                    }}
                  />
                  {/* 8 to 12 Mixed-Category Posters Inside Beveled Matte-Black Clear Glass Frames */}
                  <div className="relative w-full max-w-[292px] sm:max-w-[680px] lg:max-w-[940px] grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3 lg:gap-4 items-center">
                    {(
                      categorySlideFrames[slide.id] || [
                        { image: slide.image, categoryName: slide.label },
                      ]
                    ).map((slot, frameIdx) => {
                      const visibilityClass =
                        frameIdx >= 10
                          ? 'hidden lg:block'
                          : frameIdx >= 8
                            ? 'hidden sm:block'
                            : '';
                      const staggerClass =
                        frameIdx % 2 === 1
                          ? 'translate-y-1.5 sm:translate-y-2.5'
                          : '-translate-y-1 sm:-translate-y-1.5';

                      return (
                        <Link
                          key={`${slide.id}-f-${frameIdx}`}
                          to={`/products?category=${encodeURIComponent(slot.categoryName)}`}
                          title={slot.categoryName}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (didSwipeRef.current) {
                              e.preventDefault();
                              didSwipeRef.current = false;
                            }
                          }}
                          className={`block ${visibilityClass} ${staggerClass} transition-transform duration-300 hover:scale-[1.04]`}
                        >
                          <BeveledFrameShell
                            finish="black"
                            thicknessPx={6}
                            showGlassReflection={true}
                            showWallShadow={true}
                            className="w-full aspect-[9/13]"
                            contentClassName="bg-[#121212]"
                          >
                            <img
                              src={slot.image}
                              alt={`${slot.categoryName} framed print`}
                              loading="eager"
                              decoding={isCurrent ? 'sync' : 'async'}
                              draggable={false}
                              className="w-full h-full object-cover"
                            />
                          </BeveledFrameShell>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Top & Bottom Dark Scrims for Transparent Navbar & Minimal Copy Contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,16,16,0.48) 0%, rgba(16,16,16,0.08) 26%, rgba(16,16,16,0.08) 58%, rgba(16,16,16,0.72) 100%)',
          }}
        />

        {/* Minimal Text & Small Explore Link */}
        <div className="relative z-[3] pointer-events-none h-full max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 pb-5 sm:pb-10 flex flex-col justify-end">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
            <h1 className="font-display text-xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] leading-tight text-white">
              {currentSlide.label}
            </h1>

            <Link
              to={currentSlide.to}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 bg-white hover:bg-[#F5F3EF] text-[#171717] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] transition-colors shrink-0"
            >
              <span>Explore</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* Left & Right Slide Arrows (Never Trigger Slide Navigation) */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="flex absolute left-2.5 sm:left-5 top-[44%] sm:top-1/2 -translate-y-1/2 z-[4] w-8 h-8 sm:w-10 sm:h-10 items-center justify-center rounded-full bg-[#151515]/55 hover:bg-[#151515]/85 text-white border border-white/20 backdrop-blur-sm transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="flex absolute right-2.5 sm:right-5 top-[44%] sm:top-1/2 -translate-y-1/2 z-[4] w-8 h-8 sm:w-10 sm:h-10 items-center justify-center rounded-full bg-[#151515]/55 hover:bg-[#151515]/85 text-white border border-white/20 backdrop-blur-sm transition-colors"
        >
          <ChevronRight size={18} />
        </button>

        {/* Thin Slide Progress Bar (Replaces 12 Dots) */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 h-[3px] bg-white/25 z-[5] pointer-events-none"
        >
          <div
            className={`h-full bg-white ${prefersReducedMotion ? '' : 'transition-[width] duration-500 ease-out'
              }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 2. Shop by Category Horizontal Strip */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#171717]">
              Shop by Category
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollCategoryStrip('left')}
              disabled={!canScrollLeft}
              aria-label="Scroll categories left"
              className="w-9 h-9 rounded-full bg-white border border-[#E9E5DF] hover:border-[#171717] text-[#171717] disabled:opacity-35 disabled:hover:border-[#E9E5DF] flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollCategoryStrip('right')}
              disabled={!canScrollRight}
              aria-label="Scroll categories right"
              className="w-9 h-9 rounded-full bg-white border border-[#E9E5DF] hover:border-[#171717] text-[#171717] disabled:opacity-35 disabled:hover:border-[#E9E5DF] flex items-center justify-center transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div
          ref={categoryStripRef}
          onScroll={updateCategoryScrollButtons}
          className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {categoryCards.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group shrink-0 w-[calc(50%-6px)] sm:w-[calc(33.333%-11px)] lg:w-[calc(20%-13px)] snap-start bg-white border border-[#E9E5DF] hover:border-[#171717] rounded-[4px] overflow-hidden transition-all duration-300 hover:shadow-sm flex flex-col"
            >
              <div className="w-full bg-[#F8F6F2] p-3.5 sm:p-4 flex items-center justify-center border-b border-[#E9E5DF]/70">
                <div className="w-full max-w-[140px] sm:max-w-[155px] transition-transform duration-300 group-hover:scale-[1.03]">
                  {cat.coverImage ? (
                    <RealisticFrame
                      imageSrc={cat.coverImage}
                      alt={cat.name}
                      frameColor="black"
                      aspectRatio="aspect-[9/13]"
                      thicknessPx={10}
                      showWallShadow={true}
                    />
                  ) : (
                    <BeveledFrameShell
                      finish="black"
                      thicknessPx={10}
                      showGlassReflection={true}
                      showWallShadow={true}
                      className="aspect-[9/13] w-full"
                      contentClassName="bg-white flex flex-col items-center justify-center p-3 text-center"
                    >
                      <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B69A78]">
                        WALLORA
                      </span>
                      <span className="mt-1.5 font-display text-xs font-bold text-[#171717] leading-snug line-clamp-2">
                        {cat.name}
                      </span>
                    </BeveledFrameShell>
                  )}
                </div>
              </div>

              <div className="p-3 sm:p-3.5 flex flex-col gap-1 flex-1 justify-between">
                <div>
                  <h3 className="font-display text-xs sm:text-sm font-semibold text-[#171717] truncate">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-[#777777] mt-0.5">
                    {cat.count} {cat.count === 1 ? 'Frame' : 'Frames'}
                  </p>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-[#171717] pt-1.5 border-t border-[#E9E5DF]/70">
                  From ₹{singleFromPrice}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
