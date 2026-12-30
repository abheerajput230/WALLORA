import React, { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import {
  STANDARD_PRICE_SIZES,
  getAvailablePacksForSize,
  getBorderLabelsForSize,
  getWebsitePrice,
  SIZE_POSTER_LABELS,
  WEBSITE_SET_OF_3,
  WEBSITE_SET_OF_4,
  WEBSITE_SET_OF_5,
  WEBSITE_SET_OF_6,
  PERSONALISED_SINGLE_PRICES,
  type GlassPriceRow,
  type PricePackKey,
  type StandardSizeKey,
} from '@/data/websitePriceList';
import { getRawProducts } from '@/data/rawPosters';

const PACK_SECTIONS: {
  key: PricePackKey | 'personalised';
  title: string;
  subtitle?: string;
  data: Record<StandardSizeKey, GlassPriceRow>;
}[] = [
  { key: 'set3', title: 'Set of 3 Frames', data: WEBSITE_SET_OF_3 },
  { key: 'set4', title: 'Set of 4 Frames', data: WEBSITE_SET_OF_4 },
  { key: 'set5', title: 'Set of 5 Frames', data: WEBSITE_SET_OF_5 },
  { key: 'set6', title: 'Set of 6 Frames', data: WEBSITE_SET_OF_6 },
  {
    key: 'personalised',
    title: 'Personalised Single Frame (Gifts / Custom)',
    subtitle: 'Single frames are available only for personalised gifts.',
    data: PERSONALISED_SINGLE_PRICES,
  },
];

const PriceListPage: React.FC = () => {
  const { addItem } = useCart();
  const sampleImage = getRawProducts()[0]?.image || '';

  const [size, setSize] = useState<StandardSizeKey>('9×13');
  const [packKey, setPackKey] = useState<PricePackKey>('set3');
  const [borderTier, setBorderTier] = useState<'thin' | 'thick'>('thin');
  const [added, setAdded] = useState(false);

  const packs = getAvailablePacksForSize();
  const activePack = packs.find((p) => p.key === packKey) || packs[0];
  const borderLabels = getBorderLabelsForSize();
  const activeBorder = borderTier === 'thick' ? borderLabels.thick : borderLabels.thin;

  const calculatedPrice = getWebsitePrice(size, packKey, activeBorder.key);

  const handleOrderPackage = () => {
    addItem(
      {
        id: `pricelist-${packKey}-${size}-${activeBorder.key}-glass-${Date.now()}`,
        title: `WALLORA ${activePack.label} — ${size}" Frame`,
        slug: 'price-list',
        category: 'Website Price List Package',
        subcategory: `${activeBorder.label} • Clear Glass`,
        tags: [size, activePack.label, activeBorder.label, 'Clear Glass'],
        image: sampleImage,
        description: `${SIZE_POSTER_LABELS[size]} • ${activePack.label} • ${activeBorder.label} • Clear Glass • Includes 300 GSM poster.`,
        paperQuality: `300 GSM Poster Included • Clear Glass`,
        rating: 5.0,
        reviews: 90,
      },
      `${size} (${activePack.label})`,
      true,
      `Matte Black (${activeBorder.label})`,
      1,
      calculatedPrice,
      `${activeBorder.label} • Includes 300 GSM Poster`
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="bg-[#FFFFFF] text-[#171717] min-h-screen py-10 lg:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Header */}
        <div className="text-center space-y-2 border-b border-[#E9E5DF] pb-8">
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#171717]">
            WALLORA — Official Price List
          </h1>
          <p className="text-xs sm:text-sm text-[#777777]">
            All prices include 300 GSM Poster &amp; Clear Glass · Normal frames available in sets of 3 to 6
          </p>
        </div>

        {/* Interactive Package Builder */}
        <div className="bg-[#F5F3EF] border border-[#E9E5DF] rounded-[2px] p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E4DFD6] pb-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#B69A78] font-semibold">
                Order Directly From Official Chart
              </p>
              <h2 className="text-lg font-semibold text-[#171717]">
                Set Package Builder (3 to 6 Frames)
              </h2>
            </div>
            <div className="text-right">
              <span className="text-2xl sm:text-3xl font-semibold text-[#171717] tabular-nums">
                ₹{calculatedPrice.toLocaleString('en-IN')}
              </span>
              <p className="text-[11px] text-[#555555] font-medium">
                Includes 300 GSM Poster &amp; Clear Glass
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777777] block">
                1. Size (inch)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {STANDARD_PRICE_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSize(sz)}
                    className={`py-2 px-2 rounded-[2px] border font-medium ${
                      size === sz
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-white text-[#171717] border-[#E9E5DF]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-[#777777]">{SIZE_POSTER_LABELS[size]}</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777777] block">
                2. Set Quantity (3 to 6)
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {packs.map((pk) => (
                  <button
                    key={pk.key}
                    type="button"
                    onClick={() => setPackKey(pk.key)}
                    className={`py-2 px-2 rounded-[2px] border font-medium ${
                      packKey === pk.key
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-white text-[#171717] border-[#E9E5DF]'
                    }`}
                  >
                    {pk.label.replace(' Frames', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777777] block">
                3. Clear Glass Profile
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { tier: 'thin' as const, info: borderLabels.thin },
                  { tier: 'thick' as const, info: borderLabels.thick },
                ].map(({ tier, info }) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBorderTier(tier)}
                    className={`py-2 px-2 rounded-[2px] border font-medium ${
                      borderTier === tier
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-white text-[#171717] border-[#E9E5DF]'
                    }`}
                  >
                    {info.label}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-[#777777]">
                {size === '13×19' ? '+₹250/frame for 1″ glass' : '+₹20/frame for 1″ glass'}
              </p>
            </div>

            <div className="space-y-1.5 flex flex-col justify-end">
              <button
                type="button"
                onClick={handleOrderPackage}
                className="w-full py-3 px-4 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.16em] rounded-[2px] inline-flex items-center justify-center gap-2"
              >
                {added ? (
                  <>
                    <Check size={14} className="text-emerald-400" /> Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag size={14} /> Add {activePack.label} — ₹
                    {calculatedPrice.toLocaleString('en-IN')}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Price Tables */}
        <div className="space-y-8">
          {PACK_SECTIONS.map((sec) => (
            <section key={sec.key} className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-semibold text-[#171717]">{sec.title}</h2>
                {sec.subtitle && <p className="text-xs text-[#777777]">{sec.subtitle}</p>}
              </div>
              <div className="border border-[#E9E5DF] rounded-[2px] overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#171717] text-white">
                      <th className="py-2.5 px-4 font-semibold">Frame Size (inch)</th>
                      <th className="py-2.5 px-4 font-semibold">0.75″ Clear Glass</th>
                      <th className="py-2.5 px-4 font-semibold">1″ Clear Glass</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9E5DF]">
                    {STANDARD_PRICE_SIZES.map((sz, idx) => {
                      const row = sec.data[sz];
                      return (
                        <tr
                          key={sz}
                          className={idx % 2 === 1 ? 'bg-[#F5F3EF]/40' : 'bg-white'}
                        >
                          <td className="py-2.5 px-4 font-medium text-[#171717]">{sz}</td>
                          <td className="py-2.5 px-4 tabular-nums">
                            ₹{row.glass075.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-4 tabular-nums">
                            ₹{row.glass1.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PriceListPage;
