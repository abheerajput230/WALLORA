import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { BeveledFrameShell } from '@/components/RealisticFrame';
import { useGiftStudio } from '@/utils/giftStudioStore';

export const GiftStudioShowcaseSection: React.FC = () => {
  const { categories, templates } = useGiftStudio();

  const publishedTemplates = templates.filter((t) => t.published && t.active);
  const featuredOccasions = categories
    .filter((c) => c.active && c.featuredOnHomepage)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .slice(0, 6);

  const featuredTemplates = publishedTemplates.slice(0, 4);

  if (featuredOccasions.length === 0 && featuredTemplates.length === 0) {
    return null;
  }

  return (
    <section id="gift-studio-showcase" className="py-12 lg:py-16 bg-[#F5F3EF] border-b border-[#E9E5DF]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
              WALLORA Gift Studio
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#171717]">
              Personalized Gifts &amp; Occasions.
            </h2>
            <p className="text-sm sm:text-base text-[#777777] font-light">
              Tailor names, milestone dates, heartfelt notes, and your favorite photographs inside custom-framed keepsakes for every celebration.
            </p>
          </div>

          <Link
            to="/gifts"
            className="px-6 py-3 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] inline-flex items-center gap-2 shrink-0 self-start md:self-auto transition-colors"
          >
            <span>Explore Gift Studio</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>

        {/* Visual Occasion Category Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {featuredOccasions.map((occ) => (
            <Link
              key={occ.id}
              to={`/gifts/category/${occ.slug}`}
              className="group relative aspect-[3/4] bg-white overflow-hidden rounded-[2px] border border-[#E9E5DF]"
            >
              <img
                src={occ.coverImage}
                alt={occ.name}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(23,23,23,0) 45%, rgba(23,23,23,0.78) 100%)',
                }}
              />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <h3 className="text-sm font-medium leading-tight">{occ.name}</h3>
                <span className="text-[10px] uppercase tracking-[0.16em] text-[#E9E5DF] inline-flex items-center gap-1 mt-1">
                  Browse <ArrowUpRight size={11} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Featured Personalized Gift Templates */}
        {featuredTemplates.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
            {featuredTemplates.map((tpl) => {
              const occ = categories.find((c) => c.id === tpl.categoryId);
              const sellingPrice =
                tpl.discountedPrice > 0 && tpl.discountedPrice < tpl.baseSellingPrice
                  ? tpl.discountedPrice
                  : tpl.baseSellingPrice;

              return (
                <Link
                  key={tpl.id}
                  to={`/gift/${tpl.slug}`}
                  className="group flex flex-col bg-white border border-[#E9E5DF] rounded-[2px] overflow-hidden hover:border-[#171717]/40 transition-colors"
                >
                  <div className="relative aspect-[4/5] bg-[#FAF9F6] p-4 sm:p-6 flex items-center justify-center overflow-hidden">
                    <BeveledFrameShell
                      finish="black"
                      thicknessPx={9}
                      showGlassReflection={true}
                      className="w-full h-full"
                      contentClassName="bg-white"
                    >
                      <img
                        src={tpl.previewImage}
                        alt={tpl.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </BeveledFrameShell>
                    <span className="absolute top-3 left-3 px-2 py-0.5 bg-[#171717] text-white text-[9px] uppercase tracking-[0.16em] font-medium rounded-[2px] inline-flex items-center gap-1">
                      <Sparkles size={9} /> Personalizable
                    </span>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#B69A78]">
                      {occ?.name || 'Gift Edition'}
                    </p>
                    <h3 className="text-sm font-semibold text-[#171717] truncate group-hover:text-[#B69A78] transition-colors">
                      {tpl.name}
                    </h3>
                    <div className="flex items-baseline justify-between pt-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-semibold text-[#171717] tabular-nums">
                          From ₹{sellingPrice}
                        </span>
                        {tpl.baseSellingPrice > sellingPrice && (
                          <span className="text-xs text-[#777777] line-through tabular-nums">
                            ₹{tpl.baseSellingPrice}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#777777]">
                        {tpl.availableSizes.slice(0, 2).join(' / ')}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default GiftStudioShowcaseSection;
