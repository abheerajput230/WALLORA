import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useGiftStudio } from '@/utils/giftStudioStore';

const GiftStudioPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { categories, templates } = useGiftStudio();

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
    <div className="bg-[#FFFFFF] text-[#171717] min-h-[75vh]">
      {/* Compact Header (reduced height ~35-40%) */}
      <div className="bg-[#F5F3EF] border-b border-[#E9E5DF] py-7 lg:py-9">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-2">
          {selectedCategory && (
            <Link
              to="/gifts"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#777777] hover:text-[#171717]"
            >
              <ArrowLeft size={14} />
              <span>All Occasions</span>
            </Link>
          )}
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#171717]">
            {selectedCategory ? selectedCategory.name : 'WALLORA Gift Studio'}
          </h1>
          <p className="text-sm text-[#777777] font-light max-w-xl">
            {selectedCategory
              ? selectedCategory.description
              : 'Personalized framed gifts for birthdays, anniversaries, weddings, and special moments.'}
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-10 space-y-10">
        {/* Compact Occasion Category Tiles (hides 0-design categories) */}
        {!selectedCategory && activeCategoriesWithDesigns.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#171717]">Browse by Occasion</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
              {activeCategoriesWithDesigns.map((occ) => {
                const tplCount = publishedTemplatesAll.filter(
                  (t) => t.categoryId === occ.id
                ).length;
                return (
                  <Link
                    key={occ.id}
                    to={`/gifts/category/${occ.slug}`}
                    className="group relative aspect-[4/3] bg-[#F5F3EF] overflow-hidden rounded-[2px] border border-[#E9E5DF]"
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
                          'linear-gradient(180deg, rgba(23,23,23,0) 36%, rgba(23,23,23,0.82) 100%)',
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#E9E5DF] block">
                        {tplCount} {tplCount === 1 ? 'Design' : 'Designs'}
                      </span>
                      <h3 className="text-sm font-semibold leading-snug">{occ.name}</h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Personalized Gifts Grid */}
        <div className="space-y-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#171717]">
              {selectedCategory ? selectedCategory.name : 'Personalized Gifts'}
            </h2>
            <p className="text-xs sm:text-sm text-[#777777] font-light mt-1">
              Choose a design and make it yours.
            </p>
          </div>

          {visibleTemplates.length === 0 ? (
            <div className="p-10 text-center bg-[#F5F3EF] border border-[#E9E5DF] rounded-[2px] space-y-3">
              <p className="text-sm font-medium text-[#171717]">
                New designs for this occasion are arriving soon.
              </p>
              <Link
                to="/gifts"
                className="inline-block px-5 py-2.5 bg-[#171717] text-white text-xs font-medium uppercase tracking-wider rounded-[2px]"
              >
                Explore Gift Studio
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {visibleTemplates.map((tpl) => {
                const occ = categories.find((c) => c.id === tpl.categoryId);
                const price =
                  tpl.discountedPrice > 0 && tpl.discountedPrice < tpl.baseSellingPrice
                    ? tpl.discountedPrice
                    : tpl.baseSellingPrice;
                return (
                  <div
                    key={tpl.id}
                    className="group flex flex-col border border-[#E9E5DF] bg-white rounded-[2px] overflow-hidden"
                  >
                    <Link
                      to={`/gift/${tpl.slug}`}
                      className="relative aspect-[4/5] bg-[#F5F3EF] p-5 flex items-center justify-center overflow-hidden"
                    >
                      <div className="w-full h-full bg-[#171717] p-[7px] shadow-[0_12px_24px_rgba(23,23,23,0.18)]">
                        <div className="w-full h-full bg-white overflow-hidden">
                          <img
                            src={tpl.previewImage}
                            alt={tpl.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        </div>
                      </div>
                    </Link>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#B69A78]">
                          {occ?.name || 'Personalized Gift'}
                        </p>
                        <h3 className="text-sm font-medium text-[#171717] leading-snug line-clamp-2">
                          {tpl.name}
                        </h3>
                      </div>

                      <div className="pt-3 border-t border-[#E9E5DF] flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-base font-semibold text-[#171717] tabular-nums">
                            From ₹{price}
                          </span>
                          {tpl.baseSellingPrice > price && (
                            <span className="text-xs text-[#777777] line-through tabular-nums">
                              ₹{tpl.baseSellingPrice}
                            </span>
                          )}
                        </div>
                        <Link
                          to={`/gift/${tpl.slug}`}
                          className="px-3.5 py-2 bg-[#171717] hover:bg-black text-white text-[10px] font-medium uppercase tracking-[0.14em] rounded-[2px] inline-flex items-center gap-1 shrink-0"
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
      </div>
    </div>
  );
};

export default GiftStudioPage;
