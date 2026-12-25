import { Link } from 'react-router-dom';
import { INSTAGRAM_URL } from '@/components/WalloraLogo';

const Footer = () => {
  return (
    <footer className="bg-[#151515] text-white border-t border-[#262626]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="inline-block text-lg font-semibold tracking-[0.26em] text-white uppercase"
            >
              WALLORA
            </Link>
            <p className="text-sm text-[#A3A3A3] max-w-xs font-light leading-relaxed">
              Turn Your Walls Into Art.
            </p>
            <p className="text-xs text-[#777777] max-w-xs leading-relaxed">
              Handcrafted solid wood photo frames, custom sizing studio, and curated gallery wall collage sets.
            </p>
          </div>

          {/* Shop */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-[#B69A78] font-medium">
              Shop
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D4D4D4] font-light">
              <li>
                <Link to="/shop/a3-frames" className="hover:text-white transition-colors">
                  A3 Frames
                </Link>
              </li>
              <li>
                <Link to="/shop/a4-frames" className="hover:text-white transition-colors">
                  A4 Frames
                </Link>
              </li>
              <li>
                <Link to="/shop/a5-frames" className="hover:text-white transition-colors">
                  A5 Frames
                </Link>
              </li>
              <li>
                <Link to="/custom-frames" className="hover:text-white transition-colors">
                  Custom Frames
                </Link>
              </li>
              <li>
                <Link to="/gallery-walls" className="hover:text-white transition-colors">
                  Wall Collages
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-[#B69A78] font-medium">
              Support
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D4D4D4] font-light">
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/policy/shipping" className="hover:text-white transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/policy/returns" className="hover:text-white transition-colors">
                  Return Policy
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-white transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-white transition-colors">
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Brand Links */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-[#B69A78] font-medium">
              Brand
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D4D4D4] font-light">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About WALLORA
                </Link>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram
                </a>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Our Story
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Payment Badges */}
        <div className="border-t border-[#262626] mt-16 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#777777]">
          <div className="flex flex-wrap items-center justify-center gap-5">
            <span>© 2026 WALLORA. All rights reserved.</span>
            <Link to="/policy/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/policy/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>

          {/* Minimal Monochrome Payment Indicators */}
          <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] uppercase text-[#A3A3A3]">
            {['UPI', 'VISA', 'MASTERCARD', 'RUPAY'].map((pm) => (
              <span
                key={pm}
                className="px-2 py-1 border border-[#2E2E2E] rounded-[2px] bg-[#1C1C1C]"
              >
                {pm}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
