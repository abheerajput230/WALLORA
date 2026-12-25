import React, { useState, useMemo, type ChangeEvent } from 'react';
import { Upload, ShoppingBag, Check, Ruler } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { FRAME_OPTIONS } from '@/data/products';
import FrameAssetMockup from '@/components/FrameAssetMockup';
import {
  WALLORA_FRAME_DESIGNS,
  getFrameDesignById,
  type FrameDesignId,
} from '@/data/frameDesigns';

type MeasureUnit = 'cm' | 'in';

const MATERIAL_OPTIONS = [
  { id: 'teak', label: 'Solid Teak Wood', multiplier: 1.25, desc: 'Hand-finished hardwood' },
  { id: 'engineered', label: 'Engineered Matte Wood', multiplier: 1.0, desc: 'Lightweight & warp-proof' },
  { id: 'aluminum', label: 'Anodized Aluminum', multiplier: 1.35, desc: 'Ultra-slim metallic edge' },
] as const;

const CUSTOM_COLORS = [
  { name: 'Dark Chocolate', hex: '#3B2316' },
  { name: 'Matte Black', hex: '#161616' },
  { name: 'Warm Oak', hex: '#A6784B' },
  { name: 'Champagne Gold', hex: '#C69749' },
  { name: 'Ivory White', hex: '#F5F1E8' },
];

