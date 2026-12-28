import { useState, useEffect } from 'react';
import { Heart, ShoppingCart, MessageCircle, ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Product,
  PosterSize,
  generateProductWhatsAppUrl,
  calculatePrice,
  calculateOriginalPrice,
} from '@/data/products';
import {
  useSignatureRates,
  getOnlineFramePriceForSpec,
  type BorderWidthId,
  type SheetTypeId,
} from '@/data/offlineRates';
import { useCart } from '@/context/CartContext';
import RealisticFrame from '@/components/RealisticFrame';

const CARD_SIZE_SCALE: Record<PosterSize, { widthClass: string; aspect: string }> = {
  '6 × 8': { widthClass: 'w-[62%]', aspect: 'aspect-[6/8]' },
  '7 × 9': { widthClass: 'w-[68%]', aspect: 'aspect-[7/9]' },
  '9 × 11': { widthClass: 'w-[74%]', aspect: 'aspect-[9/11]' },
  '9 × 13': { widthClass: 'w-[80%]', aspect: 'aspect-[9/13]' },
  'A4': { widthClass: 'w-[80%]', aspect: 'aspect-[9/13]' },
  'A3': { widthClass: 'w-[92%]', aspect: 'aspect-[13/19]' },
  '12 × 18': { widthClass: 'w-[92%]', aspect: 'aspect-[13/19]' },
  '13 × 19': { widthClass: 'w-[92%]', aspect: 'aspect-[13/19]' },
  '18 × 24': { widthClass: 'w-[92%]', aspect: 'aspect-[13/19]' },
};

export interface ProductCardProps {
  product: Product;
  index?: number;
  framed?: boolean;
  frameColor?: 'black' | 'wood' | 'white' | 'gold';
  withMat?: boolean;
  size?: PosterSize;
  borderWidth?: BorderWidthId;
  sheetType?: SheetTypeId;
}

