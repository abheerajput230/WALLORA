import CustomFrameSection from '@/components/CustomFrameSection';
import WebsitePriceListTable from '@/components/WebsitePriceListTable';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, Layers, ArrowRight } from 'lucide-react';
import { WALLORA_FRAME_SPECS } from '@/data/galleryWallCollections';

const CustomFramesPage = () => {
  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#171717]">
      {/* Slim Architectural Header Strip */}
      <div className="border-b border-[#E9E5DF] bg-[#FAF9F6] py-5">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[#777777]">
            <Link to="/" className="hover:text-[#171717] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#171717] font-semibold">Personalised Photo Frames</span>
          </div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#B69A78] font-medium">
            300 GSM Archival Print · Optical Clear Glass · 5 Signature Sizes
          </p>
        </div>
      </div>

      {/* Hero Photo Studio Centerpiece */}
      <CustomFrameSection />

      {/* 3 Craft Pillars Bar */}
      <section className="py-10 bg-[#FAF9F6] border-b border-[#E9E5DF]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 bg-white border border-[#E9E5DF] rounded-[4px] flex items-start gap-3.5">
            <Sparkles size={18} className="text-[#B69A78] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">300 GSM Velvet Stock</h3>
              <p className="text-xs text-[#666666] mt-1 leading-relaxed">
                Your photo is colour-corrected and printed on heavyweight archival stock inside every frame.
              </p>
            </div>
          </div>
          <div className="p-5 bg-white border border-[#E9E5DF] rounded-[4px] flex items-start gap-3.5">
            <Layers size={18} className="text-[#B69A78] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">True Clear Glass Front</h3>
              <p className="text-xs text-[#666666] mt-1 leading-relaxed">
                Available in slim 0.75&quot; and bold 1&quot; engineered pine moulding profiles with ready-to-hang hardware.
              </p>
            </div>
          </div>
          <div className="p-5 bg-white border border-[#E9E5DF] rounded-[4px] flex items-start gap-3.5">
            <ShieldCheck size={18} className="text-[#B69A78] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#171717]">Transit Protected Packing</h3>
              <p className="text-xs text-[#666666] mt-1 leading-relaxed">
                Reinforced corner guards and honeycomb buffering with free replacement on rare transit damage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Official Price List + Standard Gallery Wall Dimensions */}
      <section className="py-14 lg:py-16 bg-[#FFFFFF]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <div className="xl:col-span-7">
            <WebsitePriceListTable />
          </div>

          <div className="xl:col-span-5 bg-[#FAF9F6] border border-[#E9E5DF] rounded-[4px] p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#E9E5DF] pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B69A78] font-semibold">
                  Gallery Reference
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#171717] mt-1">
                  WALLORA Frame Specs
                </h2>
              </div>
              <Link
                to="/gallery-walls"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:text-[#B69A78] transition-colors shrink-0 mt-1"
              >
                <span>Gallery Sets</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.values(WALLORA_FRAME_SPECS).map((spec) => (
                <div
                  key={spec.id}
                  className="p-3.5 bg-white border border-[#E9E5DF] rounded-[2px] space-y-1"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                    {spec.name}
                  </p>
                  <p className="text-[11px] text-[#666666]">Outer: {spec.outerDimensions}</p>
                  <p className="text-[11px] text-[#666666]">Inner: {spec.innerDimensions}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#666666]">
              <span>Looking to arrange 3 to 10 frames together?</span>
              <Link
                to="/make-your-wall"
                className="font-semibold text-[#171717] underline underline-offset-4 hover:text-[#B69A78]"
              >
                Open Make Your Wall Studio →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CustomFramesPage;
