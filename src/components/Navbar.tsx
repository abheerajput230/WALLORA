import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import { INSTAGRAM_URL } from '@/components/WalloraLogo';

interface MenuLinkItem {
  label: string;
  to: string;
}

interface MenuGroup {
  id: string;
  title: string;
  items: MenuLinkItem[];
}

const MENU_PRIMARY_LINKS: MenuLinkItem[] = [
  { label: 'Home', to: '/' },
  { label: 'All Categories & Frames', to: '/products' },
  { label: 'Shop Collections', to: '/shop' },
];

const MENU_GROUPS: MenuGroup[] = [
  {
    id: 'combos',
    title: 'Wall Combos',
    items: [
      { label: 'Make Your Wall', to: '/make-your-wall' },
      { label: 'Gallery Walls', to: '/gallery-walls' },
      { label: 'Multi-Frame Sets', to: '/shop/multi-frame-sets' },
    ],
  },
  {
    id: 'gifts',
    title: 'Gifts',
    items: [{ label: 'Gift Studio', to: '/gifts' }],
  },
  {
    id: 'custom',
    title: 'Custom',
    items: [
      { label: 'Custom Size', to: '/custom-frames' },
      { label: 'Upload Your Photo', to: '/custom-frame' },
    ],
  },
  {
    id: 'about',
    title: 'About',
    items: [
      { label: 'Our Story', to: '/about' },
      { label: 'Wall Stories & Rewards', to: '/wall-stories' },
      { label: 'Contact', to: '/contact' },
    ],
  },
];

