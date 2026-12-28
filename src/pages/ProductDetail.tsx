import { useState, useMemo } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  Truck,
  Package,
  Sparkles,
  ArrowRight,
  Check,
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  products,
  SIZES_LIST,
  SIZE_PRICING,
  FRAME_OPTIONS,
  PosterSize,
  calculatePrice,
  calculateOriginalPrice,
  PASSE_PARTOUT_MAT_EXTRA,
  generateProductWhatsAppUrl,
  FREE_SHIPPING_THRESHOLD,
  Product,
} from '@/data/products';
import { getRawProducts } from '@/data/rawPosters';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import RealisticFrame from '@/components/RealisticFrame';
import {
  useSignatureRates,
  getOnlineFramePriceForSpec,
  type BorderWidthId,
  type SheetTypeId,
} from '@/data/offlineRates';

const SIZE_PREVIEW_SCALE: Record<
  PosterSize,
  { widthPct: number; aspectClass: string; rulerLabel: string }
> = {
  '6 × 8': { widthPct: 44, aspectClass: 'aspect-[6/8]', rulerLabel: '6 × 8 in Frame • Poster: 5 × 7 in' },
  '7 × 9': { widthPct: 49, aspectClass: 'aspect-[7/9]', rulerLabel: '7 × 9 in Frame • Poster: 6 × 8 in' },
  '9 × 11': { widthPct: 55, aspectClass: 'aspect-[9/11]', rulerLabel: '9 × 11 in Frame • Poster: 8 × 10 in' },
  '9 × 13': { widthPct: 62, aspectClass: 'aspect-[9/13]', rulerLabel: '9 × 13 in Frame • Poster: A4 (8 × 12 in)' },
  'A4': { widthPct: 62, aspectClass: 'aspect-[9/13]', rulerLabel: '9 × 13 in Frame • Poster: A4 (8 × 12 in)' },
  'A3': { widthPct: 84, aspectClass: 'aspect-[13/19]', rulerLabel: '13 × 19 in Frame • Poster: A3 (12 × 18 in)' },
  '12 × 18': { widthPct: 84, aspectClass: 'aspect-[13/19]', rulerLabel: '13 × 19 in Frame • Poster: A3 (12 × 18 in)' },
  '13 × 19': { widthPct: 84, aspectClass: 'aspect-[13/19]', rulerLabel: '13 × 19 in Frame • Poster: A3 (12 × 18 in)' },
  '18 × 24': { widthPct: 84, aspectClass: 'aspect-[13/19]', rulerLabel: '13 × 19 in Frame • Poster: A3 (12 × 18 in)' },
};

