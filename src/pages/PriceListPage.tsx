import React, { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import {
  ALL_PRICE_SIZES,
  getAvailablePacksForSize,
  getBorderLabelsForSize,
  getWebsitePrice,
  SIZE_POSTER_LABELS,
  STANDARD_PRICE_SIZES,
  WEBSITE_19X25_PRICES,
  WEBSITE_CUSTOM_SINGLE,
  WEBSITE_SET_OF_10,
  WEBSITE_SET_OF_3,
  WEBSITE_SET_OF_5,
  type FourColumnPriceRow,
  type PriceListSizeKey,
  type PricePackKey,
  type StandardSizeKey,
} from '@/data/websitePriceList';
import { getRawProducts } from '@/data/rawPosters';

const PACK_SECTIONS: {
  key: 'set3' | 'set5' | 'set10' | 'single';
  title: string;
  data: Record<StandardSizeKey, FourColumnPriceRow>;
}[] = [
  { key: 'set3', title: 'Set of 3', data: WEBSITE_SET_OF_3 },
  { key: 'set5', title: 'Set of 5', data: WEBSITE_SET_OF_5 },
  { key: 'set10', title: 'Set of 10', data: WEBSITE_SET_OF_10 },
  { key: 'single', title: 'Custom / personalised (single)', data: WEBSITE_CUSTOM_SINGLE },
];

const PriceListPage: React.FC = () => {
  const { addItem } = useCart();
  const sampleImage = getRawProducts()[0]?.image || '';

  const [size, setSize] = useState<PriceListSizeKey>('9×13');
  const [packKey, setPackKey] = useState<PricePackKey>('set3');
  const [borderTier, setBorderTier] = useState<'thin' | 'thick'>('thin');
  const [sheet, setSheet] = useState<'acrylic' | 'glass'>('acrylic');
  const [added, setAdded] = useState(false);

  const packs = getAvailablePacksForSize(size);
  const safePackKey: PricePackKey = size === '19×25' && packKey === 'set10' ? 'single' : packKey;
  const activePack = packs.find((p) => p.key === safePackKey) || packs[0];
  const borderLabels = getBorderLabelsForSize(size);
  const activeBorder = borderTier === 'thick' ? borderLabels.thick : borderLabels.thin;

  const calculatedPrice = getWebsitePrice(size, safePackKey, activeBorder.key, sheet);

  const handleSizeSelect = (nextSize: PriceListSizeKey) => {
    setSize(nextSize);
    if (nextSize === '19×25' && packKey === 'set10') {
      setPackKey('single');
    }
  };

  const handleOrderPackage = () => {
    addItem(
      {
        id: `pricelist-${safePackKey}-${size}-${activeBorder.key}-${sheet}-${Date.now()}`,
        title: `WALLORA ${activePack.label} — ${size}" Frame`,
        slug: 'price-list',
        category: 'Website Price List Package',
        subcategory: `${activeBorder.label} • ${sheet === 'acrylic' ? 'Acrylic' : 'Glass'}`,
        tags: [size, activePack.label, activeBorder.label, sheet, 'Free Delivery'],
        image: sampleImage,
        description: `${SIZE_POSTER_LABELS[size]} • ${activePack.label} • ${activeBorder.label} • ${
          sheet === 'acrylic' ? 'Acrylic' : 'Clear Glass'
        } • Frame with poster & Free delivery.`,
        paperQuality: `300 GSM Poster Included • Free Delivery`,
        rating: 5.0,
        reviews: 90,
      },
      `${size} (${activePack.label})`,
      true,
      `Matte Black (${activeBorder.label})`,
      1,
      calculatedPrice,
      `${activeBorder.label} • ${sheet === 'acrylic' ? 'Acrylic' : 'Clear Glass'} • Free Delivery`
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="bg-[#FFFFFF] text-[#171717] min-h-screen py-10 lg:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Header matching PDF Branding */}
        <div className="text-center space-y-2 border-b border-[#E9E5DF] pb-8">
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#171717]">
            WALLORA — Website Price List
          </h1>
          <p className="text-xs sm:text-sm text-[#777777]">
            Frame with poster · Free delivery · December 2026
          </p>
        </div>

        {/* Interactive Package Configurator & Quick Add */}
        <div className="bg-[#F5F3EF] border border-[#E9E5DF] rounded-[2px] p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E4DFD6] pb-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#B69A78] font-semibold">
                Order Directly From Official Chart
              </p>
              <h2 className="text-lg font-semibold text-[#171717]">
                Quick Package Builder (Free Delivery Included)
              </h2>
            </div>
            <div className="text-right">
              <span className="text-2xl sm:text-3xl font-semibold text-[#171717] tabular-nums">
                ₹{calculatedPrice.toLocaleString('en-IN')}
              </span>
              <p className="text-[11px] text-emerald-700 font-medium">Frame + Poster • Free Delivery</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777777] block">
                1. Size (inch)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {ALL_PRICE_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleSizeSelect(sz)}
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
                2. Package / Set
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {packs.map((pk) => (
                  <button
                    key={pk.key}
                    type="button"
                    onClick={() => setPackKey(pk.key)}
                    className={`py-2 px-2 rounded-[2px] border font-medium ${
                      safePackKey === pk.key
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-white text-[#171717] border-[#E9E5DF]'
                    }`}
                  >
                    {pk.label.replace(' Frames', '').replace(' (1 pc)', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777777] block">
                3. Border Width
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
            </div>

            <div className="space-y-1.5 flex flex-col justify-between">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#777777] block mb-1.5">
                  4. Front Sheet
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['acrylic', 'glass'] as const).map((sh) => (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => setSheet(sh)}
                      className={`py-2 px-2 rounded-[2px] border font-medium capitalize ${
                        sheet === sh
                          ? 'bg-[#171717] text-white border-[#171717]'
                          : 'bg-white text-[#171717] border-[#E9E5DF]'
                      }`}
                    >
                      {sh}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleOrderPackage}
                className="w-full py-2.5 px-4 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.16em] rounded-[2px] inline-flex items-center justify-center gap-2 mt-2"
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

        {/* All 5 Tables Rendered Cleanly Matching the Official PDF Layout */}
        <div className="space-y-8">
          {PACK_SECTIONS.map((sec) => (
            <section key={sec.key} className="space-y-2.5">
              <h2 className="text-xl font-semibold text-[#171717]">{sec.title}</h2>
              <div className="border border-[#E9E5DF] rounded-[2px] overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#171717] text-white">
                      <th className="py-2.5 px-4 font-semibold">Size (inch)</th>
                      <th className="py-2.5 px-4 font-semibold">Acrylic 0.75″</th>
                      <th className="py-2.5 px-4 font-semibold">Glass 0.75″</th>
                      <th className="py-2.5 px-4 font-semibold">Acrylic 1″</th>
                      <th className="py-2.5 px-4 font-semibold">Glass 1″</th>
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
                            ₹{row.acrylicThin.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-4 tabular-nums">
                            ₹{row.glassThin.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-4 tabular-nums">
                            ₹{row.acrylicThick.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-4 tabular-nums">
                            ₹{row.glassThick.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          {/* Table 5: 19×25 inch */}
          <section className="space-y-2.5">
            <h2 className="text-xl font-semibold text-[#171717]">19×25 inch</h2>
            <div className="border border-[#E9E5DF] rounded-[2px] overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#171717] text-white">
                    <th className="py-2.5 px-4 font-semibold">19×25</th>
                    <th className="py-2.5 px-4 font-semibold">Acrylic 1.5″</th>
                    <th className="py-2.5 px-4 font-semibold">Glass 1.5″</th>
                    <th className="py-2.5 px-4 font-semibold">Acrylic 2″</th>
                    <th className="py-2.5 px-4 font-semibold">Glass 2″</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E5DF]">
                  {(
                    [
                      { label: 'Set of 3', row: WEBSITE_19X25_PRICES.set3 },
                      { label: 'Set of 5', row: WEBSITE_19X25_PRICES.set5 },
                      { label: 'Custom single', row: WEBSITE_19X25_PRICES.single },
                    ] as const
                  ).map((item, idx) => (
                    <tr
                      key={item.label}
                      className={idx % 2 === 1 ? 'bg-[#F5F3EF]/40' : 'bg-white'}
                    >
                      <td className="py-2.5 px-4 font-medium text-[#171717]">{item.label}</td>
                      <td className="py-2.5 px-4 tabular-nums">
                        ₹{item.row.acrylicThin.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-4 tabular-nums">
                        ₹{item.row.glassThin.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-4 tabular-nums">
                        ₹{item.row.acrylicThick.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-4 tabular-nums">
                        ₹{item.row.glassThick.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PriceListPage;
