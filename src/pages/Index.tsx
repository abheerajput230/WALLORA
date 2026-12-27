import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Hero from '@/components/Hero';
import FrameProductCard from '@/components/FrameProductCard';
import { FRAME_CATALOG } from '@/data/frameCatalog';
import { WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';
import { INSTAGRAM_URL } from '@/components/WalloraLogo';

const EXPLORE_CARDS = [
  {
    title: 'Single Frames',
    subtitle: 'Explore A3, A4, A5',
    to: '/shop',
    image: WALL_GALLERY_PHOTOS.gooseWarmSideboard,
  },
  {
    title: 'Wall Combos',
    subtitle: 'Explore frame sets',
    to: '/gallery-walls',
    image: WALL_GALLERY_PHOTOS.templateSofaGrid,
  },
  {
    title: 'Gift Studio',
    subtitle: 'Gifts for every occasion',
    to: '/gifts',
    image: WALL_GALLERY_PHOTOS.modernGridFamily,
  },
  {
    title: 'Custom Frames',
    subtitle: 'Your photo, your frame',
    to: '/custom-frames',
    image: WALL_GALLERY_PHOTOS.minimalArchConsole,
  },
];

const WHY_WALLORA = [
  {
    title: 'Premium Quality',
    desc: 'Solid finishes crafted for everyday living.',
  },
  {
    title: 'Safe Packaging',
    desc: 'Protective multi-layer delivery nationwide.',
  },
  {
    title: 'Custom Designs',
    desc: 'Tailored sizes, combos and personalized gifts.',
  },
];

const INSTAGRAM_SHOTS = [
  { src: WALL_GALLERY_PHOTOS.balancedFiveLiving, alt: 'Living room gallery frames' },
  { src: WALL_GALLERY_PHOTOS.classicTrioMusic, alt: 'Classic black frame trio' },
  { src: WALL_GALLERY_PHOTOS.squareClusterSage, alt: 'Bedroom wall collage' },
  { src: WALL_GALLERY_PHOTOS.deskHeroFive, alt: 'Study desk frames' },
  { src: WALL_GALLERY_PHOTOS.musicTravelLiving, alt: 'Modern interior wall art' },
];

const Index = () => {
  const bestSellers = FRAME_CATALOG.filter((item) => item.isBestSeller).slice(0, 4);

  return (
    <div className="bg-[#FFFFFF] text-[#171717]">
      {/* 1. Hero */}
      <Hero />

      {/* 2. Explore WALLORA — 4 Main Destinations */}
      <section className="py-16 lg:py-24 bg-[#FFFFFF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="mb-10 lg:mb-14">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#171717]">
              Explore WALLORA
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
            {EXPLORE_CARDS.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="group block space-y-3"
              >
                <div className="aspect-[3/4] bg-[#F5F3EF] overflow-hidden rounded-[2px]">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-end justify-between gap-2 pt-1">
                  <div>
                    <h3 className="text-base sm:text-lg font-medium text-[#171717]">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#777777] font-light">{card.subtitle}</p>
                  </div>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.6}
                    className="text-[#171717] shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Bestsellers — 4 Products */}
      <section className="py-16 lg:py-24 bg-[#FFFFFF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-end justify-between mb-10 lg:mb-12 gap-4">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#171717]">
              Bestsellers
            </h2>
            <Link
              to="/shop"
              className="text-xs font-medium uppercase tracking-[0.18em] text-[#171717] hover:text-[#777777] inline-flex items-center gap-1 transition-colors"
            >
              <span>Shop All</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
            {bestSellers.map((item) => (
              <FrameProductCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. One Wall Combos Promotion */}
      <section className="py-16 lg:py-24 bg-[#F5F3EF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <div className="aspect-[16/11] bg-white overflow-hidden rounded-[2px]">
                <img
                  src={WALL_GALLERY_PHOTOS.templateSofaGrid}
                  alt="Gallery wall frame collection over sofa"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.08] text-[#171717]">
                Make Your Wall Special.
              </h2>
              <p className="text-sm sm:text-base text-[#777777] font-light max-w-sm">
                Discover ready-made gallery wall collections.
              </p>
              <div className="pt-2">
                <Link
                  to="/gallery-walls"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
                >
                  <span>Explore Wall Combos</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Why WALLORA — 3 Simple Benefits */}
      <section className="py-14 lg:py-16 bg-[#FFFFFF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {WHY_WALLORA.map((item) => (
              <div key={item.title} className="space-y-1.5">
                <h3 className="text-base font-medium text-[#171717]">{item.title}</h3>
                <p className="text-sm text-[#777777] font-light">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Instagram Visual Strip */}
      <section className="py-14 lg:py-20 bg-[#FFFFFF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between mb-8 gap-4">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#171717]">
              Follow @WALLORA
            </h2>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium uppercase tracking-[0.18em] text-[#171717] hover:text-[#777777] inline-flex items-center gap-1 transition-colors"
            >
              <span>Instagram</span>
              <ArrowUpRight size={14} />
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {INSTAGRAM_SHOTS.map((shot) => (
              <a
                key={shot.alt}
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group aspect-square bg-[#F5F3EF] overflow-hidden rounded-[2px]"
              >
                <img
                  src={shot.src}
                  alt={shot.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
