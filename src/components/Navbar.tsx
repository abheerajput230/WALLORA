import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  User,
  Heart,
  ArrowUpRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import { WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';
import { INSTAGRAM_URL } from '@/components/WalloraLogo';

const MEGA_SHOP_FRAMES = [
  { label: 'All Frames & Sets', to: '/shop' },
  { label: 'A3 Frames', to: '/shop/a3-frames' },
  { label: 'A4 Frames', to: '/shop/a4-frames' },
  { label: 'A5 Frames', to: '/shop/a5-frames' },
  { label: 'Multi-Frame Sets', to: '/shop/multi-frame-sets' },
  { label: 'Custom Size Studio', to: '/custom-frames' },
];

const MEGA_SHOP_THEMES = [
  { label: 'Gods & Devotional', to: '/products?category=Gods%20%26%20Devotional' },
  { label: 'Cars & Supercars', to: '/products?category=Cars%20%26%20Supercars' },
  { label: 'Bikes & Superbikes', to: '/products?category=Bikes%20%26%20Superbikes' },
  { label: 'Art & Vintage', to: '/products?category=Vintage%20%26%20Retro' },
  { label: 'Movies & Cinema', to: '/products?category=Movies%20%26%20Cinema' },
];

const Navbar = () => {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const { totalItems, setIsOpen } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#F5F3EF] border-b border-[#E9E5DF] shadow-[0_2px_16px_rgba(0,0,0,0.03)]'
            : 'bg-[#F5F3EF]/88 backdrop-blur-md border-b border-[#E9E5DF]/70'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Mobile Left: Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 text-[#171717] focus:outline-none"
              aria-label="Open Navigation Menu"
            >
              <Menu size={20} strokeWidth={1.6} />
            </button>

            {/* Desktop Left / Mobile Center: WALLORA Wordmark */}
            <Link
              to="/"
              className="lg:static absolute left-1/2 -translate-x-1/2 lg:translate-x-0 flex items-center gap-2.5 group shrink-0"
            >
              <span className="w-5 h-5 border-[1.5px] border-[#171717] flex items-center justify-center text-[10px] font-bold tracking-tighter text-[#171717] group-hover:bg-[#171717] group-hover:text-white transition-colors">
                W
              </span>
              <span className="text-base sm:text-lg font-semibold tracking-[0.26em] text-[#171717] uppercase">
                WALLORA
              </span>
            </Link>

            {/* Desktop Center Navigation */}
            <nav className="hidden lg:flex items-center gap-8 xl:gap-10">
              <Link
                to="/"
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#B69A78] transition-colors whitespace-nowrap"
              >
                Home
              </Link>

              {/* Shop Mega Menu */}
              <div
                className="relative"
                ref={dropdownRef}
                onMouseEnter={() => setMegaOpen(true)}
                onMouseLeave={() => setMegaOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMegaOpen(!megaOpen)}
                  className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#B69A78] transition-colors flex items-center gap-1 py-3 whitespace-nowrap"
                >
                  <span>Shop</span>
                  <ChevronDown
                    size={13}
                    strokeWidth={1.7}
                    className={`transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                <AnimatePresence>
                  {megaOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.16 }}
                      className="fixed left-0 right-0 top-[79px] bg-[#FFFFFF] border-b border-[#E9E5DF] shadow-[0_18px_40px_rgba(23,23,23,0.06)] z-50"
                    >
                      <div className="max-w-[1440px] mx-auto px-10 py-10 grid grid-cols-12 gap-8">
                        <div className="col-span-3 space-y-4">
                          <p className="text-[10px] uppercase tracking-[0.22em] text-[#777777] font-medium">
                            By Frame Size
                          </p>
                          <ul className="space-y-2.5">
                            {MEGA_SHOP_FRAMES.map((item) => (
                              <li key={item.to}>
                                <Link
                                  to={item.to}
                                  onClick={() => setMegaOpen(false)}
                                  className="text-sm text-[#171717] hover:text-[#B69A78] transition-colors inline-flex items-center gap-1.5"
                                >
                                  <span>{item.label}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="col-span-3 space-y-4">
                          <p className="text-[10px] uppercase tracking-[0.22em] text-[#777777] font-medium">
                            By Artwork Theme
                          </p>
                          <ul className="space-y-2.5">
                            {MEGA_SHOP_THEMES.map((item) => (
                              <li key={item.to}>
                                <Link
                                  to={item.to}
                                  onClick={() => setMegaOpen(false)}
                                  className="text-sm text-[#171717] hover:text-[#B69A78] transition-colors"
                                >
                                  {item.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="col-span-6 grid grid-cols-2 gap-5">
                          <Link
                            to="/gallery-walls"
                            onClick={() => setMegaOpen(false)}
                            className="group block"
                          >
                            <div className="aspect-[16/10] bg-[#F5F3EF] overflow-hidden rounded-[2px]">
                              <img
                                src={WALL_GALLERY_PHOTOS.balancedFiveLiving}
                                alt="Wall Collage Collections"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                              />
                            </div>
                            <div className="mt-2.5 flex items-center justify-between">
                              <span className="text-xs font-medium text-[#171717]">
                                Signature Wall Collages
                              </span>
                              <ArrowUpRight size={14} className="text-[#777777] group-hover:text-[#171717]" />
                            </div>
                          </Link>

                          <Link
                            to="/custom-frames"
                            onClick={() => setMegaOpen(false)}
                            className="group block"
                          >
                            <div className="aspect-[16/10] bg-[#F5F3EF] overflow-hidden rounded-[2px]">
                              <img
                                src={WALL_GALLERY_PHOTOS.classicTrioMusic}
                                alt="Custom Photo Frames"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                              />
                            </div>
                            <div className="mt-2.5 flex items-center justify-between">
                              <span className="text-xs font-medium text-[#171717]">
                                Made-to-Measure Framing
                              </span>
                              <ArrowUpRight size={14} className="text-[#777777] group-hover:text-[#171717]" />
                            </div>
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                to="/products"
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#B69A78] transition-colors whitespace-nowrap"
              >
                Frames
              </Link>

              <Link
                to="/gallery-walls"
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#B69A78] transition-colors whitespace-nowrap"
              >
                Wall Collage
              </Link>

              <Link
                to="/custom-frames"
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#B69A78] transition-colors whitespace-nowrap"
              >
                Custom Frames
              </Link>

              <Link
                to="/about"
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#B69A78] transition-colors whitespace-nowrap"
              >
                About
              </Link>
            </nav>

            {/* Right Utility Icons */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search"
                className="hidden lg:inline-flex p-1.5 text-[#171717] hover:text-[#B69A78] transition-colors"
              >
                <Search size={18} strokeWidth={1.6} />
              </button>

              <Link
                to="/account"
                aria-label={user ? `Account (${user.name})` : 'Account'}
                className="hidden lg:inline-flex p-1.5 text-[#171717] hover:text-[#B69A78] transition-colors"
              >
                <User size={18} strokeWidth={1.6} />
              </Link>

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="hidden lg:inline-flex relative p-1.5 text-[#171717] hover:text-[#B69A78] transition-colors"
              >
                <Heart size={18} strokeWidth={1.6} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 bg-[#171717] text-white text-[9px] font-medium rounded-[2px] flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label="Shopping Bag"
                className="relative p-1.5 text-[#171717] hover:text-[#B69A78] transition-colors flex items-center gap-1"
              >
                <ShoppingBag size={18} strokeWidth={1.6} />
                {totalItems > 0 && (
                  <span className="min-w-[16px] h-[16px] px-1 bg-[#171717] text-white text-[9px] font-medium rounded-[2px] flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Editorial Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-[#E9E5DF] bg-[#FFFFFF] overflow-hidden"
            >
              <div className="max-w-[1440px] mx-auto px-6 py-4">
                <form
                  onSubmit={handleSearchSubmit}
                  className="max-w-2xl mx-auto flex items-center border-b border-[#171717] pb-2"
                >
                  <Search size={16} strokeWidth={1.6} className="text-[#777777] mr-3 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search A3 frames, Wall Collages, Gods, or Cars..."
                    autoFocus
                    className="w-full bg-transparent text-sm text-[#171717] placeholder:text-[#777777] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#B69A78] pl-4 shrink-0"
                  >
                    Search
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Full-Screen Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-[#F5F3EF] flex flex-col justify-between overflow-y-auto lg:hidden"
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-5 h-16 border-b border-[#E9E5DF]">
                <span className="text-xs uppercase tracking-[0.22em] text-[#777777]">Menu</span>
                <span className="text-base font-semibold tracking-[0.26em] text-[#171717] uppercase">
                  WALLORA
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close Menu"
                  className="p-1.5 text-[#171717]"
                >
                  <X size={20} strokeWidth={1.6} />
                </button>
              </div>

              {/* Search inside Drawer */}
              <div className="px-6 py-5 border-b border-[#E9E5DF]">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center border-b border-[#171717] pb-2"
                >
                  <Search size={16} strokeWidth={1.6} className="text-[#777777] mr-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search frames or collections..."
                    className="w-full bg-transparent text-sm text-[#171717] placeholder:text-[#777777] focus:outline-none"
                  />
                </form>
              </div>

              {/* Oversized Minimal Navigation Links */}
              <nav className="px-6 py-8 space-y-5">
                {[
                  { label: 'Home', to: '/' },
                  { label: 'Shop All', to: '/shop' },
                  { label: 'Framed Artworks', to: '/products' },
                  { label: 'Wall Collages', to: '/gallery-walls' },
                  { label: 'Custom Frames', to: '/custom-frames' },
                  { label: 'About WALLORA', to: '/about' },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between text-2xl font-medium tracking-tight text-[#171717] hover:text-[#B69A78] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={18} strokeWidth={1.4} className="text-[#777777]" />
                  </Link>
                ))}
              </nav>

              {/* Secondary Utility Row */}
              <div className="px-6 py-4 border-t border-[#E9E5DF] grid grid-cols-2 gap-4">
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#171717]"
                >
                  <User size={15} strokeWidth={1.6} />
                  <span>{user ? user.name : 'Account'}</span>
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#171717]"
                >
                  <Heart size={15} strokeWidth={1.6} />
                  <span>Wishlist ({wishlistCount})</span>
                </Link>
              </div>
            </div>

            <div className="px-6 py-6 border-t border-[#E9E5DF] flex items-center justify-between text-xs text-[#777777]">
              <span>Turn Your Walls Into Art.</span>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="uppercase tracking-[0.18em] text-[#171717]"
              >
                @WALLORA
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