const ProductDetail = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Load only real assets catalog
  const allCatalogProducts = useMemo(() => {
    return getRawProducts();
  }, []);

  // Find product by id
  const product = useMemo(() => {
    return allCatalogProducts.find(p => p.id === id);
  }, [allCatalogProducts, id]);

  const { addItem } = useCart();
  const { sizeRates, extraRates } = useSignatureRates();

  const initialSizeParam = searchParams.get('size') as PosterSize | null;
  const initialBorderParam = searchParams.get('border') as BorderWidthId | null;
  const initialSheetParam = searchParams.get('sheet') as SheetTypeId | null;
  const validInitialSize: PosterSize =
    initialSizeParam && SIZES_LIST.includes(initialSizeParam) ? initialSizeParam : '9 × 13';

  const [selectedSize, setSelectedSize] = useState<PosterSize>(validInitialSize);
  const [isFramed, setIsFramed] = useState<boolean>(
    searchParams.get('mat') === '1' || Boolean(initialSizeParam) || Boolean(initialSheetParam)
  );
  const [borderWidth, setBorderWidth] = useState<BorderWidthId>(
    initialBorderParam === '0.75' ? '0.75' : '0.5'
  );
  const [sheetType, setSheetType] = useState<SheetTypeId>(
    initialSheetParam === 'acrylic' ? 'acrylic' : 'glass'
  );
  const [withPosterInFrame, setWithPosterInFrame] = useState<boolean>(true);
  const [withMat, setWithMat] = useState<boolean>(searchParams.get('mat') === '1');
  const [selectedFrameColor, setSelectedFrameColor] = useState<string>('Matte Black');
  const [quantity, setQuantity] = useState<number>(1);
  const [liked, setLiked] = useState<boolean>(false);
  const [addedToast, setAddedToast] = useState<boolean>(false);

  const activeSizeScale = SIZE_PREVIEW_SCALE[selectedSize] || SIZE_PREVIEW_SCALE['9 × 13'];

  if (!product) {
    return (
      <div className="pt-32 pb-24 min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="font-display text-3xl font-bold text-neutral-900 mb-3">
          Poster Not Found
        </h2>
        <p className="text-sm text-neutral-500 mb-6">
          The poster you are looking for does not exist or has been retired.
        </p>
        <Link
          to="/products"
          className="px-6 py-3 bg-neutral-900 text-white rounded-xl text-sm font-semibold hover:bg-neutral-800 transition-colors"
        >
          Explore All Posters
        </Link>
      </div>
    );
  }

  // Dynamic price calculation synced with Admin Online/Acrylic/Border rates
  const dynamicFramedBase = getOnlineFramePriceForSpec(
    selectedSize,
    borderWidth,
    sheetType,
    sizeRates,
    extraRates,
    withPosterInFrame
  );
  const framedRate =
    dynamicFramedBase !== null
      ? dynamicFramedBase + (withMat ? PASSE_PARTOUT_MAT_EXTRA : 0)
      : calculatePrice(selectedSize, true, withMat);
  const unitPrice = isFramed ? framedRate : calculatePrice(selectedSize, false, false);
  const originalUnitPrice = calculateOriginalPrice(selectedSize, isFramed, withMat);
  const totalPrice = unitPrice * quantity;
  const discountPercent = Math.round(((originalUnitPrice - unitPrice) / originalUnitPrice) * 100);

  // Related posters matching current poster category
  const related = allCatalogProducts
    .filter(p => p.id !== product.id && (p.category === product.category || p.subcategory === product.subcategory))
    .slice(0, 4);

  const specDesc = isFramed
    ? `${borderWidth}" Border • ${sheetType === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'} • ${
        withPosterInFrame ? 'With 300 GSM Poster' : 'Frame Only (Without Poster)'
      }${withMat ? ' + Mat' : ''}`
    : undefined;

  const handleAddToCart = () => {
    addItem(
      product,
      selectedSize === 'A4' ? '9 × 13"' : selectedSize,
      isFramed,
      selectedFrameColor,
      quantity,
      unitPrice,
      specDesc
    );
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const handleBuyNow = () => {
    addItem(
      product,
      selectedSize === 'A4' ? '9 × 13"' : selectedSize,
      isFramed,
      selectedFrameColor,
      quantity,
      unitPrice,
      specDesc
    );
    navigate('/checkout');
  };

  const handleWhatsAppOrder = () => {
    const url = generateProductWhatsAppUrl(
      product,
      selectedSize,
      isFramed,
      selectedFrameColor,
      quantity,
      withMat
    );
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Find frame color styling
  const frameColorObj = FRAME_OPTIONS.find(f => f.label === selectedFrameColor);

  return (
    <div className="pt-6 pb-20 bg-[#FAFAFA]">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-medium text-neutral-500 mb-8 py-2 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-neutral-900 transition-colors">Home</Link>
          <ChevronRight size={13} className="text-neutral-400" />
          <Link to="/products" className="hover:text-neutral-900 transition-colors">Posters</Link>
          <ChevronRight size={13} className="text-neutral-400" />
          <Link
            to={`/products?category=${encodeURIComponent(product.category)}`}
            className="hover:text-neutral-900 transition-colors text-neutral-900 font-semibold"
          >
            {product.category}
          </Link>
          <ChevronRight size={13} className="text-neutral-400" />
          <span className="text-neutral-900 font-semibold truncate max-w-[200px]">
            {product.title}
          </span>
        </nav>

        {/* Main Product Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Interactive Poster Visualizer */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E5E5E5] shadow-sm relative"
            >
              {/* Live Size-Proportional Frame & Photo Simulation Stage */}
              <div className="relative h-[400px] sm:h-[470px] w-full max-w-[380px] mx-auto bg-[#F5F5F5] rounded-2xl border border-[#E5E5E5] p-5 flex flex-col items-center justify-center overflow-hidden">
                <span className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-white/95 border border-[#E5E5E5] text-[10px] font-bold text-[#0A0A0A] rounded-full shadow-xs">
                  {activeSizeScale.rulerLabel}
                </span>

                <div
                  className="transition-all duration-300 ease-out flex items-center justify-center"
                  style={{ width: `${activeSizeScale.widthPct}%` }}
                >
                  {isFramed ? (
                    <RealisticFrame
                      imageSrc={product.image}
                      alt={product.title}
                      frameColor={
                        selectedFrameColor === 'Natural Oak Wood'
                          ? 'wood'
                          : selectedFrameColor === 'Studio White'
                          ? 'white'
                          : selectedFrameColor === 'Champagne Gold'
                          ? 'gold'
                          : 'black'
                      }
                      aspectRatio={activeSizeScale.aspectClass}
                      sizeLabel={selectedSize}
                      withMat={withMat}
                      className="w-full flex items-center justify-center"
                    />
                  ) : (
                    // Unframed Rolled Paper View Scaled Proportionally
                    <div
                      className={`w-full ${activeSizeScale.aspectClass} rounded-lg overflow-hidden shadow-xl border border-neutral-200/80 bg-neutral-100 relative group transition-all duration-300`}
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-2.5 left-2.5 bg-neutral-900/80 backdrop-blur-md text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                        {selectedSize} Print
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Framing Mode Toggle Buttons */}
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsFramed(false)}
                  className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all ${
                    !isFramed
                      ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                      : 'bg-neutral-100 text-neutral-600 border-neutral-200 hover:bg-neutral-200'
                  }`}
                >
                  Unframed View
                </button>
                <button
                  type="button"
                  onClick={() => setIsFramed(true)}
                  className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all ${
                    isFramed
                      ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                      : 'bg-neutral-100 text-neutral-600 border-neutral-200 hover:bg-neutral-200'
                  }`}
                >
                  Framed Live Simulation
                </button>
              </div>

              {/* Wishlist Heart */}
              <button
                onClick={() => setLiked(!liked)}
                className="absolute top-8 right-8 p-3 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200 shadow-md text-neutral-700 hover:scale-110 active:scale-95 transition-all"
                aria-label="Wishlist"
              >
                <Heart size={18} className={liked ? 'fill-rose-500 text-rose-500' : ''} />
              </button>
            </motion.div>
          </div>

          {/* Right Column: Title, Options & Dynamic Pricing */}
          <div className="lg:col-span-6 space-y-7">
            {/* Title & Rating */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-neutral-900 bg-neutral-100/70 px-2.5 py-1 rounded-md">
                  {product.category}
                </span>
                <span className="text-xs text-neutral-500">• {product.subcategory}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight leading-tight mb-3">
                {product.title}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-3 text-sm">
                <div className="flex items-center gap-1 text-neutral-900">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={15}
                      className={i < Math.floor(product.rating) ? 'fill-neutral-900 text-neutral-300' : 'text-neutral-300'}
                    />
                  ))}
                </div>
                <span className="font-bold text-neutral-900">{product.rating}</span>
                <span className="text-xs text-neutral-500">({product.reviews} customer reviews)</span>
              </div>
            </div>

            {/* Dynamic Calculated Price Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E5E5] shadow-sm">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                  ₹{unitPrice}
                </span>
                <span className="text-base text-neutral-400 line-through">
                  ₹{originalUnitPrice}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {discountPercent}% OFF
                </span>
              </div>

              <div className="mt-2 text-xs text-neutral-500 flex items-center justify-between">
                <span>
                  Configured: <strong className="text-neutral-800">{selectedSize}</strong> •{' '}
                  <strong className="text-neutral-800">
                    {isFramed ? `With Frame (${selectedFrameColor})` : 'Without Frame (Rolled)'}
                  </strong>
                </span>
                {quantity > 1 && (
                  <span className="font-bold text-neutral-900">
                    Total: ₹{totalPrice}
                  </span>
                )}
              </div>
            </div>

            {/* 1. Size Selection */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                  1. Frame Size (A4 Exclusive)
                </label>
                <span className="text-xs text-neutral-500">
                  {SIZE_PRICING[selectedSize].dimensions}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {SIZES_LIST.map(size => {
                  const szFramedPrice =
                    getOnlineFramePriceForSpec(
                      size,
                      borderWidth,
                      sheetType,
                      sizeRates,
                      extraRates,
                      withPosterInFrame
                    ) ?? calculatePrice(size, true, withMat);
                  const sizePrice = isFramed
                    ? szFramedPrice + (withMat ? PASSE_PARTOUT_MAT_EXTRA : 0)
                    : calculatePrice(size, false, false);
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                        isSelected
                          ? 'border-neutral-900 bg-neutral-900 text-white shadow-md'
                          : 'border-[#E5E5E5] bg-white text-neutral-800 hover:border-neutral-400'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-sm">{size}&quot; Frame</div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            isSelected ? 'text-neutral-300' : 'text-neutral-500'
                          }`}
                        >
                          Poster: A4 (8 × 12 in, 300 GSM) • Short / other sizes unavailable
                        </div>
                      </div>
                      <div
                        className={`text-sm font-semibold ${
                          isSelected ? 'text-white' : 'text-neutral-900'
                        }`}
                      >
                        ₹{sizePrice}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Framing Option Selection */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-800 block mb-2.5">
                2. Framing Option
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Without Frame Card */}
                <button
                  type="button"
                  onClick={() => setIsFramed(false)}
                  className={`p-4 rounded-xl border text-left transition-all relative ${
                    !isFramed
                      ? 'border-neutral-900 bg-white ring-2 ring-neutral-900/10 shadow-sm'
                      : 'border-[#E5E5E5] bg-white/70 hover:border-neutral-300 text-neutral-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-neutral-900">
                      Without Frame
                    </span>
                    <span className="text-sm font-bold text-neutral-900">
                      ₹{SIZE_PRICING[selectedSize].unframedPrice}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 leading-snug">
                    Rolled print on 300 GSM Archival Matte Paper in protective tube.
                  </p>
                  {!isFramed && (
                    <div className="absolute top-2 right-2 text-neutral-900">
                      <Check size={16} />
                    </div>
                  )}
                </button>

                {/* With Frame Card */}
                <button
                  type="button"
                  onClick={() => setIsFramed(true)}
                  className={`p-4 rounded-xl border text-left transition-all relative ${
                    isFramed
                      ? 'border-neutral-900 bg-white ring-2 ring-neutral-900/10 shadow-sm'
                      : 'border-[#E5E5E5] bg-white/70 hover:border-neutral-300 text-neutral-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-neutral-900">
                      With Premium Frame
                    </span>
                    <span className="text-sm font-bold text-neutral-900">
                      ₹{framedRate}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 leading-snug">
                    1" engineered pine moulding, clear acrylic glass & wall hooks.
                  </p>
                  {isFramed && (
                    <div className="absolute top-2 right-2 text-neutral-900">
                      <Check size={16} />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* 3. Frame Color (Only when framed) */}
            {isFramed && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2.5 pt-1"
              >
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                    3. Select Frame Finish
                  </label>
                  <span className="text-xs font-semibold text-neutral-700">
                    {selectedFrameColor}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {FRAME_OPTIONS.map(frame => {
                    const isSelected = selectedFrameColor === frame.label;
                    return (
                      <button
                        key={frame.label}
                        type="button"
                        onClick={() => setSelectedFrameColor(frame.label)}
                        className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                          isSelected
                            ? 'border-neutral-900 bg-white shadow-sm ring-1 ring-neutral-900'
                            : 'border-[#E5E5E5] bg-white hover:border-neutral-300'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-neutral-300 flex-shrink-0"
                          style={{ backgroundColor: frame.colorCode }}
                        />
                        <span className="text-xs font-semibold text-neutral-800 truncate">
                          {frame.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700 block mb-1.5">
                      Border Moulding Width
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['0.5', '0.75'] as BorderWidthId[]).map((bw) => (
                        <button
                          key={bw}
                          type="button"
                          onClick={() => setBorderWidth(bw)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                            borderWidth === bw
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-[#E5E5E5] bg-white text-neutral-800 hover:border-neutral-300'
                          }`}
                        >
                          {bw} inch Border
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-700 block mb-1.5">
                      Front Sheet Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['acrylic', 'glass'] as SheetTypeId[]).map((sh) => (
                        <button
                          key={sh}
                          type="button"
                          onClick={() => setSheetType(sh)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                            sheetType === sh
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-[#E5E5E5] bg-white text-neutral-800 hover:border-neutral-300'
                          }`}
                        >
                          {sh === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* With Poster vs Frame Only Toggle */}
                <div className="pt-1">
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { val: true, label: 'With 300 GSM Poster' },
                      { val: false, label: 'Without Poster (Frame Only)' },
                    ].map((opt) => (
                      <button
                        key={String(opt.val)}
                        type="button"
                        onClick={() => setWithPosterInFrame(opt.val)}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                          withPosterInFrame === opt.val
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-[#E5E5E5] bg-white text-neutral-800 hover:border-neutral-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Passe-Partout White Mat Border temporarily hidden
                <button
                  type="button"
                  onClick={() => setWithMat(!withMat)}
                  className={`w-full mt-2 px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                    withMat
                      ? 'border-neutral-900 bg-neutral-100 text-neutral-950'
                      : 'border-[#E5E5E5] bg-white text-neutral-700 hover:border-neutral-300'
                  }`}
                >
                  <span>Passe-Partout White Mat Border</span>
                  <span className="font-bold">
                    {withMat ? `ON (+₹${PASSE_PARTOUT_MAT_EXTRA})` : `OFF (+₹${PASSE_PARTOUT_MAT_EXTRA})`}
                  </span>
                </button>
                */}
              </motion.div>
            )}

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                Quantity
              </label>
              <div className="flex items-center border border-neutral-300 bg-white rounded-xl shadow-sm">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 text-neutral-600 hover:text-neutral-900 transition-colors"
                  aria-label="Decrease"
                >
                  <Minus size={14} />
                </button>
                <span className="px-4 text-sm font-bold text-neutral-900">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 text-neutral-600 hover:text-neutral-900 transition-colors"
                  aria-label="Increase"
                >
                  <Plus size={14} />
                </button>
              </div>
              <span className="text-xs text-neutral-500 font-medium">
                Subtotal: <strong className="text-neutral-900 font-bold">₹{totalPrice}</strong>
              </span>
            </div>

            {/* Action Buttons: WhatsApp & Cart */}
            <div className="space-y-3 pt-2">
              {/* Primary Action 1: Direct WhatsApp Enquiry / Order */}
              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-700/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                <MessageCircle size={20} />
                <span>Order via WhatsApp (Instant Confirmation)</span>
              </button>

              {/* Action 2: Add to Cart & Buy Now */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="py-3.5 px-6 bg-neutral-900 hover:bg-neutral-800 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99]"
                >
                  <ShoppingBag size={17} />
                  <span>{addedToast ? 'Added to Cart ✓' : 'Add to Cart'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="py-3.5 px-6 bg-white hover:bg-neutral-50 text-neutral-900 font-semibold rounded-xl text-sm border border-neutral-300 shadow-sm flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Buy Now Online</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Delivery & Shipping Info Card */}
            <div className="p-4 rounded-2xl bg-white border border-[#E5E5E5] space-y-3 text-xs text-neutral-700">
              <div className="flex items-center gap-2.5 font-semibold text-neutral-900">
                <Truck size={17} className="text-neutral-700" />
                <span>
                  {totalPrice >= FREE_SHIPPING_THRESHOLD
                    ? '🎉 Free Express Shipping unlocked on this order!'
                    : `Free shipping on orders above ₹${FREE_SHIPPING_THRESHOLD} (Flat ₹50 below)`}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Package size={17} className="text-neutral-700" />
                <span>
                  Dispatched within 24–48 hours in rigid shock-proof packing.
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={17} className="text-neutral-700" />
                <span>
                  Zero-Damage Guarantee: Instant free replacement if damaged in transit.
                </span>
              </div>
            </div>

            {/* Description & Specifications Tabs */}
            <div className="pt-4 border-t border-[#E5E5E5] space-y-4">
              <div>
                <h3 className="font-display text-base font-bold text-neutral-900 mb-2">
                  About this Artwork
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]">
                  <span className="font-bold text-neutral-800 block mb-1">Paper Quality</span>
                  <span className="text-neutral-600">{product.paperQuality}</span>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#E5E5E5]">
                  <span className="font-bold text-neutral-800 block mb-1">Framing Spec</span>
                  <span className="text-neutral-600">
                    1" engineered pine moulding with 1.5mm acrylic glass.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Posters */}
        {related.length > 0 && (
          <div className="mt-24 pt-12 border-t border-[#E5E5E5]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                  More in this Category
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-neutral-900 mt-1">
                  You May Also Like
                </h2>
              </div>
              <Link
                to={`/products?category=${encodeURIComponent(product.category)}`}
                className="text-xs font-semibold text-neutral-800 hover:text-neutral-900 flex items-center gap-1"
              >
                View Category <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {related.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
