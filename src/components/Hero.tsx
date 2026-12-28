import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { getRawProducts } from '@/data/rawPosters';
import { useGiftStudio } from '@/utils/giftStudioStore';
import RealisticFrame from '@/components/RealisticFrame';

const HERO_GIFT_OCCASIONS = [
  { categoryId: 'occ-birthday', shortLabel: 'Birthday', slug: 'birthday-gifts' },
  { categoryId: 'occ-anniversary', shortLabel: 'Anniversary', slug: 'anniversary-gifts' },
  { categoryId: 'occ-couple', shortLabel: 'Couple', slug: 'couple-gifts' },
  { categoryId: 'occ-fathers-day', shortLabel: 'Papa & Father', slug: 'fathers-day-gifts' },
  { categoryId: 'occ-family', shortLabel: 'Family', slug: 'family-gifts' },
  { categoryId: 'occ-baby-welcome', shortLabel: 'Baby', slug: 'baby-welcome-gifts' },
] as const;

const Hero = () => {
  const assetCatalog = useMemo(() => getRawProducts(), []);
  const { categories, templates } = useGiftStudio();

  const giftShowcaseItems = useMemo(() => {
    const published = templates.filter((t) => t.published && t.active);
    return HERO_GIFT_OCCASIONS.map((occ) => {
      const cat = categories.find((c) => c.id === occ.categoryId);
      const firstTpl = published.find((t) => t.categoryId === occ.categoryId);
      return {
        categoryId: occ.categoryId,
        shortLabel: occ.shortLabel,
        categoryName: cat?.name || `${occ.shortLabel} Gifts`,
        categorySlug: cat?.slug || occ.slug,
        template: firstTpl,
      };
    }).filter((entry) => Boolean(entry.template));
  }, [categories, templates]);

  const [activeIdx, setActiveIdx] = useState(0);
  const current = giftShowcaseItems[activeIdx] || giftShowcaseItems[0];
  const companion =
    giftShowcaseItems[(activeIdx + 1) % Math.max(1, giftShowcaseItems.length)];

  return (
    <section className="bg-[#F5F3EF] border-b border-[#E9E5DF] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Typography Column */}
          <div className="lg:col-span-5 space-y-6 lg:pr-4 order-2 lg:order-1">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#777777]">
              <span className="w-6 h-[1px] bg-[#B69A78]" />
              <span>Turn Your Walls Into Art</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[66px] font-semibold tracking-[-0.03em] leading-[1.03] text-[#171717]">
              Your Walls.
              <br />
              Your Story.
            </h1>

            <p className="text-sm sm:text-base text-[#555555] font-light max-w-md leading-relaxed">
              Curated A4 framed art and personalized keepsake gifts for birthdays, anniversaries, couples, families, babies, and dads — ready in 9 × 13&quot; profiles.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/gifts"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
              >
                <span>Explore Gift Frames</span>
                <ArrowRight size={14} />
              </Link>

              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white border border-[#D8D3CA] hover:border-[#171717] text-[#171717] text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors"
              >
                <span>All {assetCatalog.length} A4 Frames</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>

            {/* Quiet Size Strip */}
            <div className="pt-5 border-t border-[#E4DFD6] flex flex-wrap items-center justify-between gap-4 text-[#171717]">
              <div>
                <p className="text-xs font-semibold tracking-tight">
                  9 × 13&quot; Frame • Poster: A4 (8 × 12 in)
                </p>
                <p className="text-[11px] text-[#777777] mt-0.5">
                  Acrylic from ₹199 • Clear Glass from ₹249
                </p>
              </div>
              <span className="text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 bg-white border border-[#E4DFD6] text-[#777777]">
                300 GSM Archival Prints
              </span>
            </div>
          </div>

          {/* Right: Live Framed Showcase of 6 Occasion Categories */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="bg-[#FAF8F4] border border-[#E4DFD6] rounded-[2px] p-5 sm:p-8 space-y-6">
              {/* Highlighted Active & Companion Framed Keepsakes */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                {current?.template && (
                  <div className="sm:col-span-7 flex justify-center">
                    <Link
                      to={`/gift/${current.template.slug}`}
                      className="w-full max-w-[260px] block group"
                    >
                      <RealisticFrame
                        imageSrc={current.template.previewImage}
                        alt={current.template.name}
                        frameColor="black"
                        aspectRatio="aspect-[9/13]"
                        className="w-full transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </Link>
                  </div>
                )}

                {companion?.template && companion.template.id !== current?.template?.id && (
                  <div className="hidden sm:flex sm:col-span-5 flex-col items-center justify-center space-y-2">
                    <Link
                      to={`/gift/${companion.template.slug}`}
                      className="w-full max-w-[185px] block opacity-95 hover:opacity-100 transition-opacity"
                    >
                      <RealisticFrame
                        imageSrc={companion.template.previewImage}
                        alt={companion.template.name}
                        frameColor="wood"
                        aspectRatio="aspect-[9/13]"
                        className="w-full"
                      />
                    </Link>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#777777]">
                      Next: {companion.shortLabel}
                    </span>
                  </div>
                )}
              </div>

              {/* Active Frame Caption & Direct Action */}
              {current?.template && (
                <div className="pt-4 border-t border-[#E4DFD6] flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#B69A78] font-semibold">
                      {current.categoryName}
                    </p>
                    <p className="text-sm font-medium text-[#171717] truncate">
                      {current.template.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/gifts/category/${current.categorySlug}`}
                      className="px-3 py-1.5 bg-white border border-[#D8D3CA] hover:border-[#171717] text-[10px] font-medium uppercase tracking-[0.14em] text-[#171717] rounded-[2px]"
                    >
                      View All {current.shortLabel}
                    </Link>
                    <Link
                      to={`/gift/${current.template.slug}`}
                      className="px-3.5 py-1.5 bg-[#171717] hover:bg-black text-white text-[10px] font-medium uppercase tracking-[0.14em] rounded-[2px]"
                    >
                      Personalize →
                    </Link>
                  </div>
                </div>
              )}

              {/* 1 Framed Preview From Each Occasion (Birthday, Anniversary, Couple, Papa, Family, Baby) */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-2">
                {giftShowcaseItems.map((entry, idx) => {
                  const active = idx === activeIdx;
                  const tpl = entry.template!;
                  return (
                    <button
                      key={entry.categoryId}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`group text-left p-1.5 rounded-[2px] border transition-colors ${
                        active
                          ? 'bg-white border-[#171717]'
                          : 'bg-[#F5F3EF]/70 border-[#E4DFD6] hover:border-[#171717]'
                      }`}
                    >
                      <div className="aspect-[9/13] bg-[#171717] p-[3px] overflow-hidden mb-1.5">
                        <img
                          src={tpl.previewImage}
                          alt={entry.categoryName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p
                        className={`text-[10px] font-medium truncate text-center ${
                          active ? 'text-[#171717]' : 'text-[#555555]'
                        }`}
                      >
                        {entry.shortLabel}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
