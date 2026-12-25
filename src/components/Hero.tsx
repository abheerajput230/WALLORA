import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';

const Hero = () => {
  return (
    <section className="relative w-full min-h-[78vh] lg:min-h-[86vh] flex items-end overflow-hidden bg-[#151515]">
      {/* Immersive Lifestyle Photography */}
      <motion.img
        initial={{ scale: 1.04, opacity: 0.92 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        src={WALL_GALLERY_PHOTOS.balancedFiveLiving}
        alt="Modern living room wall with curated black photo frames"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Restrained Cinematic Scrim for Editorial Legibility */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(21,21,21,0.78) 0%, rgba(21,21,21,0.42) 48%, rgba(21,21,21,0.14) 100%)',
        }}
      />

      {/* Editorial Copy & Dual CTAs */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
        <div className="max-w-2xl space-y-6">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E9E5DF]"
          >
            THE ART OF PERSONAL SPACES
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.6 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.03em] leading-[1.03] text-white"
          >
            Your Walls.
            <br />
            Your Story.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.6 }}
            className="text-sm sm:text-base text-[#E9E5DF]/90 font-light max-w-md leading-relaxed"
          >
            Thoughtfully designed frames and curated wall art that turn empty spaces into personal expressions.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.6 }}
            className="flex flex-wrap items-center gap-3.5 pt-2"
          >
            <Link
              to="/shop"
              className="px-7 py-3.5 bg-white hover:bg-[#F5F3EF] text-[#171717] text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
            >
              EXPLORE COLLECTION
            </Link>

            <Link
              to="/gallery-walls"
              className="px-7 py-3.5 border border-white/80 hover:bg-white hover:text-[#171717] text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
            >
              CREATE YOUR WALL
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
