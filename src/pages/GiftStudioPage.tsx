import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useGiftStudio } from '@/utils/giftStudioStore';
import { useSignatureRates, getOnlineFramePriceForSpec } from '@/data/offlineRates';

const GiftStudioPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { categories, templates } = useGiftStudio();
  const { sizeRates, extraRates } = useSignatureRates();
  const unifiedStartingPrice =
    getOnlineFramePriceForSpec('9×13', '0.75', 'acrylic', sizeRates, extraRates, true) ?? 349;

  const publishedTemplatesAll = templates.filter((t) => t.published && t.active);

  // Only show active categories that have at least 1 published design
  const activeCategoriesWithDesigns = [...categories]
    .filter(
      (c) =>
        c.active &&
        publishedTemplatesAll.some((t) => t.categoryId === c.id)
    )
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const selectedCategory = slug
    ? activeCategoriesWithDesigns.find((c) => c.slug === slug) ||
      categories.find((c) => c.slug === slug)
    : undefined;

  const visibleTemplates = publishedTemplatesAll.filter(
    (t) => !selectedCategory || t.categoryId === selectedCategory.id
  );

  return (
    <div className="bg-[#F5F3EF] text-[#171717] min-h-[80vh]">
      {/* Slim Editorial Top Bar — Zero Duplicate Headings */}
      <div className="bg-white border-b border-[#E9E5DF]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                {selectedCategory && (
                  <Link
                    to="/gifts"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F5F3EF] border border-[#E9E5DF] hover:border-[#171717] rounded-[2px] text-[11px] font-medium uppercase tracking-[0.12em] text-[#171717] transition-colors"
                  >
                    <ArrowLeft size={13} />
                    <span>All Occasions</span>
                  </Link>
                )}
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B69A78]">
                  WALLORA Gift Studio
                </p>
              </div>

              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#171717]">
                  {selectedCategory ? selectedCategory.name : 'Personalized Gift Frames'}
                </h1>
                <span className="text-xs font-medium text-[#777777]">
                  (
                  {selectedCategory
                    ? `${visibleTemplates.length} ${visibleTemplates.length === 1 ? 'Design' : 'Designs'}`
                    : `${activeCategoriesWithDesigns.length} Occasions`}
                  )
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#777777] font-light max-w-2xl">
                {selectedCategory
                  ? selectedCategory.description
                  : 'Choose an occasion to explore custom-printed framed keepsakes crafted on 300 GSM archival stock.'}
              </p>
            </div>

            <div className="hidden md:flex items-center gap-2 shrink-0 text-xs text-[#555555] bg-[#F5F3EF] border border-[#E9E5DF] px-3.5 py-2 rounded-[2px]">
              <span>9×13&quot; &amp; 13×19&quot; Frames</span>
              <span className="text-[#B69A78]">•</span>
              <span className="font-semibold text-[#171717]">From ₹{unifiedStartingPrice}</span>
            </div>
          </div>

          {/* Quick Occasion Switcher Row when viewing inside a category */}
          {selectedCategory && activeCategoriesWithDesigns.length > 1 && (
            <div className="mt-4 pt-3.5 border-t border-[#E9E5DF]/70 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {activeCategoriesWithDesigns.map((occ) => {
                const isActive = occ.id === selectedCategory.id;
                return (
                  <Link
                    key={occ.id}
                    to={`/gifts/category/${occ.slug}`}
                    className={`px-3 py-1.5 rounded-[2px] text-[11px] font-medium whitespace-nowrap border transition-colors ${
                      isActive
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-[#F5F3EF] text-[#555555] border-[#E9E5DF] hover:border-[#171717] hover:text-[#171717]'
                    }`}
                  >
                    {occ.name}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
        {/* Occasion Category Cards (shown on /gifts) */}
        {!selectedCategory && activeCategoriesWithDesigns.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {activeCategoriesWithDesigns.map((occ) => {
              const tplCount = publishedTemplatesAll.filter(
                (t) => t.categoryId === occ.id
              ).length;
              return (
                <Link
                  key={occ.id}
                  to={`/gifts/category/${occ.slug}`}
                  className="group bg-white border border-[#E9E5DF] hover:border-[#171717] rounded-xl overflow-hidden transition-all duration-300 hover:shadow-md flex flex-col"
                >
                  <div className="w-full bg-[#F8F6F2] p-4 sm:p-5 flex items-center justify-center border-b border-[#E9E5DF]/70">
                    <div className="w-full max-w-[180px] aspect-[9/13] bg-[#171717] p-[7px] shadow-[0_14px_28px_rgba(23,23,23,0.2)] transition-transform duration-500 group-hover:scale-[1.03]">
                      <div className="w-full h-full bg-white overflow-hidden">
                        <img
                          src={occ.coverImage}
                          alt={occ.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="p-3 sm:p-4 flex flex-col gap-2 w-full flex-1 justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-display text-sm sm:text-base font-bold text-[#171717] truncate">
                          {occ.name}
                        </h2>
                        <p className="text-[11px] font-medium text-[#777777] mt-0.5">
                          {tplCount} {tplCount === 1 ? 'Design' : 'Designs'} • 9×13&quot; &amp; 13×19&quot;
                        </p>
                      </div>
                      <span className="w-7 h-7 rounded-full border border-[#E9E5DF] group-hover:bg-[#171717] group-hover:border-[#171717] group-hover:text-white flex items-center justify-center text-[#555555] shrink-0 transition-colors">
                        <ArrowRight size={13} />
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#E9E5DF]/70 flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm sm:text-base font-bold text-[#171717] tabular-nums">
                          From ₹{unifiedStartingPrice}
                        </span>
                        <span className="text-[11px] text-[#999999] line-through tabular-nums">
                          ₹499
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-[#777777]">Customisable</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Selected Occasion Gift Cards Grid */}
        {selectedCategory && (
          <div>
            {visibleTemplates.length === 0 ? (
              <div className="p-10 text-center bg-white border border-[#E9E5DF] rounded-xl space-y-3">
                <p className="text-sm font-medium text-[#171717]">
                  New designs for this occasion are arriving soon.
                </p>
                <Link
                  to="/gifts"
                  className="inline-block px-5 py-2.5 bg-[#171717] text-white text-xs font-medium uppercase tracking-wider rounded-[2px]"
                >
                  Back to All Occasions
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {visibleTemplates.map((tpl) => {
                  const price = unifiedStartingPrice;
                  const comparePrice = tpl.baseSellingPrice > price ? tpl.baseSellingPrice : 499;
                  return (
                    <div
                      key={tpl.id}
                      className="group flex flex-col border border-[#E9E5DF] hover:border-[#171717] bg-white rounded-xl overflow-hidden transition-all duration-300 hover:shadow-md"
                    >
                      <Link
                        to={`/gift/${tpl.slug}`}
                        className="relative bg-[#F8F6F2] p-4 sm:p-5 flex items-center justify-center overflow-hidden border-b border-[#E9E5DF]/70"
                      >
                        <div className="w-full max-w-[185px] aspect-[9/13] bg-[#171717] p-[7px] shadow-[0_14px_28px_rgba(23,23,23,0.2)] transition-transform duration-500 group-hover:scale-[1.03]">
                          <div className="w-full h-full bg-white overflow-hidden">
                            <img
                              src={tpl.previewImage}
                              alt={tpl.name}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      </Link>

                      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                        <div className="space-y-1">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B69A78]">
                            {selectedCategory.name}
                          </p>
                          <h3 className="text-xs sm:text-sm font-semibold text-[#171717] leading-snug line-clamp-2">
                            {tpl.name}
                          </h3>
                        </div>

                        <div className="pt-2.5 border-t border-[#E9E5DF]/70 flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-sm sm:text-base font-bold text-[#171717] tabular-nums">
                              ₹{price}
                            </span>
                            {comparePrice > price && (
                              <span className="text-[11px] text-[#999999] line-through tabular-nums">
                                ₹{comparePrice}
                              </span>
                            )}
                          </div>
                          <Link
                            to={`/gift/${tpl.slug}`}
                            className="px-2.5 sm:px-3 py-1.5 sm:py-2 bg-[#171717] hover:bg-black text-white text-[10px] font-semibold uppercase tracking-[0.12em] rounded-[4px] inline-flex items-center gap-1 shrink-0 transition-colors"
                          >
                            <span>Personalize</span>
                            <ArrowUpRight size={12} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GiftStudioPage;
