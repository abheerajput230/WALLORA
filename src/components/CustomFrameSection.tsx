import React, { useState, useMemo, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { Upload, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import FrameAssetMockup from '@/components/FrameAssetMockup';
import {
  WALLORA_FRAME_DESIGNS,
  getFrameDesignById,
  type FrameDesignId,
} from '@/data/frameDesigns';

type MeasureUnit = 'cm' | 'in';

const CUSTOM_FINISHES = [
  { name: 'Matte Black', hex: '#171717' },
  { name: 'Dark Walnut', hex: '#3B2316' },
  { name: 'Natural Oak', hex: '#A6784B' },
  { name: 'Brushed Brass', hex: '#B69A78' },
  { name: 'Studio White', hex: '#F5F3EF' },
];

export const CustomFrameSection: React.FC = () => {
  const { addItem } = useCart();

  const [unit, setUnit] = useState<MeasureUnit>('cm');
  const [widthVal, setWidthVal] = useState<number>(30);
  const [heightVal, setHeightVal] = useState<number>(40);
  const [selectedColor, setSelectedColor] = useState(CUSTOM_FINISHES[0]);
  const [selectedDesignId, setSelectedDesignId] = useState<FrameDesignId>('classic-borderless');
  const [uploadedPreview, setUploadedPreview] = useState<string>(
    'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=900&auto=format&fit=crop&q=80'
  );
  const [uploadName, setUploadName] = useState<string>('Custom Frame Preview');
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

  const widthCm = unit === 'in' ? widthVal * 2.54 : widthVal;
  const heightCm = unit === 'in' ? heightVal * 2.54 : heightVal;
  const clampedW = Math.min(150, Math.max(10, Number(widthCm) || 20));
  const clampedH = Math.min(180, Math.max(10, Number(heightCm) || 30));

  const selectedDesign = getFrameDesignById(selectedDesignId);

  const estimatedPrice = useMemo(() => {
    const areaSqCm = clampedW * clampedH;
    const base = 180 + areaSqCm * 0.24;
    return Math.round((base + selectedDesign.premiumAddon) / 10) * 10;
  }, [clampedW, clampedH, selectedDesign.premiumAddon]);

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
        subcategory: selectedDesign.shortName,
        tags: [sizeLabel, selectedColor.name, selectedDesign.shortName],
        image: uploadedPreview.startsWith('data:')
          ? 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=500&auto=format&fit=crop&q=80'
          : uploadedPreview,
        description: `Custom made-to-measure frame (${sizeLabel}) in ${selectedColor.name}.`,
        paperQuality: `Solid Hardwood • ${selectedDesign.shortName}`,
        rating: 5.0,
        reviews: 95,
      },
      sizeLabel,
      true,
      selectedColor.name,
      1,
      estimatedPrice,
      selectedDesign.shortName
    );
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);
  };

  return (
    <section id="custom-frames" className="py-20 lg:py-28 bg-[#FFFFFF] border-b border-[#E9E5DF]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Clean Apple-Style Frame Preview Stage */}
          <div className="lg:col-span-6 bg-[#F5F3EF] aspect-[4/4] sm:aspect-[5/4] flex flex-col items-center justify-center p-8 sm:p-14 relative rounded-[2px]">
            <span className="absolute top-4 left-4 text-[10px] font-medium uppercase tracking-[0.2em] text-[#777777]">
              {widthVal} × {heightVal} {unit}
            </span>

            {selectedColor.name === 'Matte Black' ? (
              <div
                className="transition-all duration-300"
                style={{
                  width: `${Math.min(310, Math.max(140, 250 * (clampedW / Math.max(clampedW, clampedH))))}px`,
                  height: `${Math.min(340, Math.max(140, 270 * (clampedH / Math.max(clampedW, clampedH))))}px`,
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
                className="transition-all duration-300 shadow-[0_18px_40px_rgba(23,23,23,0.14)]"
                style={{
                  width: `${Math.min(310, Math.max(140, 250 * (clampedW / Math.max(clampedW, clampedH))))}px`,
                  height: `${Math.min(340, Math.max(140, 270 * (clampedH / Math.max(clampedW, clampedH))))}px`,
                  padding: '13px',
                  backgroundColor: selectedColor.hex,
                  border: '1px solid rgba(0,0,0,0.12)',
                }}
              >
                <div
                  className="w-full h-full overflow-hidden transition-all duration-200"
                  style={{
                    backgroundColor: selectedDesign.hasWhitePati ? '#FFFFFF' : '#171717',
                    padding:
                      selectedDesign.id === 'white-pati-museum'
                        ? '22px'
                        : selectedDesign.hasWhitePati
                        ? '14px'
                        : '0px',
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
          </div>

          {/* Right: Focused 3-Step Configurator */}
          <div className="lg:col-span-6 max-w-lg space-y-8">
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
                Custom Framing Studio
              </p>
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#171717]">
                Make It Personal.
              </h2>
              <p className="text-sm sm:text-base text-[#777777] font-light leading-relaxed">
                Turn your favourite photographs into timeless framed memories.
              </p>
            </div>

            {/* Step 1: Upload Image */}
            <div>
              <label
                htmlFor="home-custom-upload"
                className="cursor-pointer inline-flex items-center gap-2.5 px-5 py-3 border border-[#171717] text-xs font-medium uppercase tracking-[0.16em] text-[#171717] hover:bg-[#171717] hover:text-white rounded-[2px] transition-colors"
              >
                <Upload size={14} strokeWidth={1.6} />
                <span>Upload Your Photograph</span>
              </label>
              <input
                id="home-custom-upload"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {/* Step 2: Frame Size */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                  Frame Dimensions
                </span>
                <div className="inline-flex border border-[#E9E5DF] rounded-[2px]">
                  {(['cm', 'in'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => handleUnitChange(u)}
                      className={`px-3 py-1 text-[11px] font-medium uppercase transition-colors ${
                        unit === u ? 'bg-[#171717] text-white' : 'text-[#777777] hover:text-[#171717]'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="border-b border-[#E9E5DF] pb-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-[#777777] block">
                    Width ({unit})
                  </span>
                  <input
                    type="number"
                    min={unit === 'cm' ? 10 : 4}
                    max={unit === 'cm' ? 150 : 60}
                    step={unit === 'cm' ? 1 : 0.5}
                    value={widthVal}
                    onChange={(e) => setWidthVal(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-transparent text-base font-medium text-[#171717] focus:outline-none pt-0.5"
                  />
                </div>
                <div className="border-b border-[#E9E5DF] pb-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-[#777777] block">
                    Height ({unit})
                  </span>
                  <input
                    type="number"
                    min={unit === 'cm' ? 10 : 4}
                    max={unit === 'cm' ? 180 : 72}
                    step={unit === 'cm' ? 1 : 0.5}
                    value={heightVal}
                    onChange={(e) => setHeightVal(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-transparent text-base font-medium text-[#171717] focus:outline-none pt-0.5"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Finish + Mat Style */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                  Finish — {selectedColor.name}
                </span>
                <div className="flex items-center gap-2.5">
                  {CUSTOM_FINISHES.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      title={c.name}
                      className={`w-6 h-6 rounded-full border border-black/15 transition-transform ${
                        selectedColor.name === c.name
                          ? 'ring-2 ring-[#171717] ring-offset-2 scale-105'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* White Pati / Frame Design Style Selector temporarily hidden
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {WALLORA_FRAME_DESIGNS.map((design) => {
                  const active = selectedDesign.id === design.id;
                  return (
                    <button
                      key={design.id}
                      type="button"
                      onClick={() => setSelectedDesignId(design.id)}
                      className={`px-3 py-2 border text-left rounded-[2px] transition-colors ${
                        active
                          ? 'border-[#171717] bg-[#171717] text-white'
                          : 'border-[#E9E5DF] bg-[#F5F3EF]/60 text-[#171717] hover:border-[#171717]'
                      }`}
                    >
                      <p className="text-[11px] font-medium truncate">{design.shortName}</p>
                      <p className={`text-[10px] ${active ? 'text-[#E9E5DF]' : 'text-[#777777]'}`}>
                        {design.hasWhitePati ? `+₹${design.premiumAddon}` : 'Standard'}
                      </p>
                    </button>
                  );
                })}
              </div>
              */}
            </div>

            {/* Price & CTAs */}
            <div className="pt-6 border-t border-[#E9E5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#777777] block">
                  Estimated Total
                </span>
                <span className="text-2xl font-semibold text-[#171717]">₹{estimatedPrice}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleAddCustomFrame}
                  className="px-6 py-3.5 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.16em] rounded-[2px] inline-flex items-center gap-2 transition-colors"
                >
                  {addedToast && <Check size={14} />}
                  <span>{addedToast ? 'Added to Bag' : 'Add to Cart'}</span>
                </button>

                <Link
                  to="/custom-frame"
                  className="px-5 py-3.5 border border-[#E9E5DF] hover:border-[#171717] text-[#171717] text-xs font-medium uppercase tracking-[0.16em] rounded-[2px] transition-colors"
                >
                  Create Your Custom Frame
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomFrameSection;
