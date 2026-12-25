import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, Mail, MapPin } from 'lucide-react';
import { STORE_WHATSAPP_NUMBER } from '@/data/products';
import WalloraLogo, { INSTAGRAM_URL } from '@/components/WalloraLogo';

const Footer = () => {
  return (
    <footer className="bg-[#2A1810] text-[#E6DDD0] border-t border-[#3F261A]">
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* About WALLORA */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <WalloraLogo variant="footer" theme="dark" />
            </Link>
            <p className="text-xs sm:text-sm text-[#CFC3B4] leading-relaxed max-w-sm">
              WALLORA crafts architectural photo frames, made-to-measure bespoke frames, and curated gallery wall collage sets designed to turn everyday walls into curated interior art.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#4D3224] hover:border-[#C69749] text-xs font-medium text-[#FAF7F2] transition-colors"
              >
                <Instagram size={14} className="text-[#DFB871]" />
                <span>@bywallora</span>
              </a>
              <a
                href={`https://wa.me/${STORE_WHATSAPP_NUMBER}?text=Hi%20WALLORA!%20I%20have%20an%20enquiry.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#4D3224] hover:border-[#C69749] text-xs font-medium text-[#FAF7F2] transition-colors"
              >
                <MessageCircle size={14} className="text-[#DFB871]" />
                <span>WhatsApp Support</span>
              </a>
            </div>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFB871] mb-4">
              Shop Categories
            </h4>
            <ul className="space-y-2.5 text-xs text-[#CFC3B4]">
              <li>
                <Link to="/shop/a3-frames" className="hover:text-white transition-colors">
                  A3 Photo Frames
                </Link>
              </li>
              <li>
                <Link to="/shop/a4-frames" className="hover:text-white transition-colors">
                  A4 Photo Frames
                </Link>
              </li>
              <li>
                <Link to="/shop/a5-frames" className="hover:text-white transition-colors">
                  A5 Photo Frames
                </Link>
              </li>
              <li>
                <Link to="/shop/custom-frames" className="hover:text-white transition-colors">
                  Custom Photo Frames
                </Link>
              </li>
              <li>
                <Link to="/gallery-walls" className="hover:text-white transition-colors">
                  Gallery Wall Collections
                </Link>
              </li>
              <li>
                <Link to="/shop/multi-frame-sets" className="hover:text-white transition-colors">
                  Multi-Frame Sets
                </Link>
              </li>
              <li>
                <Link to="/shop/individual-frames" className="hover:text-white transition-colors">
                  Individual Wall Frames
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Care */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFB871] mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-xs text-[#CFC3B4]">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About WALLORA
                </Link>
              </li>
              <li>
                <Link to="/policy/shipping" className="hover:text-white transition-colors">
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link to="/policy/returns" className="hover:text-white transition-colors">
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/policy/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policy/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFB871] mb-4">
              Contact Information
            </h4>
            <div className="space-y-3 text-xs text-[#CFC3B4]">
              <p className="flex items-start gap-2">
                <MapPin size={14} className="text-[#DFB871] shrink-0 mt-0.5" />
                <span>WALLORA Framing Atelier, Jaipur &amp; Pan-India Express Delivery</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail size={14} className="text-[#DFB871] shrink-0" />
                <a href="mailto:care@wallora.in" className="hover:text-white transition-colors">
                  care@wallora.in
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MessageCircle size={14} className="text-[#DFB871] shrink-0" />
                <span>+91 82782 24150 (Mon–Sat, 10am–7pm)</span>
              </p>
              <Link
                to="/contact"
                className="inline-block mt-2 text-[11px] font-semibold uppercase tracking-wider text-[#DFB871] hover:underline"
              >
                Send an Enquiry →
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-[#3F261A] mt-12 pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#9E8F7E]">
          <p>© 2026 WALLORA. Turn Your Walls Into Art. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/shop" className="hover:text-[#FAF7F2]">Shop</Link>
            <Link to="/gallery-walls" className="hover:text-[#FAF7F2]">Gallery Walls</Link>
            <Link to="/account" className="hover:text-[#FAF7F2]">My Account</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
