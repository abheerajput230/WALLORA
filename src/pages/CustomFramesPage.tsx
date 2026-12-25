import CustomFrameSection from '@/components/CustomFrameSection';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { WALLORA_FRAME_SPECS } from '@/data/galleryWallCollections';

const CustomFramesPage = () => {
  return (
    <div className="bg-[#FAF7F2] min-h-screen text-[#2A1810]">
      <div className="border-b border-[#E5DCCD] bg-white py-10">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-xs text-[#6E5E50] mb-2 flex items-center gap-2">
            <Link to="/" className="hover:text-[#2A1810]">Home</Link>
            <span>/</span>
            <span className="text-[#2A1810] font-semibold">Custom Frames</span>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A87B34] block mb-1.5">
            Atelier Custom Framing
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#2A1810] tracking-tight">
            Custom Sized Photo Frames
          </h1>
          <p className="text-sm text-[#5C4938] mt-2 max-w-2xl leading-relaxed">
            Whether framing a travel panorama, wedding portrait, or original canvas print, configure exact dimensions in centimetres or inches and preview your uploaded image live.
          </p>
        </div>
      </div>

      <CustomFrameSection />

      {/* Standard WALLORA Dimensions Reference */}
      <section className="py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-5xl">
          <div className="bg-white border border-[#E5DCCD] p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#2A1810]">
                  WALLORA Standard Frame Dimensions
                </h2>
                <p className="text-xs text-[#6E5E50] mt-1">
                  Prefer one of our standard curated gallery sizes? Compare outer &amp; inner specs below.
                </p>
              </div>
              <Link
                to="/gallery-walls"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A87B34] hover:underline"
              >
                <span>View Gallery Wall Sets</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.values(WALLORA_FRAME_SPECS).map((spec) => (
                <div key={spec.id} className="p-4 bg-[#FAF7F2] border border-[#E5DCCD] space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2A1810]">
                    {spec.name}
                  </p>
                  <p className="text-xs text-[#5C4938]">Outer: {spec.outerDimensions}</p>
                  <p className="text-xs text-[#6E5E50]">Inner: {spec.innerDimensions}</p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#EFE7DA] flex flex-wrap gap-6 text-xs text-[#5C4938]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-[#A87B34]" /> Custom cuts calibrated within ±1 mm
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles size={15} className="text-[#A87B34]" /> Archival 300 GSM printing available on uploaded images
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CustomFramesPage;
