import { Link } from 'react-router-dom';
import { WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';

const Hero = () => {
  return (
    <section className="relative w-full min-h-[76vh] lg:min-h-[84vh] flex items-end overflow-hidden bg-[#151515]">
      <img
        src={WALL_GALLERY_PHOTOS.balancedFiveLiving}
        alt="Modern living room wall featuring framed art"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(21,21,21,0.74) 0%, rgba(21,21,21,0.36) 50%, rgba(21,21,21,0.12) 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
        <div className="max-w-xl space-y-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E9E5DF]">
            TURN YOUR WALLS INTO ART.
          </p>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.03em] leading-[1.03] text-white">
            Your Walls.
            <br />
            Your Story.
          </h1>

          <p className="text-sm sm:text-base text-[#E9E5DF]/90 font-light max-w-md leading-relaxed">
            Frames made for your favourite moments.
          </p>

          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-block px-7 py-3.5 bg-white hover:bg-[#F5F3EF] text-[#171717] text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
            >
              Explore Collection
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