const ProductCard = ({
  product,
  index = 0,
  framed = false,
  frameColor = 'black',
  withMat = false,
  size = '9 × 13',
  borderWidth = '0.5',
  sheetType = 'glass',
}: ProductCardProps) => {
  const { addItem } = useCart();
  const { sizeRates, extraRates } = useSignatureRates();
  const [liked, setLiked] = useState(false);
  const [localFrameColor, setLocalFrameColor] = useState<'black' | 'wood' | 'white' | 'gold'>(frameColor);
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    if (frameColor) {
      setLocalFrameColor(frameColor);
    }
  }, [frameColor]);

  const getFrameName = (color: 'black' | 'wood' | 'white' | 'gold') => {
    switch (color) {
      case 'wood':
        return 'Natural Oak Wood';
      case 'white':
        return 'Studio White';
      case 'gold':
        return 'Champagne Gold';
      case 'black':
      default:
        return 'Matte Black';
    }
  };

  const dynamicBasePrice = getOnlineFramePriceForSpec(
    size,
    borderWidth,
    sheetType,
    sizeRates,
    extraRates
  );
  const framedUnitPrice =
    dynamicBasePrice !== null
      ? dynamicBasePrice + (withMat ? 100 : 0)
      : calculatePrice(size, true, withMat);
  const framedOriginalPrice = calculateOriginalPrice(size, true, withMat);
  const sizeScale = CARD_SIZE_SCALE[size] || CARD_SIZE_SCALE['A4'];
  const detailParams = new URLSearchParams();
  if (size !== 'A4') detailParams.set('size', size);
  if (framed && borderWidth !== '0.5') detailParams.set('border', borderWidth);
  if (framed && sheetType !== 'glass') detailParams.set('sheet', sheetType);
  if (framed && withMat) detailParams.set('mat', '1');
  const detailQuery = detailParams.toString();
  const detailUrl = `/product/${product.id}${detailQuery ? `?${detailQuery}` : ''}`;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (framed) {
      const sheetTxt = sheetType === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass';
      addItem(
        product,
        size === 'A4' ? '9 × 13"' : size,
        true,
        getFrameName(localFrameColor),
        1,
        framedUnitPrice,
        `${borderWidth}" Border • ${sheetTxt}${withMat ? ' + Mat' : ''}`
      );
    } else {
      addItem(product, size, false, undefined, 1);
    }

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2000);
  };

  const handleQuickWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const frameName = getFrameName(localFrameColor);
    const url = generateProductWhatsAppUrl(product, size, framed, frameName, 1, withMat);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.35 }}
      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#E9E5DF] shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] transition-all duration-300"
    >
      {/* =========================================================================
          TOP IMAGE CONTAINER: FRAMED PRESENTATION (When framed=true)
          ========================================================================= */}
      {framed ? (
        <Link
          to={detailUrl}
          className="relative p-3 sm:p-4 bg-[#F5F3EF] flex items-center justify-center overflow-hidden block group/frame border-b border-[#E9E5DF]/60"
        >
          {/* 3D Realistic Wood Gallery Frame Scaled Visually by Size */}
          <div className="w-full h-[310px] sm:h-[340px] flex items-center justify-center">
            <div className={`${sizeScale.widthClass} max-w-[270px] transition-all duration-300 ease-out flex items-center justify-center`}>
              <RealisticFrame
                imageSrc={product.image}
                alt={product.title}
                frameColor={localFrameColor}
                aspectRatio={sizeScale.aspect}
                withMat={withMat}
                showGlassReflection={true}
                showWallShadow={true}
                className="w-full transform group-hover/frame:scale-[1.025] transition-transform duration-300"
              />
            </div>
          </div>

          {/* Interactive Frame Color Switcher Dots */}
          <div
            className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1 bg-white/90 backdrop-blur-md p-1 rounded-full shadow-sm border border-neutral-200/80"
            onClick={e => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <button
              type="button"
              title="Classic Matte Black Frame"
              onClick={() => setLocalFrameColor('black')}
              className={`w-3.5 h-3.5 rounded-full bg-neutral-950 transition-all ${localFrameColor === 'black' ? 'ring-2 ring-neutral-900 scale-110' : 'opacity-70 hover:opacity-100'
                }`}
            />
            <button
              type="button"
              title="Natural Warm Oak Wood Frame"
              onClick={() => setLocalFrameColor('wood')}
              className={`w-3.5 h-3.5 rounded-full bg-[#875c34] transition-all ${localFrameColor === 'wood' ? 'ring-2 ring-neutral-900 scale-110' : 'opacity-70 hover:opacity-100'
                }`}
            />
            <button
              type="button"
              title="Studio White Frame"
              onClick={() => setLocalFrameColor('white')}
              className={`w-3.5 h-3.5 rounded-full bg-white border border-neutral-300 transition-all ${localFrameColor === 'white' ? 'ring-2 ring-neutral-900 scale-110' : 'opacity-70 hover:opacity-100'
                }`}
            />
            <button
              type="button"
              title="Champagne Gold Luxury Frame"
              onClick={() => setLocalFrameColor('gold')}
              className={`w-3.5 h-3.5 rounded-full bg-[#c4994d] transition-all ${localFrameColor === 'gold' ? 'ring-2 ring-neutral-900 scale-110' : 'opacity-70 hover:opacity-100'
                }`}
            />
          </div>

          {/* Hover Quick Actions Overlay */}
          <div className="absolute bottom-3 inset-x-3 flex items-center gap-2 translate-y-3 opacity-0 group-hover/frame:translate-y-0 group-hover/frame:opacity-100 transition-all duration-300 z-20">
            <button
              type="button"
              onClick={handleQuickWhatsApp}
              title="Order Framed Art on WhatsApp"
              className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 shadow-md transition-colors"
            >
              <MessageCircle size={14} />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleQuickAdd}
              title="Add Framed Art to Cart"
              className="p-2.5 bg-neutral-950 hover:bg-neutral-800 text-white rounded-lg shadow-md transition-colors flex items-center justify-center"
            >
              {addedToast ? <Check size={15} className="text-emerald-400" /> : <ShoppingCart size={15} />}
            </button>
          </div>
        </Link>
      ) : (
        /* Regular Unframed Image Container */
        <Link to={`/product/${product.id}`} className="relative aspect-[3/4] overflow-hidden bg-neutral-100 block">
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-neutral-900/0 group-hover:bg-neutral-900/10 transition-colors duration-300" />

          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {product.isBestSeller && (
              <span className="px-2.5 py-1 bg-neutral-900 text-white text-[10px] font-bold tracking-wider uppercase rounded-md shadow-sm">
                Best Seller
              </span>
            )}
            {product.isNew && (
              <span className="px-2.5 py-1 bg-neutral-900 text-white text-[10px] font-bold tracking-wider uppercase rounded-md shadow-sm">
                New Drop
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={e => {
              e.preventDefault();
              e.stopPropagation();
              setLiked(!liked);
            }}
            aria-label="Wishlist"
            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-md text-neutral-800 shadow-sm hover:bg-white hover:scale-110 active:scale-95 transition-all duration-200 z-10"
          >
            <Heart size={16} className={liked ? 'fill-rose-500 text-rose-500' : 'text-neutral-700'} />
          </button>

          <div className="absolute bottom-3 inset-x-3 flex items-center gap-2 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 z-10">
            <button
              type="button"
              onClick={handleQuickWhatsApp}
              title="Order on WhatsApp"
              className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 shadow-md transition-colors"
            >
              <MessageCircle size={14} />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleQuickAdd}
              title="Add to Cart"
              className="p-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg shadow-md transition-colors flex items-center justify-center"
            >
              {addedToast ? <Check size={15} className="text-emerald-400" /> : <ShoppingCart size={15} />}
            </button>
          </div>
        </Link>
      )}

      {/* =========================================================================
          MINIMAL CARD FOOTER (Only Essential Info)
          ========================================================================= */}
      <div className="p-3 sm:p-3.5 flex items-center justify-between gap-2 bg-white">
        <Link to={detailUrl} className="min-w-0 flex-1">
          <p className="text-[10px] font-bold text-neutral-900 uppercase tracking-wider truncate">
            {size === 'A4' ? '9×13"' : size} • {borderWidth}&quot; •{' '}
            {sheetType === 'acrylic' ? 'Acrylic' : 'Glass'}
          </p>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-base font-bold text-neutral-900">
              {framed ? `₹${framedUnitPrice}` : '₹30'}
            </span>
            <span className="text-xs text-neutral-400 line-through">
              {framed ? `₹${framedOriginalPrice}` : '₹99'}
            </span>
            {withMat && framed && (
              <span className="text-[10px] font-semibold text-neutral-900">+Mat</span>
            )}
          </div>
        </Link>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleQuickAdd}
            title="Add to Cart"
            className="px-2.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            {addedToast ? <Check size={13} className="text-emerald-400" /> : <ShoppingCart size={13} />}
            <span>{addedToast ? 'Added' : 'Add'}</span>
          </button>
          <Link
            to={detailUrl}
            className="p-1.5 text-neutral-700 hover:text-neutral-900 transition-colors"
            title="Customize & Sizes"
          >
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
