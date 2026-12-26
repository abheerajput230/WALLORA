import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import Hero from '@/components/Hero';
import FrameThemesSection from '@/components/FrameThemesSection';
import ThreeLayerFrameSection from '@/components/ThreeLayerFrameSection';
import CustomFrameSection from '@/components/CustomFrameSection';
import FrameProductCard from '@/components/FrameProductCard';
import { FRAME_CATALOG, CUSTOMER_REVIEWS } from '@/data/frameCatalog';
import { WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';
import { INSTAGRAM_URL } from '@/components/WalloraLogo';

const FEATURED_CATEGORIES = [
  {
    title: 'A3 Frames',
    subtitle: '29.7 × 42 cm',
    to: '/shop/a3-frames',
    image: WALL_GALLERY_PHOTOS.balancedFiveLiving,
    spanClass: 'md:col-span-6 lg:col-span-4 aspect-[4/5]',
  },
  {
    title: 'A4 Frames',
    subtitle: '21 × 29.7 cm',
    to: '/shop/a4-frames',
    image: WALL_GALLERY_PHOTOS.gooseWarmSideboard,
    spanClass: 'md:col-span-6 lg:col-span-4 aspect-[4/5]',
  },
  {
    title: 'A5 Frames',
    subtitle: '14.8 × 21 cm',
    to: '/shop/a5-frames',
    image: WALL_GALLERY_PHOTOS.deskHeroFive,
    spanClass: 'md:col-span-6 lg:col-span-4 aspect-[4/5]',
  },
  {
    title: 'Custom Frames',
    subtitle: 'Tailored to Measure',
    to: '/custom-frames',
    image: WALL_GALLERY_PHOTOS.minimalArchConsole,
    spanClass: 'md:col-span-6 lg:col-span-6 aspect-[16/10]',
  },
  {
    title: 'Wall Collage',
    subtitle: 'Curated Gallery Sets',
    to: '/gallery-walls',
    image: WALL_GALLERY_PHOTOS.templateSofaGrid,
    spanClass: 'md:col-span-6 lg:col-span-3 aspect-[4/4]',
  },
  {
    title: 'Multi-Frame Sets',
    subtitle: 'Coordinated Pairs & Trios',
    to: '/shop/multi-frame-sets',
    image: WALL_GALLERY_PHOTOS.classicTrioMusic,
    spanClass: 'md:col-span-6 lg:col-span-3 aspect-[4/4]',
  },
];

const COLLAGE_COMPOSITIONS = [
  {
    id: 'trio',
    label: 'Three-Frame Compositions',
    meta: 'Classic Trio • Living Room Sofa',
    to: '/gallery-walls/classic-trio',
    primaryImage: WALL_GALLERY_PHOTOS.classicTrioMusic,
    secondaryImage: WALL_GALLERY_PHOTOS.balancedFiveLiving,
  },
  {
    id: 'four',
    label: 'Four-Frame Compositions',
    meta: 'Modern Grid & Square Cluster',
    to: '/gallery-walls/modern-grid',
    primaryImage: WALL_GALLERY_PHOTOS.modernGridFamily,
    secondaryImage: WALL_GALLERY_PHOTOS.squareClusterSage,
  },
  {
    id: 'six',
    label: 'Six-Frame Compositions',
    meta: 'Symmetric Grid & Staircase Flow',
    to: '/gallery-walls/symmetric-grid',
    primaryImage: WALL_GALLERY_PHOTOS.mixMatchLiving,
    secondaryImage: WALL_GALLERY_PHOTOS.italianMuseumWall,
  },
  {
    id: 'custom',
    label: 'Custom Gallery Wall Sets',
    meta: 'Interactive 4×4 Wall Studio',
    to: '/custom-frame',
    primaryImage: WALL_GALLERY_PHOTOS.estateBlackWhiteSofa,
    secondaryImage: WALL_GALLERY_PHOTOS.sportsLuxurySofa,
  },
];

const WHY_WALLORA = [
  {
    num: '01',
    title: 'Premium Materials',
    desc: 'Thoughtfully selected materials and refined finishes.',
  },
  {
    num: '02',
    title: 'Designed for Your Space',
    desc: 'Frames that complement modern interiors.',
  },
  {
    num: '03',
    title: 'Carefully Packed',
    desc: 'Protective packaging designed for safe delivery.',
  },
  {
    num: '04',
    title: 'Made for Memories',
    desc: 'Turn meaningful moments into lasting wall art.',
  },
];

const INSPIRATION_GALLERY = [
  {
    src: WALL_GALLERY_PHOTOS.balancedFiveLiving,
    alt: 'Living room gallery wall arrangement',
    label: 'Living Room Gallery Wall',
    to: '/gallery-walls/balanced-five',
  },
  {
    src: WALL_GALLERY_PHOTOS.squareClusterSage,
    alt: 'Minimalist bedroom corner wall decor',
    label: 'Bedroom Wall Decor',
    to: '/gallery-walls/square-cluster',
  },
  {
    src: WALL_GALLERY_PHOTOS.minimalArchConsole,
    alt: 'Minimalist monochrome interior wall frames',
    label: 'Minimalist Interior',
    to: '/gallery-walls/horizontal-flow',
  },
  {
    src: WALL_GALLERY_PHOTOS.deskHeroFive,
    alt: 'Workspace desk framed prints',
    label: 'Desk & Workspace Frames',
    to: '/gallery-walls/vertical-cascade',
  },
  {
    src: WALL_GALLERY_PHOTOS.musicTravelLiving,
    alt: 'Personal photo collage arrangement',
    label: 'Personal Photo Collage',
    to: '/gallery-walls/balanced-five',
  },
];

const Index = () => {
  const bestSellers = FRAME_CATALOG.filter((item) => item.isBestSeller).slice(0, 4);
  const [activeCollageIdx, setActiveCollageIdx] = useState(0);
  const activeCollage = COLLAGE_COMPOSITIONS[activeCollageIdx];

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <div className="bg-[#FFFFFF] text-[#171717]">
      {/* 4. Hero Section — First Impression */}
      <Hero />

      {/* 5. Featured Categories — Find Your Perfect Frame */}
      <section className=" py-10  bg-[#FFFFFF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-12 lg:mb-16 space-y-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
              Collections
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#171717]">
              Find Your Perfect Frame.
            </h2>
            <p className="text-sm sm:text-base text-[#777777] font-light">
              Designed to complement every space, every memory and every style.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8">
            {FEATURED_CATEGORIES.map((cat) => (
              <Link
                key={cat.title}
                to={cat.to}
                className={`group block relative overflow-hidden bg-[#F5F3EF] rounded-[2px] ${cat.spanClass}`}
              >
                <img
                  src={cat.image}
                  alt={cat.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(23,23,23,0) 52%, rgba(23,23,23,0.68) 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end justify-between text-white">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#E9E5DF] block mb-1">
                      {cat.subtitle}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-medium tracking-tight">
                      {cat.title}
                    </h3>
                  </div>
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.6}
                    className="transform transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Best Sellers — The Pieces Everyone Loves */}
      <section className=" py-10  bg-[#FFFFFF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="max-w-xl space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
                Bestsellers
              </p>
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#171717]">
                The Pieces Everyone Loves.
              </h2>
              <p className="text-sm sm:text-base text-[#777777] font-light">
                Our most loved designs, selected to elevate everyday spaces.
              </p>
            </div>
            <Link
              to="/shop"
              className="text-xs font-medium uppercase tracking-[0.18em] text-[#171717] hover:text-[#B69A78] inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <span>Shop All Frames</span>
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

      {/* Curated Artwork Genres (Gods, Cars, Bikes, Art) */}
      <FrameThemesSection />

      {/* 3-Layer Split Panoramic Triptych Frames */}
      <ThreeLayerFrameSection />

      {/* 7. Wall Collage — Signature Collection */}
      <section className=" py-10  bg-[#F5F3EF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Editorial Copy + Composition Selector */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
                  Signature Collection
                </p>
                <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] leading-[1.08] text-[#171717]">
                  More Than Frames.
                  <br />A Whole Wall Story.
                </h2>
                <p className="text-sm sm:text-base text-[#777777] font-light leading-relaxed max-w-md">
                  Create a gallery wall that reflects your memories, personality and style.
                </p>
              </div>

              <div className="divide-y divide-[#E9E5DF] border-y border-[#E9E5DF]">
                {COLLAGE_COMPOSITIONS.map((comp, idx) => {
                  const active = idx === activeCollageIdx;
                  return (
                    <div
                      key={comp.id}
                      onMouseEnter={() => setActiveCollageIdx(idx)}
                      onClick={() => setActiveCollageIdx(idx)}
                      className="py-3.5 flex items-center justify-between cursor-pointer group"
                    >
                      <div>
                        <p
                          className={`text-sm font-medium transition-colors ${active ? 'text-[#171717]' : 'text-[#777777] group-hover:text-[#171717]'
                            }`}
                        >
                          {comp.label}
                        </p>
                        <p className="text-xs text-[#777777] font-light mt-0.5">{comp.meta}</p>
                      </div>
                      <Link
                        to={comp.to}
                        className="p-1.5 text-[#171717] hover:text-[#B69A78] transition-colors"
                        aria-label={`Explore ${comp.label}`}
                      >
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  );
                })}
              </div>

              <Link
                to="/gallery-walls"
                className="inline-block px-7 py-3.5 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
              >
                DISCOVER WALL COLLAGES
              </Link>
            </div>

            {/* Asymmetrical Layered Photography */}
            <div className="lg:col-span-7 grid grid-cols-12 gap-5 items-end">
              <Link
                to={activeCollage.to}
                className="col-span-8 aspect-[4/5] bg-white overflow-hidden rounded-[2px] group"
              >
                <img
                  src={activeCollage.primaryImage}
                  alt={activeCollage.label}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </Link>
              <Link
                to="/gallery-walls"
                className="col-span-4 aspect-[3/4] bg-white overflow-hidden rounded-[2px] mb-10 group"
              >
                <img
                  src={activeCollage.secondaryImage}
                  alt="Gallery wall detail"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Custom Frame Experience — Make It Personal */}
      <CustomFrameSection />

      {/* 9. Editorial Brand Story Section (#151515 Dark Band) */}
      <section className=" py-10  bg-[#151515] text-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
                Editorial Manifesto
              </p>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.025em] leading-[1.06]">
                Art Is Not Just What You See.
                <br />
                It&apos;s What You Feel.
              </h2>
              <p className="text-sm sm:text-base text-[#A3A3A3] font-light leading-relaxed max-w-md">
                At WALLORA, we believe the spaces we live in should reflect the moments, people and things that matter most. Our frames are designed to make your memories part of your everyday surroundings.
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-block px-7 py-3.5 border border-white/75 hover:bg-white hover:text-[#171717] text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
                >
                  OUR STORY
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/4] sm:aspect-[5/4] overflow-hidden rounded-[2px] bg-[#1F1F1F]">
                <img
                  src={WALL_GALLERY_PHOTOS.moodyCinemaCorner}
                  alt="Moody modern interior with black framed prints"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Why WALLORA — Numbered Minimal Strip */}
      <section className="py-20 lg:py-24 bg-[#F5F3EF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {WHY_WALLORA.map((item) => (
              <div key={item.num} className="pt-5 border-t border-[#171717]/20 space-y-2.5">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#B69A78] block">
                  {item.num}
                </span>
                <h3 className="text-base font-medium text-[#171717]">{item.title}</h3>
                <p className="text-sm text-[#777777] font-light leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Customer Reviews — Words That Stay With Us */}
      <section className=" py-10  bg-[#FFFFFF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-xl mb-12 space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
              Client Spaces
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#171717]">
              Words That Stay With Us.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {CUSTOMER_REVIEWS.map((rev) => (
              <div key={rev.id} className="pt-6 border-t border-[#E9E5DF] space-y-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="aspect-[16/10] bg-[#F5F3EF] overflow-hidden rounded-[2px]">
                    <img
                      src={rev.productImage}
                      alt={rev.productPurchased}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#171717]">
                    <span className="tracking-widest">{'★'.repeat(rev.rating)}</span>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#777777]">
                      Verified Purchase
                    </span>
                  </div>
                  <p className="text-sm text-[#171717] font-light leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="text-xs text-[#777777]">
                  <span className="font-medium text-[#171717]">{rev.name}</span> — {rev.city}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Instagram / Inspiration Gallery */}
      <section className=" py-10  bg-[#FFFFFF] border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
                Editorial Lookbook
              </p>
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#171717]">
                A Little WALLORA Inspiration.
              </h2>
              <p className="text-sm sm:text-base text-[#777777] font-light">
                See how our frames transform everyday spaces.
              </p>
            </div>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 border border-[#171717] hover:bg-[#171717] hover:text-white text-[#171717] text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors shrink-0 self-start md:self-auto"
            >
              FOLLOW @WALLORA
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {INSPIRATION_GALLERY.map((shot) => (
              <Link
                key={shot.label}
                to={shot.to}
                className="group relative aspect-[3/4] bg-[#F5F3EF] overflow-hidden rounded-[2px]"
              >
                <img
                  src={shot.src}
                  alt={shot.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(23,23,23,0) 45%, rgba(23,23,23,0.72) 100%)',
                  }}
                >
                  <span className="text-xs font-medium text-white tracking-wide">
                    {shot.label}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 13. Newsletter Section */}
      <section className="py-20 lg:py-24 bg-[#F5F3EF]">
        <div className="max-w-xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#171717]">
            Make Space for Inspiration.
          </h2>
          <p className="text-sm text-[#777777] font-light">
            Get new collections, design inspiration and exclusive updates.
          </p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-[#E9E5DF] rounded-[2px] text-xs font-medium text-[#171717]">
              <Check size={14} className="text-[#B69A78]" />
              <span>Thank you for subscribing to the WALLORA Journal.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-white border border-[#E9E5DF] px-4 py-3 text-sm text-[#171717] placeholder:text-[#777777] rounded-[2px] focus:outline-none focus:border-[#171717]"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors shrink-0"
              >
                SUBSCRIBE
              </button>
            </form>
          )}

          <p className="text-[11px] text-[#777777] font-light">
            Curated releases only. Unsubscribe at any time.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Index;
