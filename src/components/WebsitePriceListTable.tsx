import React, { useState } from 'react';
import {
  STANDARD_PRICE_SIZES,
  NORMAL_SINGLE_PRICES,
  WEBSITE_SET_OF_3,
  WEBSITE_SET_OF_4,
  WEBSITE_SET_OF_5,
  WEBSITE_SET_OF_6,
  PERSONALISED_SINGLE_PRICES,
  type GlassPriceRow,
  type StandardSizeKey,
} from '@/data/websitePriceList';

type TableTabKey = 'single' | 'set3' | 'set4' | 'set5' | 'set6' | 'personalised';

const TAB_OPTIONS: { key: TableTabKey; label: string }[] = [
  { key: 'single', label: 'Single Frame' },
  { key: 'set3', label: 'Set of 3' },
  { key: 'set4', label: 'Set of 4' },
  { key: 'set5', label: 'Set of 5' },
  { key: 'set6', label: 'Set of 6' },
  { key: 'personalised', label: 'Personalised Single' },
];

const TABLES: Record<TableTabKey, Record<StandardSizeKey, GlassPriceRow>> = {
  single: NORMAL_SINGLE_PRICES,
  set3: WEBSITE_SET_OF_3,
  set4: WEBSITE_SET_OF_4,
  set5: WEBSITE_SET_OF_5,
  set6: WEBSITE_SET_OF_6,
  personalised: PERSONALISED_SINGLE_PRICES,
};

export const WebsitePriceListTable: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TableTabKey>('single');

  return (
    <div className="bg-white border border-[#E9E5DF] rounded-[2px] p-5 sm:p-8 space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E9E5DF] pb-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#B69A78] font-semibold">
            Includes 300 GSM Poster · Clear Glass · Delivery Extra
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] mt-1">
            WALLORA Official Price List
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
              <th className="py-3 px-4 font-semibold">Frame Size (inch)</th>
              <th className="py-3 px-4 font-semibold">0.75″ Clear Glass</th>
              <th className="py-3 px-4 font-semibold">1″ Clear Glass</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E5DF]">
            {STANDARD_PRICE_SIZES.map((sz) => {
              const row = TABLES[activeTab][sz];
              return (
                <tr key={sz} className="hover:bg-[#F5F3EF]/60">
                  <td className="py-3 px-4 font-semibold text-[#171717]">{sz}</td>
                  <td className="py-3 px-4 tabular-nums">
                    ₹{row.glass075.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 tabular-nums">
                    ₹{row.glass1.toLocaleString('en-IN')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WebsitePriceListTable;