export const CustomFrameSection: React.FC = () => {
  const { addItem } = useCart();

  const [unit, setUnit] = useState<MeasureUnit>('cm');
  const [widthVal, setWidthVal] = useState<number>(30);
  const [heightVal, setHeightVal] = useState<number>(40);
  const [selectedColor, setSelectedColor] = useState(CUSTOM_COLORS[0]);
  const [selectedMaterial, setSelectedMaterial] = useState<(typeof MATERIAL_OPTIONS)[number]>(
    MATERIAL_OPTIONS[0]
  );
  const [selectedDesignId, setSelectedDesignId] = useState<FrameDesignId>('classic-borderless');
  const [uploadedPreview, setUploadedPreview] = useState<string>(
    'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=800&auto=format&fit=crop&q=80'
  );
  const [uploadName, setUploadName] = useState<string>('Default Architectural Artwork');
  const [addedToast, setAddedToast] = useState(false);

  const handleUnitChange = (nextUnit: MeasureUnit) => {
    if (nextUnit === unit) return;
    if (nextUnit === 'in') {
      setWidthVal(Number((widthVal / 2.54).toFixed(1)));
      setHeightVal(Number((heightVal / 2.54).toFixed(1)));
    } else {
      setWidthVal(Math.round(widthVal * 2.54));
      setHeightVal(Math.round(heightVal * 2.54));
    }
    setUnit(nextUnit);
  };

  // Convert safely to cm for pricing and proportion preview
  const widthCm = unit === 'in' ? widthVal * 2.54 : widthVal;
  const heightCm = unit === 'in' ? heightVal * 2.54 : heightVal;

  const clampedW = Math.min(150, Math.max(10, Number(widthCm) || 20));
  const clampedH = Math.min(180, Math.max(10, Number(heightCm) || 30));

  const selectedDesign = getFrameDesignById(selectedDesignId);

  const estimatedPrice = useMemo(() => {
    const areaSqCm = clampedW * clampedH;
    const base = 180 + areaSqCm * 0.24;
    const patiAdd = selectedDesign.premiumAddon;
    return Math.round((base * selectedMaterial.multiplier + patiAdd) / 10) * 10;
  }, [clampedW, clampedH, selectedMaterial, selectedDesign.premiumAddon]);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreview(reader.result);
        setUploadName(file.name.replace(/\.[^.]+$/, ''));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddCustomFrame = () => {
    const sizeLabel = `${widthVal} × ${heightVal} ${unit}`;
    addItem(
      {
        id: `custom-${selectedColor.name.toLowerCase().replace(/\s+/g, '-')}-${widthVal}x${heightVal}${unit}`,
        title: `Custom Framed Print (${sizeLabel})`,
        slug: 'custom-frames',
        category: 'Custom Photo Frames',
        subcategory: selectedMaterial.label,
        tags: [sizeLabel, selectedColor.name, selectedMaterial.label],
        image: uploadedPreview.startsWith('data:')
          ? 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=500&auto=format&fit=crop&q=80'
          : uploadedPreview,
        description: `Custom made-to-measure frame (${sizeLabel}) in ${selectedColor.name} ${selectedMaterial.label}.`,
        paperQuality: `${selectedMaterial.label} • Shatterproof Acrylic`,
        rating: 5.0,
        reviews: 95,
      },
      sizeLabel,
      true,
      selectedColor.name,
      1,
      estimatedPrice,
      `${selectedMaterial.label} • ${selectedDesign.shortName}`
    );
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  return (
    <section
      id="custom-frames"
      className="py-20 bg-[#F3EDE3] border-y border-[#E5DCCD]"
    >
      <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
        <div className="max-w-2xl mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#A87B34] mb-2">
            <Ruler size={14} /> Made-to-Measure Craftsmanship
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1810] tracking-tight">
            Custom Sized Photo Frames
          </h2>
          <p className="text-sm text-[#6E5E50] mt-2 leading-relaxed">
            Have an heirloom painting, panoramic travel print, or bespoke photograph? Specify exact width and height, select your moulding finish, and preview your image inside the frame.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-[#FAF7F2] border border-[#E5DCCD] p-6 sm:p-10">
          {/* Left: Live Proportional Frame Mockup */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center bg-[#EFE8DC] border border-[#E2D8C8] p-8 sm:p-10 min-h-[380px] relative">
            <div className="absolute top-3 left-3 z-10 text-[11px] font-semibold text-[#5C4938] bg-[#FAF7F2]/90 px-2.5 py-1 border border-[#E2D8C8]">
              Live Proportion: {widthVal} × {heightVal} {unit}
            </div>
            <div
              className={`absolute top-3 right-3 z-10 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 ${
                selectedDesign.hasWhitePati
                  ? 'bg-[#C69749] text-[#2A1810]'
                  : 'bg-[#2A1810] text-[#FAF7F2]'
              }`}
            >
              {selectedDesign.tierLabel}
            </div>

            {selectedColor.name === 'Matte Black' ? (
              <div
                className="transition-all duration-300"
                style={{
                  width: `${Math.min(280, Math.max(130, 220 * (clampedW / Math.max(clampedW, clampedH))))}px`,
                  height: `${Math.min(310, Math.max(130, 240 * (clampedH / Math.max(clampedW, clampedH))))}px`,
                }}
              >
                <FrameAssetMockup
                  designId={selectedDesign.id}
                  imageSrc={uploadedPreview}
                  alt={uploadName}
                  orientation={clampedW > clampedH ? 'landscape' : 'portrait'}
                  className="w-full h-full"
                />
              </div>
            ) : (
              <div
                className="transition-all duration-300 shadow-[12px_20px_36px_rgba(30,16,8,0.28)]"
                style={{
                  width: `${Math.min(280, Math.max(130, 220 * (clampedW / Math.max(clampedW, clampedH))))}px`,
                  height: `${Math.min(310, Math.max(130, 240 * (clampedH / Math.max(clampedW, clampedH))))}px`,
                  padding: '14px',
                  backgroundColor: selectedColor.hex,
                  border: '1px solid rgba(0,0,0,0.18)',
                }}
              >
                <div
                  className="w-full h-full transition-all duration-200 overflow-hidden"
                  style={{
                    backgroundColor: selectedDesign.hasWhitePati ? '#FAF7F2' : '#1A1A1A',
                    padding:
                      selectedDesign.id === 'white-pati-museum'
                        ? '20px'
                        : selectedDesign.hasWhitePati
                        ? '13px'
                        : '0px',
                    boxShadow: 'inset 1px 1px 4px rgba(0,0,0,0.4)',
                  }}
                >
                  <img
                    src={uploadedPreview}
                    alt={uploadName}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            <p className="text-[11px] text-[#6E5E50] mt-5">
              {selectedColor.name} • {selectedDesign.shortName} • {selectedMaterial.label} •{' '}
              {FRAME_OPTIONS[0] ? 'Shatterproof Acrylic' : ''}
            </p>
          </div>

          {/* Right: Custom Builder Controls */}
          <div className="lg:col-span-6 space-y-6">
            {/* Dimensions + Unit Toggle */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#2A1810]">
                  1. Exact Dimensions
                </label>
                <div className="inline-flex border border-[#D8CBB8] bg-white">
                  {(['cm', 'in'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => handleUnitChange(u)}
                      className={`px-3 py-1 text-xs font-semibold transition-colors ${
                        unit === u ? 'bg-[#2A1810] text-white' : 'text-[#5C4938] hover:bg-[#F3EDE3]'
                      }`}
                    >
                      {u === 'cm' ? 'cm' : 'inches'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[11px] text-[#6E5E50] block mb-1">Width ({unit})</span>
                  <input
                    type="number"
                    min={unit === 'cm' ? 10 : 4}
                    max={unit === 'cm' ? 150 : 60}
                    step={unit === 'cm' ? 1 : 0.5}
                    value={widthVal}
                    onChange={(e) => setWidthVal(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB8] text-sm font-semibold text-[#2A1810] focus:outline-none focus:border-[#2A1810]"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-[#6E5E50] block mb-1">Height ({unit})</span>
                  <input
                    type="number"
                    min={unit === 'cm' ? 10 : 4}
                    max={unit === 'cm' ? 180 : 72}
                    step={unit === 'cm' ? 1 : 0.5}
                    value={heightVal}
                    onChange={(e) => setHeightVal(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB8] text-sm font-semibold text-[#2A1810] focus:outline-none focus:border-[#2A1810]"
                  />
                </div>
              </div>
            </div>

            {/* Frame Color */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#2A1810] block mb-2">
                2. Frame Color — <span className="text-[#A87B34]">{selectedColor.name}</span>
              </label>
              <div className="flex flex-wrap gap-2.5">
                {CUSTOM_COLORS.map((color) => {
                  const active = selectedColor.name === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-2 border text-xs font-medium flex items-center gap-2 transition-all ${
                        active
                          ? 'border-[#2A1810] bg-white shadow-sm font-semibold'
                          : 'border-[#DDD2C2] bg-[#F3EDE3]/60 hover:border-[#A87B34]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frame Material */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#2A1810] block mb-2">
                3. Frame Material
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {MATERIAL_OPTIONS.map((mat) => {
                  const active = selectedMaterial.id === mat.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => setSelectedMaterial(mat)}
                      className={`p-3 border text-left transition-all ${
                        active
                          ? 'border-[#2A1810] bg-[#2A1810] text-white'
                          : 'border-[#DDD2C2] bg-white text-[#2A1810] hover:border-[#A87B34]'
                      }`}
                    >
                      <p className="text-xs font-semibold">{mat.label}</p>
                      <p className={`text-[10px] mt-0.5 ${active ? 'text-[#DFB871]' : 'text-[#6E5E50]'}`}>
                        {mat.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frame Design Style (Normal vs White Pati Premium) */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#2A1810] block mb-2">
                4. Frame Design &amp; Border —{' '}
                <span className="text-[#A87B34]">{selectedDesign.tierLabel}</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {WALLORA_FRAME_DESIGNS.map((design) => {
                  const active = selectedDesign.id === design.id;
                  return (
                    <button
                      key={design.id}
                      type="button"
                      onClick={() => setSelectedDesignId(design.id)}
                      className={`p-2.5 border text-left flex items-center gap-2.5 transition-all ${
                        active
                          ? 'border-[#2A1810] bg-[#2A1810] text-white'
                          : 'border-[#DDD2C2] bg-white text-[#2A1810] hover:border-[#A87B34]'
                      }`}
                    >
                      <img
                        src={design.image}
                        alt={design.shortName}
                        className="w-9 h-11 object-contain bg-white border border-black/15 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{design.shortName}</p>
                        <p
                          className={`text-[10px] font-semibold mt-0.5 ${
                            design.hasWhitePati
                              ? active
                                ? 'text-[#DFB871]'
                                : 'text-[#A87B34]'
                              : active
                              ? 'text-[#E5DCCD]'
                              : 'text-[#6E5E50]'
                          }`}
                        >
                          {design.hasWhitePati
                            ? `Premium (+₹${design.premiumAddon})`
                            : 'Normal (No Pati)'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Upload Your Image */}
            <div className="pt-1">
              <label
                htmlFor="home-custom-upload"
                className="cursor-pointer w-full px-4 py-2.5 border border-[#2A1810] bg-white hover:bg-[#F3EDE3] text-[#2A1810] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Upload size={14} />
                <span>Upload Your Image</span>
              </label>
              <input
                id="home-custom-upload"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {/* Live Price Estimate & Add to Cart */}
            <div className="pt-4 border-t border-[#E5DCCD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E5E50] block">
                  Live Price Estimate
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-[#2A1810]">
                    ₹{estimatedPrice}
                  </span>
                  <span className="text-xs text-[#6E5E50]">Incl. acrylic & backing</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddCustomFrame}
                className="px-7 py-3.5 bg-[#2A1810] hover:bg-[#3F261A] text-[#FAF7F2] text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
              >
                {addedToast ? (
                  <>
                    <Check size={15} className="text-[#DFB871]" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={15} />
                    <span>Add Custom Frame</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomFrameSection;