const Navbar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { totalItems, setIsOpen } = useCart();

  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>('combos');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const closeMenuBtnRef = useRef<HTMLButtonElement | null>(null);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const wasMenuOpenRef = useRef(false);

  const isHomepage = pathname === '/';
  const isTransparent = isHomepage && !isScrolled && !searchOpen && !menuOpen;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menu & search bar on route change
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Body scroll lock, Escape close, and focus restoration
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';

    if (menuOpen) {
      wasMenuOpenRef.current = true;
      window.setTimeout(() => closeMenuBtnRef.current?.focus(), 20);
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setMenuOpen(false);
        }
      };
      document.addEventListener('keydown', onKeyDown);
      return () => {
        document.body.style.overflow = '';
        document.removeEventListener('keydown', onKeyDown);
      };
    }

    if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      menuTriggerRef.current?.focus();
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/products?search=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setMenuOpen(false);
    setSearchQuery('');
  };

  return (
    <>
      <header
        className={`${
          isHomepage ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
        } z-40 w-full transition-colors duration-300 ${
          isTransparent
            ? 'bg-transparent text-white border-b border-white/15'
            : 'bg-[#F5F3EF] text-[#171717] border-b border-[#E9E5DF]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-16">
            {/* Left: Slim Brand Logo */}
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A78] rounded-[2px]"
            >
              <span
                className={`w-5 h-5 border-[1.5px] flex items-center justify-center text-[10px] font-bold tracking-tighter transition-colors ${
                  isTransparent
                    ? 'border-white text-white'
                    : 'border-[#171717] text-[#171717]'
                }`}
              >
                W
              </span>
              <span className="text-base sm:text-lg font-semibold tracking-[0.26em] uppercase">
                WALLORA
              </span>
            </Link>

            {/* Right: Search, Cart Badge & Menu Icon */}
            <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label="Search frames and art"
                aria-expanded={searchOpen}
                className="p-2 hover:opacity-70 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A78] rounded-[2px]"
              >
                <Search size={18} strokeWidth={1.7} />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label={`Shopping bag${totalItems > 0 ? `, ${totalItems} items` : ''}`}
                className="relative p-2 hover:opacity-70 transition-opacity inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A78] rounded-[2px]"
              >
                <ShoppingBag size={18} strokeWidth={1.7} />
                {totalItems > 0 && (
                  <span
                    className={`min-w-[17px] h-[17px] px-1 text-[9px] font-semibold rounded-[2px] flex items-center justify-center ${
                      isTransparent
                        ? 'bg-white text-[#171717]'
                        : 'bg-[#171717] text-white'
                    }`}
                  >
                    {totalItems}
                  </span>
                )}
              </button>

              <button
                ref={menuTriggerRef}
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={menuOpen}
                aria-controls="wallora-fullscreen-menu"
                className="p-2 hover:opacity-70 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A78] rounded-[2px]"
              >
                <Menu size={20} strokeWidth={1.7} />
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
              className="border-t border-[#E9E5DF] bg-[#F5F3EF] text-[#171717] overflow-hidden"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4">
                <form
                  onSubmit={handleSearchSubmit}
                  className="max-w-xl mx-auto flex items-center border-b border-[#171717] pb-2"
                >
                  <Search size={16} strokeWidth={1.6} className="text-[#777777] mr-3 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search framed art, Gods, Sports, Minimalist..."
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

      {/* Full-Screen Accessible Navigation Menu (Desktop + Mobile) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="wallora-fullscreen-menu"
            role="dialog"
            aria-modal="true"
            aria-label="WALLORA Navigation Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#F5F3EF] text-[#171717] flex flex-col justify-between overflow-y-auto"
          >
            {/* Top Bar */}
            <div>
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between border-b border-[#E9E5DF]">
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#777777]">
                  Menu
                </span>
                <span className="text-base sm:text-lg font-semibold tracking-[0.26em] text-[#171717] uppercase">
                  WALLORA
                </span>
                <button
                  ref={closeMenuBtnRef}
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-2 text-[#171717] hover:text-[#777777] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] rounded-[2px]"
                >
                  <X size={20} strokeWidth={1.7} />
                </button>
              </div>

              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                {/* Primary Direct Destinations */}
                <nav
                  aria-label="Primary pages"
                  className="lg:col-span-5 divide-y divide-[#E9E5DF]"
                >
                  {MENU_PRIMARY_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className="group flex items-center justify-between py-4 text-xl sm:text-2xl font-display font-medium text-[#171717] hover:text-[#777777] transition-colors"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight
                        size={18}
                        className="text-[#777777] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                      />
                    </Link>
                  ))}
                </nav>

                {/* Grouped Dropdown Sections (Desktop columns + Mobile accordion) */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                  {MENU_GROUPS.map((group) => {
                    const isExpanded = expandedGroup === group.id;
                    return (
                      <div
                        key={group.id}
                        className="border-t border-[#E9E5DF] sm:border-t-0 pt-3 sm:pt-0"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedGroup(isExpanded ? null : group.id)
                          }
                          aria-expanded={isExpanded}
                          className="sm:hidden w-full flex items-center justify-between py-2 text-left text-base font-medium text-[#171717]"
                        >
                          <span>{group.title}</span>
                          <ChevronDown
                            size={16}
                            className={`text-[#777777] transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <p className="hidden sm:block text-[11px] font-medium uppercase tracking-[0.22em] text-[#777777] mb-3">
                          {group.title}
                        </p>

                        <div
                          className={`${
                            isExpanded ? 'block' : 'hidden'
                          } sm:block space-y-2.5 pt-2 sm:pt-0`}
                        >
                          {group.items.map((link) => (
                            <Link
                              key={`${group.id}-${link.to}`}
                              to={link.to}
                              onClick={() => setMenuOpen(false)}
                              className="flex items-center justify-between py-1 text-base sm:text-lg font-medium text-[#171717] hover:text-[#777777] transition-colors"
                            >
                              <span>{link.label}</span>
                              <ArrowUpRight size={15} className="text-[#777777]" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer Note */}
            <div className="border-t border-[#E9E5DF]">
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex items-center justify-between text-xs text-[#777777]">
                <span>Turn Your Walls Into Art.</span>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="uppercase tracking-[0.18em] text-[#171717] hover:text-[#777777]"
                >
                  @WALLORA
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
