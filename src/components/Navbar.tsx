import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import { INSTAGRAM_URL } from '@/components/WalloraLogo';

interface DropdownItem {
  label: string;
  to: string;
}

const DROPDOWN_MENUS: Record<'combos' | 'custom' | 'about', DropdownItem[]> = {
  combos: [
    { label: 'Make Your Wall', to: '/make-your-wall' },
    { label: 'Gallery Wall', to: '/gallery-walls' },
    { label: 'Multi-Frame Sets', to: '/shop/multi-frame-sets' },
    { label: 'Mini Collections', to: '/gallery-walls' },
  ],
  custom: [
    { label: 'Custom Size', to: '/custom-frames' },
    { label: 'Upload Your Photo', to: '/custom-frame' },
  ],
  about: [
    { label: 'Our Story', to: '/about' },
    { label: 'Wall Stories & Rewards', to: '/wall-stories' },
    { label: 'Contact', to: '/contact' },
  ],
};

const Navbar = () => {
  const [openDropdown, setOpenDropdown] = useState<'combos' | 'custom' | 'about' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<'combos' | 'custom' | 'about' | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const { totalItems, setIsOpen } = useCart();
  const navRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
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
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-300 ${isScrolled
            ? 'bg-[#FFFFFF] border-b border-[#E9E5DF]'
            : 'bg-[#FFFFFF]/92 backdrop-blur-md border-b border-[#E9E5DF]/70'
          }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-16 lg:h-18">
            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 text-[#171717]"
              aria-label="Open menu"
            >
              <Menu size={20} strokeWidth={1.6} />
            </button>

            {/* Brand Wordmark */}
            <Link
              to="/"
              className="lg:static absolute left-1/2 -translate-x-1/2 lg:translate-x-0 flex items-center gap-2.5 shrink-0"
            >
              <span className="w-5 h-5 border-[1.5px] border-[#171717] flex items-center justify-center text-[10px] font-bold tracking-tighter text-[#171717]">
                W
              </span>
              <span className="text-base sm:text-lg font-semibold tracking-[0.26em] text-[#171717] uppercase">
                WALLORA
              </span>
            </Link>

            <nav ref={navRef} className="hidden lg:flex items-center gap-8 xl:gap-10">
              <Link
                to="/"
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#777777] transition-colors whitespace-nowrap"
              >
                Home
              </Link>

              <Link
                to="/products"
                onClick={() => setOpenDropdown(null)}
                className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#777777] transition-colors whitespace-nowrap py-4"
              >
                Category
              </Link>

              {(
                [
                  { id: 'combos', label: 'Wall Combos', to: '/gallery-walls', hasDropdown: true },
                  { id: 'gifts', label: 'Gifts', to: '/gifts', hasDropdown: false },
                  { id: 'custom', label: 'Custom', to: '/custom-frames', hasDropdown: true },
                  { id: 'about', label: 'About', to: '/about', hasDropdown: true },
                ] as const
              ).map((menu) =>
                !menu.hasDropdown ? (
                  <Link
                    key={menu.id}
                    to={menu.to}
                    onClick={() => setOpenDropdown(null)}
                    className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#777777] transition-colors whitespace-nowrap py-4"
                  >
                    {menu.label}
                  </Link>
                ) : (
                  <div
                    key={menu.id}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(menu.id)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <Link
                      to={menu.to}
                      onClick={() => setOpenDropdown(null)}
                      className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:text-[#777777] transition-colors inline-flex items-center gap-1 py-4 whitespace-nowrap"
                    >
                      <span>{menu.label}</span>
                      <ChevronDown
                        size={12}
                        strokeWidth={1.7}
                        className={`transition-transform duration-200 ${openDropdown === menu.id ? 'rotate-180' : ''
                          }`}
                      />
                    </Link>

                    <AnimatePresence>
                      {openDropdown === menu.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.14 }}
                          className="absolute left-0 top-full w-52 bg-white border border-[#E9E5DF] rounded-[2px] shadow-[0_12px_30px_rgba(23,23,23,0.06)] py-2 z-50"
                        >
                          {DROPDOWN_MENUS[menu.id].map((sub) => (
                            <Link
                              key={sub.label}
                              to={sub.to}
                              onClick={() => setOpenDropdown(null)}
                              className="block px-4 py-2 text-xs text-[#171717] hover:bg-[#F5F3EF] transition-colors"
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              )}
            </nav>

            {/* Right Minimal Icons: Search & Shopping Bag */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search"
                className="p-1.5 text-[#171717] hover:text-[#777777] transition-colors"
              >
                <Search size={18} strokeWidth={1.6} />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label="Shopping Bag"
                className="relative p-1.5 text-[#171717] hover:text-[#777777] transition-colors flex items-center gap-1"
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

        {/* Clean Expandable Search Bar */}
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
                  className="max-w-xl mx-auto flex items-center border-b border-[#171717] pb-2"
                >
                  <Search size={16} strokeWidth={1.6} className="text-[#777777] mr-3 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search A4 framed art, Gods, Cars, Anime..."
                    autoFocus
                    className="w-full bg-transparent text-sm text-[#171717] placeholder:text-[#777777] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="text-xs font-medium uppercase tracking-[0.16em] text-[#171717] pl-4 shrink-0"
                  >
                    Search
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Expandable Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#FFFFFF] flex flex-col justify-between overflow-y-auto lg:hidden"
          >
            <div>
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

              <nav className="px-6 py-6 divide-y divide-[#E9E5DF]">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-4 text-lg font-medium text-[#171717]"
                >
                  <span>Home</span>
                  <ArrowUpRight size={16} className="text-[#777777]" />
                </Link>

                <Link
                  to="/products"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-4 text-lg font-medium text-[#171717]"
                >
                  <span>Category</span>
                  <ArrowUpRight size={16} className="text-[#777777]" />
                </Link>

                {(
                  [
                    { id: 'combos', label: 'Wall Combos', hasDropdown: true },
                    { id: 'gifts', label: 'Gifts', to: '/gifts', hasDropdown: false },
                    { id: 'custom', label: 'Custom', hasDropdown: true },
                    { id: 'about', label: 'About', hasDropdown: true },
                  ] as const
                ).map((group) => {
                  if (!group.hasDropdown) {
                    return (
                      <Link
                        key={group.id}
                        to={group.to}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center justify-between py-4 text-lg font-medium text-[#171717]"
                      >
                        <span>{group.label}</span>
                        <ArrowUpRight size={16} className="text-[#777777]" />
                      </Link>
                    );
                  }
                  const open = mobileExpanded === group.id;
                  return (
                    <div key={group.id} className="py-2">
                      <button
                        type="button"
                        onClick={() => setMobileExpanded(open ? null : group.id)}
                        className="w-full flex items-center justify-between py-2.5 text-lg font-medium text-[#171717]"
                      >
                        <span>{group.label}</span>
                        <ChevronDown
                          size={18}
                          className={`text-[#777777] transition-transform ${open ? 'rotate-180' : ''
                            }`}
                        />
                      </button>
                      {open && (
                        <div className="pl-3 pb-3 space-y-2.5">
                          {DROPDOWN_MENUS[group.id].map((sub) => (
                            <Link
                              key={sub.label}
                              to={sub.to}
                              onClick={() => setMobileOpen(false)}
                              className="block text-sm text-[#555555] hover:text-[#171717]"
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>

            <div className="px-6 py-5 border-t border-[#E9E5DF] flex items-center justify-between text-xs text-[#777777]">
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
