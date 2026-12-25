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
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import WalloraLogo from '@/components/WalloraLogo';

const SHOP_DROPDOWN_LINKS = [
  { label: 'All Photo Frames', to: '/shop' },
  { label: 'A3 Photo Frames', to: '/shop/a3-frames' },
  { label: 'A4 Photo Frames', to: '/shop/a4-frames' },
  { label: 'A5 Photo Frames', to: '/shop/a5-frames' },
  { label: 'Multi-Frame Sets', to: '/shop/multi-frame-sets' },
  { label: 'Individual Wall Frames', to: '/shop/individual-frames' },
];

const THEME_DROPDOWN_LINKS = [
  { label: 'Gods & Devotional', to: '/products?category=Gods%20%26%20Devotional' },
  { label: 'Cars & Supercars', to: '/products?category=Cars%20%26%20Garage' },
  { label: 'Bikes & Superbikes', to: '/products?category=Bikes' },
  { label: 'Art & Vintage', to: '/products?category=Vintage%20%26%20Retro' },
  { label: 'Movies & Cinema', to: '/products?category=Movies%20%26%20Cinema' },
];

const Navbar = () => {
  const [shopOpen, setShopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { totalItems, setIsOpen } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShopOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <>
      {/* Announcement Strip */}
      <div className="bg-[#2A1810] text-[#EFE6D8] text-[11px] py-2 px-4 tracking-[0.14em] uppercase text-center border-b border-[#3F261A]">
        WALLORA ATELIER • Complimentary Express Delivery Above ₹699 • Handcrafted Solid Wood Frames
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E5DCCD]">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-18 lg:h-20 gap-4">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-[#2A1810] focus:outline-none"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {/* Brand Logo */}
            <Link to="/" className="shrink-0 group">
              <WalloraLogo variant="navbar" />
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-7 xl:gap-8">
              <Link
                to="/"
                className="text-[13px] font-medium tracking-wide text-[#3D2518] hover:text-[#A87B34] transition-colors whitespace-nowrap"
              >
                Home
              </Link>

              {/* Shop Frames Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setShopOpen(!shopOpen)}
                  onMouseEnter={() => setShopOpen(true)}
                  className="text-[13px] font-medium tracking-wide text-[#3D2518] hover:text-[#A87B34] transition-colors flex items-center gap-1 py-2 whitespace-nowrap"
                >
                  <span>Shop Frames</span>
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${shopOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                <AnimatePresence>
                  {shopOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.15 }}
                      onMouseLeave={() => setShopOpen(false)}
                      className="absolute left-0 top-full mt-1 w-64 bg-white border border-[#E5DCCD] shadow-xl py-2 z-50"
                    >
                      {SHOP_DROPDOWN_LINKS.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setShopOpen(false)}
                          className="block px-5 py-2.5 text-xs font-medium text-[#2A1810] hover:bg-[#F3EDE3] hover:text-[#A87B34] transition-colors"
                        >
                          {item.label}
                        </Link>
                      ))}
                      <div className="my-1.5 border-t border-[#EFE7DA] px-5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A87B34]">
                        By Artwork Theme
                      </div>
                      {THEME_DROPDOWN_LINKS.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setShopOpen(false)}
                          className="block px-5 py-2 text-xs font-medium text-[#2A1810] hover:bg-[#F3EDE3] hover:text-[#A87B34] transition-colors"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                to="/custom-frames"
                className="text-[13px] font-medium tracking-wide text-[#3D2518] hover:text-[#A87B34] transition-colors whitespace-nowrap"
              >
                Custom Frames
              </Link>

              <Link
                to="/gallery-walls"
                className="text-[13px] font-medium tracking-wide text-[#3D2518] hover:text-[#A87B34] transition-colors whitespace-nowrap"
              >
                Gallery Wall
              </Link>

              <Link
                to="/about"
                className="text-[13px] font-medium tracking-wide text-[#3D2518] hover:text-[#A87B34] transition-colors whitespace-nowrap"
              >
                About Us
              </Link>

              <Link
                to="/contact"
                className="text-[13px] font-medium tracking-wide text-[#3D2518] hover:text-[#A87B34] transition-colors whitespace-nowrap"
              >
                Contact
              </Link>
            </nav>

            {/* Right Utility Icons: Search, Wishlist, Account, Cart */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search Frames"
                className="p-2.5 text-[#2A1810] hover:text-[#A87B34] transition-colors"
              >
                <Search size={19} />
              </button>

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative p-2.5 text-[#2A1810] hover:text-[#A87B34] transition-colors"
              >
                <Heart size={19} />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 bg-[#C69749] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to="/account"
                aria-label={user ? `Account (${user.name})` : 'Sign In'}
                className="p-2.5 text-[#2A1810] hover:text-[#A87B34] transition-colors"
              >
                <User size={19} />
              </Link>

              <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label="Shopping Cart"
                className="relative p-2.5 text-[#2A1810] hover:text-[#A87B34] transition-colors"
              >
                <ShoppingBag size={19} />
                {totalItems > 0 && (
                  <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 bg-[#2A1810] text-[#DFB871] text-[10px] font-bold rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Search Drawer */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-[#E5DCCD] bg-white overflow-hidden"
            >
              <div className="container mx-auto px-4 py-4">
                <form onSubmit={handleSearchSubmit} className="relative max-w-xl mx-auto flex items-center">
                  <Search size={17} className="absolute left-3.5 text-[#8C7B6B]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search A3 frames, Dark Chocolate walnut, Gallery Wall sets..."
                    autoFocus
                    className="w-full pl-10 pr-24 py-2.5 bg-[#FAF7F2] border border-[#D8CBB8] text-sm text-[#2A1810] placeholder:text-[#8C7B6B] focus:outline-none focus:border-[#2A1810]"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 px-4 py-1.5 bg-[#2A1810] text-[#FAF7F2] text-xs font-semibold tracking-wider uppercase"
                  >
                    Search
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t border-[#E5DCCD] bg-[#FAF7F2] overflow-hidden"
            >
              <div className="px-6 py-5 space-y-3">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-sm font-semibold text-[#2A1810]"
                >
                  Home
                </Link>
                <Link
                  to="/shop"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-sm font-semibold text-[#2A1810]"
                >
                  Shop Frames
                </Link>
                <div className="pl-3 space-y-1.5 border-l border-[#D8CBB8]">
                  {SHOP_DROPDOWN_LINKS.slice(1).map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="block py-1 text-xs font-medium text-[#5C4938]"
                    >
                      {item.label}
                    </Link>
                  ))}
                  {THEME_DROPDOWN_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="block py-1 text-xs font-medium text-[#A87B34]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                <Link
                  to="/custom-frames"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-sm font-semibold text-[#2A1810]"
                >
                  Custom Frames
                </Link>
                <Link
                  to="/gallery-walls"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-sm font-semibold text-[#2A1810]"
                >
                  Gallery Wall Collections
                </Link>
                <Link
                  to="/about"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-sm font-semibold text-[#2A1810]"
                >
                  About Us
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-sm font-semibold text-[#2A1810]"
                >
                  Contact
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};

export default Navbar;
