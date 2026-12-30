import React, { useState } from 'react';
import {
  STANDARD_PRICE_SIZES,
  WEBSITE_19X25_PRICES,
  WEBSITE_CUSTOM_SINGLE,
  WEBSITE_SET_OF_10,
  WEBSITE_SET_OF_3,
  WEBSITE_SET_OF_5,
  type FourColumnPriceRow,
  type StandardSizeKey,
} from '@/data/websitePriceList';

type TableTabKey = 'single' | 'set3' | 'set5' | 'set10' | '19x25';

const TAB_OPTIONS: { key: TableTabKey; label: string }[] = [
  { key: 'single', label: 'Custom / Single' },
  { key: 'set3', label: 'Set of 3' },
  { key: 'set5', label: 'Set of 5' },
  { key: 'set10', label: 'Set of 10' },
  { key: '19x25', label: '19×25 inch' },
];

const STANDARD_TABLES: Record<
  Exclude<TableTabKey, '19x25'>,
  Record<StandardSizeKey, FourColumnPriceRow>
> = {
  single: WEBSITE_CUSTOM_SINGLE,
  set3: WEBSITE_SET_OF_3,
  set5: WEBSITE_SET_OF_5,
  set10: WEBSITE_SET_OF_10,
};

export const WebsitePriceListTable: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TableTabKey>('single');

  const is19x25 = activeTab === '19x25';

  return (
    <div className="bg-white border border-[#E9E5DF] rounded-[2px] p-5 sm:p-8 space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E9E5DF] pb-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#B69A78] font-semibold">
            Frame With Poster · Free Delivery · December 2026
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] mt-1">
            WALLORA Website Price List
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TAB_OPTIONS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-[2px] border transition-colors ${
                activeTab === t.key
                  ? 'bg-[#171717] text-white border-[#171717]'
                  : 'bg-[#F5F3EF]/70 text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="bg-[#171717] text-white">
              <th className="py-3 px-4 font-semibold">
                {is19x25 ? '19×25 inch Package' : 'Size (inch)'}
              </th>
              <th className="py-3 px-4 font-semibold">
                {is19x25 ? 'Acrylic 1.5″' : 'Acrylic 0.75″'}
              </th>
              <th className="py-3 px-4 font-semibold">
                {is19x25 ? 'Glass 1.5″' : 'Glass 0.75″'}
              </th>
              <th className="py-3 px-4 font-semibold">
                {is19x25 ? 'Acrylic 2″' : 'Acrylic 1″'}
              </th>
              <th className="py-3 px-4 font-semibold">
                {is19x25 ? 'Glass 2″' : 'Glass 1″'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E5DF]">
            {is19x25 ? (
              (
                [
                  { label: 'Set of 3', row: WEBSITE_19X25_PRICES.set3 },
                  { label: 'Set of 5', row: WEBSITE_19X25_PRICES.set5 },
                  { label: 'Custom single', row: WEBSITE_19X25_PRICES.single },
                ] as const
              ).map((entry) => (
                <tr key={entry.label} className="hover:bg-[#F5F3EF]/60">
                  <td className="py-3 px-4 font-semibold text-[#171717]">{entry.label}</td>
                  <td className="py-3 px-4 tabular-nums">
                    ₹{entry.row.acrylicThin.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    ₹{entry.row.glassThin.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    ₹{entry.row.acrylicThick.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    ₹{entry.row.glassThick.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))
            ) : (
              STANDARD_PRICE_SIZES.map((sz) => {
                const row = STANDARD_TABLES[activeTab][sz];
                return (
                  <tr key={sz} className="hover:bg-[#F5F3EF]/60">
                    <td className="py-3 px-4 font-semibold text-[#171717]">{sz}</td>
                    <td className="py-3 px-4 tabular-nums">
                      ₹{row.acrylicThin.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      ₹{row.glassThin.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      ₹{row.acrylicThick.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      ₹{row.glassThick.toLocaleString('en-IN')}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WebsitePriceListTable;
