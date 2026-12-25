import { Link } from 'react-router-dom';
import { Award, Layers, ShieldCheck, Ruler, ArrowRight, Sparkles } from 'lucide-react';
import { WALLORA_FRAME_SPECS } from '@/data/galleryWallCollections';

const About = () => {
  const pillars = [
    {
      icon: Award,
      title: 'Architectural Joinery',
      desc: 'Each WALLORA moulding is milled from seasoned hardwood and matte anodized profiles with mitered corners reinforced internally.',
    },
    {
      icon: Layers,
      title: 'Museum-Grade Matting',
      desc: 'Acid-free bevel mats and UV-filtered shatterproof glazing protect photographs and fine art prints from fading for decades.',
    },
    {
      icon: Ruler,
      title: 'True-to-Spec Proportions',
      desc: 'Consistent outer and inner frame specifications guarantee seamless alignment across single frames and 12-frame gallery walls.',
    },
    {
      icon: ShieldCheck,
      title: 'Impact-Tested Delivery',
      desc: 'Every frame ships with corner guards, honeycomb cushioning, and pre-installed brass hanging hardware.',
    },
  ];

  const specsList = Object.values(WALLORA_FRAME_SPECS);

  return (
    <div className="bg-[#FAF7F2] text-[#2A1810]">
      {/* Editorial Hero */}
      <section className="border-b border-[#E5DCCD] bg-[#F3EDE3]">
        <div className="container mx-auto px-4 lg:px-8 py-16 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[#A87B34] font-semibold mb-3">
              About WALLORA
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.08] mb-6">
              Turn Your Walls Into Art.
            </h1>
            <p className="text-base sm:text-lg text-[#5C4438] leading-relaxed mb-8">
              WALLORA was founded with a singular belief: the photographs, prints, and heirlooms
              you love deserve architecture—not plastic mass-market borders. From solitary desk
              portraits to expansive multi-frame living room compositions, we craft interior-grade
              frames tailored for modern Indian homes.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/shop/all"
                className="inline-flex items-center gap-2 bg-[#2A1810] text-[#FAF7F2] px-6 py-3 text-sm font-medium tracking-wide hover:bg-[#3D2518] transition-colors"
              >
                Explore Frame Collection <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/gallery-walls"
                className="inline-flex items-center gap-2 border border-[#2A1810] text-[#2A1810] px-6 py-3 text-sm font-medium tracking-wide hover:bg-[#2A1810] hover:text-[#FAF7F2] transition-colors"
              >
                Browse Gallery Walls
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Story Split */}
      <section className="container mx-auto px-4 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <div className="border border-[#E5DCCD] bg-[#F3EDE3] p-6 sm:p-10">
              <div className="aspect-[4/3] bg-[#FAF7F2] border border-[#E5DCCD] flex items-center justify-center p-8">
                <div className="grid grid-cols-3 gap-4 w-full max-w-md items-center">
                  <div className="aspect-[3/4] border-[6px] border-[#2A1810] bg-[#FAF7F2] shadow-md flex items-center justify-center">
                    <div className="w-3/4 h-3/4 bg-[#E9E0D2]" />
                  </div>
                  <div className="aspect-[2/3] border-[7px] border-[#2A1810] bg-[#FAF7F2] shadow-lg -mt-4 flex items-center justify-center">
                    <div className="w-3/4 h-3/4 bg-[#DFD2BE]" />
                  </div>
                  <div className="aspect-[3/4] border-[6px] border-[#C69749] bg-[#FAF7F2] shadow-md flex items-center justify-center">
                    <div className="w-3/4 h-3/4 bg-[#E9E0D2]" />
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.18em] text-[#7A6356] text-center">
                Studio Curated Proportions — Jaipur Framing Atelier
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A87B34] font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Craft & Philosophy
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-medium">
              Designed Like Fine Furniture For Your Walls
            </h2>
            <p className="text-[#5C4438] leading-relaxed">
              Most walls remain empty not from a lack of memories, but from uncertainty around
              sizing, spacing, and mismatched finishes. Our framing architects developed twelve
              balanced gallery wall blueprints alongside precision custom sizing so every home can
              achieve curated harmony effortlessly.
            </p>
            <p className="text-[#5C4438] leading-relaxed">
              Whether you choose Matte Black aluminum, Dark Chocolate teak, Champagne Gold, or
              Warm Oak, every frame undergoes hand-finished inspection before leaving our studio.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E5DCCD]">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#2A1810]">12</p>
                <p className="text-xs text-[#7A6356] mt-1">Signature Wall Layouts</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#2A1810]">4</p>
                <p className="text-xs text-[#7A6356] mt-1">Core Frame Proportions</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#2A1810]">100%</p>
                <p className="text-xs text-[#7A6356] mt-1">Made-to-Order Precision</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Pillars */}
      <section className="border-y border-[#E5DCCD] bg-[#F3EDE3] py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A87B34] font-semibold mb-2">
              The WALLORA Standard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium">
              Precision in Every Millimetre
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#FAF7F2] border border-[#E5DCCD] p-6 space-y-3"
                >
                  <div className="w-10 h-10 border border-[#E5DCCD] bg-[#F3EDE3] flex items-center justify-center text-[#A87B34]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-medium">{item.title}</h3>
                  <p className="text-sm text-[#5C4438] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Authoritative Frame Dimensions Reference */}
      <section className="container mx-auto px-4 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#A87B34] font-semibold mb-2">
              Reference Standards
            </p>
            <h2 className="font-display text-3xl font-medium">
              WALLORA Signature Frame Specifications
            </h2>
          </div>
          <Link
            to="/custom-frames"
            className="text-sm font-medium text-[#2A1810] underline underline-offset-4 hover:text-[#A87B34]"
          >
            Need Custom Dimensions?
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {specsList.map((spec) => (
            <div
              key={spec.id}
              className="border border-[#E5DCCD] bg-white p-6 space-y-3"
            >
              <p className="text-xs uppercase tracking-[0.18em] text-[#A87B34] font-semibold">
                WALLORA Spec
              </p>
              <h3 className="font-display text-2xl font-medium">{spec.name}</h3>
              <div className="space-y-1.5 text-sm text-[#5C4438] pt-2 border-t border-[#E5DCCD]">
                <p>
                  <span className="font-medium text-[#2A1810]">Outer:</span> {spec.outerDimensions}
                </p>
                <p>
                  <span className="font-medium text-[#2A1810]">Inner:</span> {spec.innerDimensions}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default About;
