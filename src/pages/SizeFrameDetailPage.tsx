import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Plus, Minus, ShoppingBag, MessageCircle, Check, Instagram } from 'lucide-react';
import {
  getSizeFrameBySlug,
  SIZE_FRAME_CATALOG,
  type FrameMockupFinish,
} from '@/data/sizeFrameCatalog';
import {
  getNormalSinglePrice,
  getWebsitePrice,
  PACK_FRAME_COUNTS,
  type PricePackKey,
  type WebsiteBorderKey,
} from '@/data/websitePriceList';
import { STORE_WHATSAPP_NUMBER, openInstagramOrderDM } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

type PackSelectionKey = 'single' | PricePackKey;

interface PackOptionCard {
  key: PackSelectionKey;
  label: string;
  count: number;
  totalPrice: number;
  perPiece: number;
  savingsPerPiece: number;
}

const FINISH_LABELS: Record<FrameMockupFinish, string> = {
  black: 'Matte Black',
  white: 'Studio White',
};

export const SizeFrameDetailPage: React.FC = () => {
  const { sizeSlug } = useParams<{ sizeSlug: string }>();
  const item = getSizeFrameBySlug(sizeSlug) || SIZE_FRAME_CATALOG[0];

  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [borderWidth, setBorderWidth] = useState<WebsiteBorderKey>('0.75');
  const [selectedPack, setSelectedPack] = useState<PackSelectionKey>('single');
  const [selectedFinish, setSelectedFinish] = useState<FrameMockupFinish>(item.defaultFinish);
  const [activeThumbIdx, setActiveThumbIdx] = useState<number>(0);
  const [addedToast, setAddedToast] = useState(false);
  const [dmToast, setDmToast] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'desc' | 'ship' | 'return' | null>('desc');

  const singleUnitPrice = getNormalSinglePrice(item.sizeKey, borderWidth);

  const packCards: PackOptionCard[] = useMemo(() => {
    const packs: PackSelectionKey[] = ['single', 'set3', 'set4', 'set5', 'set6'];
    return packs.map((pk) => {
      if (pk === 'single') {
        return {
          key: 'single',
          label: 'Single (1 pc)',
          count: 1,
          totalPrice: singleUnitPrice,
          perPiece: singleUnitPrice,
          savingsPerPiece: 0,
        };
      }
      const count = PACK_FRAME_COUNTS[pk];
      const totalPrice = getWebsitePrice(item.sizeKey, pk, borderWidth);
      const perPiece = Math.round(totalPrice / count);
      const savingsPerPiece = Math.max(0, singleUnitPrice - perPiece);
      return {
        key: pk,
        label: `Pack of ${count}`,
        count,
        totalPrice,
        perPiece,
        savingsPerPiece,
      };
    });
  }, [item.sizeKey, borderWidth, singleUnitPrice]);

  const activePack = packCards.find((p) => p.key === selectedPack) || packCards[0];
  const activeThumb = item.galleryImages[activeThumbIdx] || item.galleryImages[0];
  const finishName = FINISH_LABELS[selectedFinish];
  const wishId = `size-frame-${item.slug}`;
  const wished = isWishlisted(wishId);

  const handleAddToCart = () => {
    const packDesc = activePack.count === 1 ? 'Single (1 pc)' : `Pack of ${activePack.count}`;
    addItem(
      {
        id: `size-${item.slug}-${activePack.key}-${borderWidth}-${selectedFinish}`,
        title: `${item.title} — ${packDesc}`,
        slug: `size-frame/${item.slug}`,
        category: 'Photo Frames',
        subcategory: `${borderWidth}" Clear Glass`,
        tags: [item.sizeKey, packDesc, finishName, 'Clear Glass'],
        image: item.image,
        description: item.description,
        paperQuality: `${item.posterSpec} • ${borderWidth}" ${finishName} • Clear Glass`,
        rating: 4.9,
        reviews: 94,
      },
      activePack.count === 1 ? `${item.sizeKey}"` : `${item.sizeKey}" • Set of ${activePack.count}`,
      true,
      `${finishName} (${borderWidth}" Clear Glass)`,
      1,
      activePack.totalPrice,
      `${packDesc} • ${borderWidth}" Profile • Clear Glass • 300 GSM Print Included`
    );
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);
  };

  const buildSizeOrderMessage = () => {
    const packDesc = activePack.count === 1 ? 'Single (1 pc)' : `Pack of ${activePack.count}`;
    return [
      `*WALLORA - Photo Frame Order* 🖼️`,
      `• *Product:* ${item.title}`,
      `• *Pack:* ${packDesc}`,
      `• *Finish & Border:* ${finishName} (${borderWidth}" Clear Glass)`,
      `• *Includes:* ${item.posterSpec}`,
      `• *Total Price:* ₹${activePack.totalPrice.toLocaleString('en-IN')} (+ Delivery)`,
    ].join('\n');
  };

  const handleInstagramOrder = async () => {
    await openInstagramOrderDM(buildSizeOrderMessage());
    setDmToast(true);
    window.setTimeout(() => setDmToast(false), 4000);
  };

  const handleWhatsAppOrder = () => {
    const popup = window.open(
      `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(buildSizeOrderMessage())}`,
      '_blank',
      'noopener,noreferrer'
    );
    if (!popup) {
      void handleInstagramOrder();
    }
  };

  return (
    <div className="bg-[#FFFFFF] text-[#171717] min-h-screen py-8 lg:py-14">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: Real Studio Product Photo Gallery & Thumbnails */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden border border-[#E9E5DF] bg-[#F3EAE0]">
              <img
                src={activeThumb.src}
                alt={`${item.title} — ${activeThumb.label}`}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-white/92 text-[#171717] text-[11px] font-semibold shadow-sm">
                {item.sizeKey}&quot; · {activeThumb.label}
              </span>
            </div>

            {/* 4 Thumbnail Previews */}
            <div className="grid grid-cols-4 gap-3">
              {item.galleryImages.map((thumb, idx) => {
                const isSelected = activeThumbIdx === idx;
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => setActiveThumbIdx(idx)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${isSelected
                        ? 'border-[#171717] ring-1 ring-[#171717]'
                        : 'border-[#E9E5DF] hover:border-neutral-400'
                      }`}
                    title={thumb.label}
                  >
                    <img
                      src={thumb.src}
                      alt={thumb.label}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT: Pack Selector, Add to Cart & Accordions */}
          <div className="lg:col-span-6 space-y-6">
            {/* Breadcrumb */}
            <nav className="text-xs text-[#777777] flex items-center gap-1.5">
              <Link to="/" className="hover:text-[#171717]">
                Home
              </Link>
              <span>/</span>
              <Link to="/products" className="hover:text-[#171717]">
                Photo Frames
              </Link>
              <span>/</span>
              <span className="text-[#171717] font-medium">{item.title}</span>
            </nav>

            <div className="space-y-2 pb-5 border-b border-[#E9E5DF]">
              <p className="text-xs font-medium text-[#5A7B9C]">
                WALLORA Clear Glass Frames
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#171717]">
                {item.title}
              </h1>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-bold text-[#171717] tabular-nums">
                  ₹{activePack.totalPrice.toLocaleString('en-IN')}
                </span>
                {activePack.count > 1 && (
                  <span className="text-xs font-medium text-[#555555]">
                    (₹{activePack.perPiece}/pc • 300 GSM Poster + Clear Glass)
                  </span>
                )}
              </div>
              <p className="text-xs text-[#777777] pt-1">
                SKU: <span className="text-[#171717] font-medium">{item.sku}</span> &nbsp;|&nbsp;{' '}
                {item.posterSpec}
              </p>
            </div>

            {/* Border & Finish Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#666666] block">
                  Border Profile
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['0.75', '1'] as WebsiteBorderKey[]).map((bw) => (
                    <button
                      key={bw}
                      type="button"
                      onClick={() => {
                        setBorderWidth(bw);
                        setActiveThumbIdx(bw === '1' ? 1 : 0);
                      }}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-all ${borderWidth === bw
                          ? 'border-[#171717] bg-[#171717] text-white'
                          : 'border-[#E9E5DF] bg-white text-[#171717] hover:border-neutral-400'
                        }`}
                    >
                      {bw}&quot; Clear Glass
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#666666] block">
                  Frame Colour
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['black', 'white'] as FrameMockupFinish[]).map((fin) => (
                    <button
                      key={fin}
                      type="button"
                      onClick={() => setSelectedFinish(fin)}
                      className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-all ${selectedFinish === fin
                          ? 'border-[#171717] bg-[#171717] text-white'
                          : 'border-[#E9E5DF] bg-white text-[#171717] hover:border-neutral-400'
                        }`}
                    >
                      {FINISH_LABELS[fin]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* CHOOSE YOUR PACK */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#666666]">
                Choose Your Pack
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {packCards.map((pk) => {
                  const active = selectedPack === pk.key;
                  return (
                    <button
                      key={pk.key}
                      type="button"
                      onClick={() => setSelectedPack(pk.key)}
                      className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${active
                          ? 'border-[#171717] bg-[#F8F6F2] ring-1 ring-[#171717]'
                          : 'border-[#E9E5DF] bg-white hover:border-neutral-400'
                        }`}
                    >
                      <span className="text-xs font-bold text-[#171717]">{pk.label}</span>
                      <span className="text-xs font-semibold text-[#171717] mt-0.5 tabular-nums">
                        ₹{pk.totalPrice.toLocaleString('en-IN')}{' '}
                        <span className="text-[11px] font-normal text-[#666666]">
                          (₹{pk.perPiece}/pc)
                        </span>
                      </span>
                      {pk.savingsPerPiece > 0 && (
                        <span className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                          Save ₹{pk.savingsPerPiece}/pc
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                className="py-3.5 px-5 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
              >
                {addedToast ? <Check size={15} className="text-emerald-400" /> : <ShoppingBag size={15} />}
                <span>
                  {addedToast
                    ? 'Added to Cart'
                    : `Add to Cart · ₹${activePack.totalPrice.toLocaleString('en-IN')}`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="py-3.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle size={15} />
                <span>Order via WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleInstagramOrder}
                className="sm:col-span-2 py-3 px-5 bg-white hover:bg-[#FAF8F4] border border-[#E9E5DF] hover:border-[#171717] text-[#171717] text-xs font-semibold uppercase tracking-[0.14em] rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Instagram size={15} className="text-pink-600" />
                <span>
                  {dmToast
                    ? 'Order details copied! Paste & send in @bywallora Instagram DM'
                    : 'Order via Instagram DM'}
                </span>
              </button>
            </div>

            {/* Add to wishlist */}
            <div>
              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    id: wishId,
                    title: item.title,
                    subtitle: `${item.posterSpec} • Clear Glass`,
                    price: singleUnitPrice,
                    image: item.image,
                    href: `/size-frame/${item.slug}`,
                    kind: 'frame',
                  })
                }
                className="inline-flex items-center gap-2 text-xs font-medium text-[#5A7B9C] hover:text-[#171717] transition-colors"
              >
                <Heart
                  size={15}
                  className={wished ? 'fill-rose-500 text-rose-500' : 'text-[#5A7B9C]'}
                />
                <span>{wished ? 'Saved in wishlist' : 'Add to wishlist'}</span>
              </button>
            </div>

            {/* Description / Shipping / Return Accordions */}
            <div className="divide-y divide-[#E9E5DF] border-t border-b border-[#E9E5DF] text-xs">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'desc' ? null : 'desc')}
                  className="w-full py-3.5 flex items-center justify-between text-left font-medium text-[#171717]"
                >
                  <span>Description</span>
                  {openAccordion === 'desc' ? <Minus size={14} /> : <Plus size={14} />}
                </button>
                {openAccordion === 'desc' && (
                  <p className="pb-4 text-[#666666] leading-relaxed">
                    {item.description} Every pack includes optical-grade Clear Glass fronts and a 300 GSM archival print.
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'ship' ? null : 'ship')}
                  className="w-full py-3.5 flex items-center justify-between text-left font-medium text-[#171717]"
                >
                  <span>Shipping</span>
                  {openAccordion === 'ship' ? <Minus size={14} /> : <Plus size={14} />}
                </button>
                {openAccordion === 'ship' && (
                  <p className="pb-4 text-[#666666] leading-relaxed">
                    Haryana: ₹80 (Single ≤9×13&quot;) / ₹200 (Single 13×19&quot;) / ₹150 (Sets). Other States: ₹120 / ₹280 / ₹250. Large 13×19&quot; sets billed by parcel weight. Dispatched in 2–3 business days.
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'return' ? null : 'return')}
                  className="w-full py-3.5 flex items-center justify-between text-left font-medium text-[#171717]"
                >
                  <span>Return</span>
                  {openAccordion === 'return' ? <Minus size={14} /> : <Plus size={14} />}
                </button>
                {openAccordion === 'return' && (
                  <p className="pb-4 text-[#666666] leading-relaxed">
                    48-hour Transit Damage Guarantee: share unboxing photos on WhatsApp (+91 82782 24150) for a free replacement or full refund. Unused standard frames can be returned within 7 days.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SizeFrameDetailPage;
