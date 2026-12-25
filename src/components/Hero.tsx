import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { GALLERY_WALL_COLLECTIONS } from '@/data/galleryWallCollections';
import GalleryLayoutMockup from '@/components/GalleryLayoutMockup';

const Hero = () => {
  const heroArrangement = GALLERY_WALL_COLLECTIONS[3]; // Balanced Five focal gallery wall
  const [heroView, setHeroView] = useState<'photo' | 'blueprint'>('photo');

  return (
    <section className="relative overflow-hidden bg-[#FAF7F2] border-b border-[#E5DCCD]">
      <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Copy */}
          <div className="lg:col-span-5 space-y-6">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-block text-[11px] font-semibold uppercase tracking-[0.25em] text-[#A87B34] border-b border-[#C69749]/40 pb-1.5"
            >
              WALLORA • Handcrafted Gallery Atelier
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.5 }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#2A1810] leading-[1.1] tracking-tight"
            >
              Turn Your Walls Into Art.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.5 }}
              className="text-base sm:text-lg text-[#5C4938] leading-relaxed max-w-lg"
            >
              Discover Premium Photo Frames &amp; Beautiful Gallery Wall Collections crafted in solid hardwood, warm oak, matte black, and brushed gold.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.5 }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <Link
                to="/shop"
                className="px-7 py-3.5 bg-[#2A1810] hover:bg-[#3F261A] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors"
              >
                <span>Explore Frames</span>
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/gallery-walls"
                className="px-7 py-3.5 bg-transparent hover:bg-[#F3EDE3] text-[#2A1810] border border-[#2A1810] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors"
              >
                <span>Explore Gallery Walls</span>
              </Link>
            </motion.div>

            {/* Authoritative Atelier Quick Specs */}
            <div className="pt-6 border-t border-[#E5DCCD] grid grid-cols-3 gap-4 text-left">
              <div>
                <span className="font-display text-xl font-bold text-[#2A1810] block">12</span>
                <span className="text-[11px] text-[#6E5E50]">Gallery Wall Layouts</span>
              </div>
              <div>
                <span className="font-display text-xl font-bold text-[#2A1810] block">4 Sizes</span>
                <span className="text-[11px] text-[#6E5E50]">A3, A4, A5 &amp; Custom</span>
              </div>
              <div>
                <span className="font-display text-xl font-bold text-[#2A1810] block">100%</span>
                <span className="text-[11px] text-[#6E5E50]">Shatterproof Acrylic</span>
              </div>
            </div>
          </div>

          {/* Large Interior Living Room Mockup with Black Gallery Frames */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="relative border border-[#E5DCCD] bg-[#F3EDE3] shadow-xl overflow-hidden">
                {heroView === 'photo' ? (
                  <div className="aspect-[16/11] w-full overflow-hidden">
                    <img
                      src={heroArrangement.previewPhotos[0]}
                      alt={`${heroArrangement.name} Living Room Gallery Wall`}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                ) : (
                  <GalleryLayoutMockup
                    collection={heroArrangement}
                    finish="Matte Black"
                    showRoomSofa={true}
                  />
                )}

                {/* Subtle Photo / Blueprint Switcher */}
                <div className="absolute top-3 right-3 z-10 inline-flex bg-white/95 border border-[#E5DCCD] text-[10px] font-semibold uppercase tracking-wider">
                  <button
                    type="button"
                    onClick={() => setHeroView('photo')}
                    className={`px-2.5 py-1.5 transition-colors ${
                      heroView === 'photo'
                        ? 'bg-[#2A1810] text-[#FAF7F2]'
                        : 'text-[#3D2518] hover:bg-[#F3EDE3]'
                    }`}
                  >
                    Room Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroView('blueprint')}
                    className={`px-2.5 py-1.5 transition-colors ${
                      heroView === 'blueprint'
                        ? 'bg-[#2A1810] text-[#FAF7F2]'
                        : 'text-[#3D2518] hover:bg-[#F3EDE3]'
                    }`}
                  >
                    Layout Blueprint
                  </button>
                </div>
              </div>

              <Link
                to={`/gallery-walls/${heroArrangement.slug}`}
                className="mt-3 flex items-center justify-between px-4 py-3 bg-white border border-[#E5DCCD] hover:border-[#C69749] transition-colors text-xs"
              >
                <div>
                  <span className="font-semibold text-[#2A1810]">
                    Featured Room Set: {heroArrangement.name}
                  </span>
                  <span className="text-[#6E5E50] ml-2">
                    ({heroArrangement.totalFrames} Black Frames • ₹{heroArrangement.price})
                  </span>
                </div>
                <span className="font-semibold text-[#A87B34] uppercase tracking-wider text-[11px]">
                  Shop This Look →
                </span>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
