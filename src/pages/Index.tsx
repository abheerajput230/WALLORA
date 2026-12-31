import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Hero from '@/components/Hero';
import HomeSizeFramesSection from '@/components/HomeSizeFramesSection';
import ThreeLayerFrameSection from '@/components/ThreeLayerFrameSection';
import { WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';
import { INSTAGRAM_URL } from '@/components/WalloraLogo';

interface EditorialCardItem {
  title: string;
  subtitle: string;
  ctaLabel: string;
  to: string;
  image: string;
  alt: string;
}

const WALL_COMBO_CARDS: EditorialCardItem[] = [
  {
    title: 'Make Your Wall',
    subtitle: 'Arrange multiple frames visually and preview live wall pricing.',
    ctaLabel: 'Make Your Wall',
    to: '/make-your-wall',
    image: WALL_GALLERY_PHOTOS.balancedFiveLiving,
    alt: 'Custom interactive living room wall arrangement',
  },
  {
    title: 'Gallery Walls',
    subtitle: 'Ready-made multi-frame sets curated for living rooms and bedrooms.',
    ctaLabel: 'Explore Gallery Walls',
    to: '/gallery-walls',
    image: WALL_GALLERY_PHOTOS.templateSofaGrid,
    alt: 'Symmetrical framed gallery wall above sofa',
  },
  {
    title: 'Multi-Frame Sets',
    subtitle: 'Matching sets crafted in 3, 4, 5, and 6 frame combinations.',
    ctaLabel: 'Shop Multi-Frame Sets',
    to: '/shop/multi-frame-sets',
    image: WALL_GALLERY_PHOTOS.classicTrioMusic,
    alt: 'Coordinated three-piece multi-frame wall set',
  },
];

const CUSTOM_CARDS: EditorialCardItem[] = [
  {
    title: 'Custom Size',
    subtitle: 'Choose your frame dimensions, border width, and Clear Glass profile.',
    ctaLabel: 'Explore Custom Sizes',
    to: '/custom-frames',
    image: WALL_GALLERY_PHOTOS.minimalArchConsole,
    alt: 'Minimal interior console framed to custom proportions',
  },
  {
    title: 'Upload Your Photo',
    subtitle: 'Upload any portrait or memory and frame it on 300 GSM archival stock.',
    ctaLabel: 'Upload Your Photo',
    to: '/custom-frame',
    image: WALL_GALLERY_PHOTOS.gooseWarmSideboard,
    alt: 'Custom framed print displayed over a warm sideboard',
  },
];

const ABOUT_CARDS: EditorialCardItem[] = [
  {
    title: 'Our Story',
    subtitle: 'Thoughtful framing built around lasting finishes and honest pricing.',
    ctaLabel: 'Our Story',
    to: '/about',
    image: WALL_GALLERY_PHOTOS.italianMuseumWall,
    alt: 'WALLORA signature gallery wall craftsmanship',
  },
  {
    title: 'Wall Stories',
    subtitle: 'See customer walls in real homes and earn rewards when you share yours.',
    ctaLabel: 'Explore Wall Stories',
    to: '/wall-stories',
    image: WALL_GALLERY_PHOTOS.vinylDarkSideboard,
    alt: 'Customer framed vinyl and art wall setup',
  },
  {
    title: 'Contact',
    subtitle: 'Questions on sizing, bulk walls, or custom orders? Reach out directly.',
    ctaLabel: 'Contact Us',
    to: '/contact',
    image: WALL_GALLERY_PHOTOS.monochromeChair,
    alt: 'Minimal armchair corner with framed wall print',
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
  { src: WALL_GALLERY_PHOTOS.moodyCinemaCorner, alt: 'Moody interior gallery wall frames' },
  { src: WALL_GALLERY_PHOTOS.diamondCenterSofa, alt: 'Symmetrical framed wall layout' },
  { src: WALL_GALLERY_PHOTOS.squareClusterSage, alt: 'Bedroom wall collage' },
  { src: WALL_GALLERY_PHOTOS.deskHeroFive, alt: 'Study desk frames' },
  { src: WALL_GALLERY_PHOTOS.musicTravelLiving, alt: 'Modern interior wall art' },
];

interface EditorialSectionProps {
  headingId: string;
  eyebrow: string;
  title: string;
  cards: EditorialCardItem[];
  columns: 2 | 3;
  surfaceBg: 'white' | 'ivory';
}

const EditorialCardSection = ({
  headingId,
  eyebrow,
  title,
  cards,
  columns,
  surfaceBg,
}: EditorialSectionProps) => {
  const isIvory = surfaceBg === 'ivory';
  return (
    <section
      aria-labelledby={headingId}
      className={`py-16 lg:py-24 border-b border-[#E9E5DF] ${
        isIvory ? 'bg-[#F5F3EF]' : 'bg-[#FFFFFF]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="mb-10 lg:mb-12 max-w-2xl space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#777777]">
            {eyebrow}
          </p>
          <h2
            id={headingId}
            className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#171717]"
          >
            {title}
          </h2>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 lg:gap-8 ${
            columns === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
          }`}
        >
          {cards.map((card) => (
            <article
              key={card.to}
              className={`group flex flex-col border border-[#E9E5DF] rounded-[2px] overflow-hidden ${
                isIvory ? 'bg-[#FFFFFF]' : 'bg-[#F5F3EF]'
              }`}
            >
              <div
                className={`overflow-hidden bg-[#EAE6DF] ${
                  columns === 2 ? 'aspect-[16/11]' : 'aspect-[4/3]'
                }`}
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-1.5">
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#171717]">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#777777] font-light leading-relaxed max-w-md">
                    {card.subtitle}
                  </p>
                </div>
                <div>
                  <Link
                    to={card.to}
                    className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.16em] rounded-[2px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] focus-visible:ring-offset-2"
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

const Index = () => {
  return (
    <div className="bg-[#FFFFFF] text-[#171717]">
      {/* 1. Hero Carousel & Dynamic Shop by Category Strip */}
      <Hero />

      {/* 2. Wall Combos Editorial Section */}
      <EditorialCardSection
        headingId="home-wall-combos-heading"
        eyebrow="Curated Sets"
        title="Wall Combos"
        cards={WALL_COMBO_CARDS}
        columns={3}
        surfaceBg="white"
      />

      {/* 3. Gifts Editorial Feature */}
      <section
        aria-labelledby="home-gifts-heading"
        className="py-16 lg:py-24 bg-[#F5F3EF] border-b border-[#E9E5DF]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <div className="aspect-[16/11] bg-white border border-[#E9E5DF] overflow-hidden rounded-[2px]">
                <img
                  src={WALL_GALLERY_PHOTOS.modernGridFamily}
                  alt="Personalized family and celebration framed gifts"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#777777]">
                Gift Studio
              </p>
              <h2
                id="home-gifts-heading"
                className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.08] text-[#171717]"
              >
                Framed Gifts Worth Keeping.
              </h2>
              <p className="text-sm sm:text-base text-[#777777] font-light max-w-md leading-relaxed">
                Personalize birthday, anniversary, couple, and family keepsakes ready to unwrap.
              </p>
              <div className="pt-2">
                <Link
                  to="/gifts"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] focus-visible:ring-offset-2"
                >
                  <span>Explore Gifts</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Layer Split Panoramic Frames */}
      <ThreeLayerFrameSection />

      {/* 4. Shop By Frame Size */}
      <HomeSizeFramesSection />

      {/* 5. Custom Framing Editorial Section */}
      <EditorialCardSection
        headingId="home-custom-heading"
        eyebrow="Tailored Studio"
        title="Custom"
        cards={CUSTOM_CARDS}
        columns={2}
        surfaceBg="white"
      />

      {/* 6. About WALLORA Editorial Section */}
      <EditorialCardSection
        headingId="home-about-heading"
        eyebrow="Inside WALLORA"
        title="About & Community"
        cards={ABOUT_CARDS}
        columns={3}
        surfaceBg="ivory"
      />

      {/* 7. Why WALLORA — 3 Simple Benefits */}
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

      {/* 8. Instagram Visual Strip */}
      <section className="py-14 lg:py-20 bg-[#FFFFFF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between mb-8 gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#171717]">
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
