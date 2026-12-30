import { Link } from 'react-router-dom';
import { INSTAGRAM_URL } from '@/components/WalloraLogo';

const Footer = () => {
  return (
    <footer className="bg-[#151515] text-white border-t border-[#262626]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-10 border-b border-[#262626]">
          <div className="space-y-1.5">
            <Link
              to="/"
              className="inline-block text-lg font-semibold tracking-[0.26em] text-white uppercase"
            >
              WALLORA
            </Link>
            <p className="text-xs text-[#A3A3A3] font-light">
              Turn Your Walls Into Art.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-xs uppercase tracking-[0.16em] text-[#D4D4D4]">
            <Link to="/shop" className="hover:text-white transition-colors">
              Shop
            </Link>
            <Link to="/gallery-walls" className="hover:text-white transition-colors">
              Wall Combos
            </Link>
            <Link to="/gifts" className="hover:text-white transition-colors">
              Gifts
            </Link>
            <Link to="/custom-frames" className="hover:text-white transition-colors">
              Custom
            </Link>
            <Link to="/price-list" className="hover:text-white transition-colors">
              Price List
            </Link>
            <Link to="/wall-stories" className="hover:text-white transition-colors">
              Wall Stories
            </Link>
            <Link to="/about" className="hover:text-white transition-colors">
              About
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link to="/policy/shipping" className="hover:text-white transition-colors">
              Shipping
            </Link>
            <Link to="/policy/returns" className="hover:text-white transition-colors">
              Returns
            </Link>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Instagram
            </a>
          </nav>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#777777]">
          <span>© 2026 WALLORA. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <Link to="/policy/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link to="/policy/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
