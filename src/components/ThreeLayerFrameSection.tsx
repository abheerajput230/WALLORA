import React, { useState, type ChangeEvent } from 'react';
import { Check, Upload, RotateCcw } from 'lucide-react';
import { useCart } from '@/context/CartContext';

type TriptychSizeKey = 'A4' | 'A3';
type TriptychBorderKey = 'borderless' | 'white-pati';
type TriptychGapKey = 'tight' | 'gallery';

interface TriptychPreset {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  image: string;
  splitWord?: string;
  splitSubword?: string;
  accentBg?: string;
  showTypeOverlay?: boolean;
}

const TRIPTYCH_PRESETS: TriptychPreset[] = [
  {
    id: 'porsche-911-triptych',
    title: 'Porsche 911 — Architectural Split',
    subtitle: 'German Motorsport Trio',
    category: 'Cars & Supercars',
    image:
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1800&h=900&auto=format&fit=crop&q=85',
    splitWord: 'PORSCHE',
    splitSubword: '911 TURBO',
    accentBg: 'linear-gradient(180deg, rgba(182,154,120,0.22) 0%, rgba(23,23,23,0.45) 100%)',
    showTypeOverlay: true,
  },
  {
    id: 'corvette-stingray-triptych',
    title: 'Kinetic Yellow Coupe — Horizon',
    subtitle: 'Seamless 3-Frame Panorama',
    category: 'Cars & Supercars',
    image:
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1800&h=900&auto=format&fit=crop&q=85',
    showTypeOverlay: false,
  },
  {
    id: 'ferrari-rosso-triptych',
    title: 'Rosso Corsa Studio — Triptych',
    subtitle: 'Italian Supercar Split',
    category: 'Cars & Supercars',
    image:
      'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1800&h=900&auto=format&fit=crop&q=85',
    splitWord: 'MARANELLO',
    splitSubword: 'ROSSO CORSA',
    accentBg: 'linear-gradient(180deg, rgba(23,23,23,0.38) 0%, rgba(23,23,23,0.18) 65%)',
    showTypeOverlay: true,
  },
  {
    id: 'alpine-horizon-triptych',
    title: 'Nordic Ridge — Quiet Horizon',
    subtitle: 'Minimalist Living Room Trio',
    category: 'Minimalist Wall Art',
    image:
      'https://images.unsplash.com/photo-1549887534-1541e9326642?w=1800&h=900&auto=format&fit=crop&q=85',
    showTypeOverlay: false,
  },
];

const FINISH_OPTIONS = [
  { name: 'Matte Black', frameBg: '#171717', innerEdge: '#0b0b0b', swatch: '#171717' },
  { name: 'Natural Oak', frameBg: '#9E7348', innerEdge: '#7D5732', swatch: '#A6784B' },
  { name: 'Studio White', frameBg: '#F9F8F5', innerEdge: '#E2DDD5', swatch: '#F5F3EF' },
  { name: 'Brushed Brass', frameBg: '#B69A78', innerEdge: '#8E7557', swatch: '#B69A78' },
] as const;

const SIZE_SPECS: Record<
  TriptychSizeKey,
  {
    label: string;
    eachDim: string;
    totalSpan: string;
    basePrice: number;
    comparePrice: number;
  }
> = {
  A4: {
    label: '3× A4 Set',
    eachDim: '3 × (21 × 29.7 cm)',
    totalSpan: '66 × 30 cm Wall Span',
    basePrice: 749,
    comparePrice: 1099,
  },
  A3: {
    label: '3× A3 Set',
    eachDim: '3 × (29.7 × 42 cm)',
    totalSpan: '93 × 42 cm Wall Span',
    basePrice: 1399,
    comparePrice: 1899,
  },
};

const PANEL_OFFSETS = ['0%', '-33.3333%', '-66.6667%'] as const;

export const ThreeLayerFrameSection: React.FC = () => {
  const { addItem } = useCart();

  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<TriptychSizeKey>('A3');
  const [selectedFinishIdx, setSelectedFinishIdx] = useState<number>(0);
  const [borderStyle, setBorderStyle] = useState<TriptychBorderKey>('borderless');
  const [panelGap, setPanelGap] = useState<TriptychGapKey>('tight');
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [customPhotoTitle, setCustomPhotoTitle] = useState<string>('');
  const [addedToast, setAddedToast] = useState<boolean>(false);

  const activePreset = TRIPTYCH_PRESETS[selectedPresetIdx];
  const activeFinish = FINISH_OPTIONS[selectedFinishIdx];
  const sizeInfo = SIZE_SPECS[selectedSize];

  const whitePatiAddon = borderStyle === 'white-pati' ? 250 : 0;
  const totalPrice = sizeInfo.basePrice + whitePatiAddon;
  const compareAtPrice = sizeInfo.comparePrice + whitePatiAddon;

  const displayImage = customPhoto || activePreset.image;
  const displayTitle = customPhoto
    ? `${customPhotoTitle || 'Custom Panorama'} — 3-Layer Triptych`
    : activePreset.title;
  const showOverlay = !customPhoto && activePreset.showTypeOverlay;

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomPhoto(reader.result);
        setCustomPhotoTitle(file.name.replace(/\.[^.]+$/, ''));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddTriptychSet = () => {
    const borderLabel = borderStyle === 'white-pati' ? 'White Pati Mat' : 'Borderless Split';
    const sizeLabel = `${sizeInfo.label} (${sizeInfo.eachDim})`;

    addItem(
      {
        id: `triptych-3layer-${customPhoto ? 'custom' : activePreset.id}-${selectedSize}-${activeFinish.name
          .toLowerCase()
          .replace(/\s+/g, '-')}-${borderStyle}`,
        title: `${displayTitle} (${sizeInfo.label})`,
        slug: 'multi-frame-sets',
        category: '3-Layer Triptych Frames',
        subcategory: `${borderLabel} • ${activeFinish.name}`,
        tags: ['3-Layer Triptych', selectedSize, activeFinish.name, borderLabel],
        image: customPhoto ? activePreset.image : activePreset.image,
        description: `Complete 3-panel continuous triptych set (${sizeInfo.eachDim}) in ${activeFinish.name} with ${borderLabel}.`,
        paperQuality: `300 GSM Archival Print • Solid Wood (${borderLabel})`,
        rating: 4.9,
        reviews: 128,
      },
      sizeLabel,
      true,
      activeFinish.name,
      1,
      totalPrice,
      `3-Layer Triptych • ${borderLabel}`
    );

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2600);
  };

  return (
    <section
      id="three-layer-frames"
      className="py-12 lg:py-16 bg-[#FFFFFF] border-b border-[#E9E5DF]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Live 3-Layer Wall Stage */}
          <div className="lg:col-span-7">
            <div className="relative bg-[#F5F3EF] rounded-[2px] border border-[#E9E5DF] px-4 pt-9 pb-14 sm:px-10 sm:pt-12 sm:pb-16 overflow-hidden">
              {/* Subtle warm architectural wall lighting */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 28% 18%, rgba(255,255,255,0.65) 0%, rgba(245,243,239,0) 62%)',
                }}
              />

              {/* Top minimal badge row */}
              <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#777777] mb-6 sm:mb-8">
                <span>Split 3-Panel Preview</span>
                <span>{sizeInfo.totalSpan}</span>
              </div>

              {/* Three Synchronized Portrait Frames */}
              <div
                className={`relative z-10 grid grid-cols-3 mx-auto max-w-[660px] transition-all duration-300 ${
                  panelGap === 'tight' ? 'gap-2 sm:gap-3.5' : 'gap-3.5 sm:gap-6'
                }`}
              >
                {PANEL_OFFSETS.map((offsetX, panelIdx) => (
                  <div
                    key={panelIdx}
                    className="relative aspect-[3/4] transition-all duration-300"
                    style={{
                      backgroundColor: activeFinish.frameBg,
                      padding: selectedSize === 'A3' ? '9px' : '7px',
                      boxShadow:
                        '0 14px 28px -8px rgba(23,23,23,0.22), 0 4px 10px -2px rgba(23,23,23,0.12)',
                      border: `1px solid ${activeFinish.innerEdge}`,
                    }}
                  >
                    {/* Optional White Pati Inner Passe-Partout Mat */}
                    <div
                      className="w-full h-full relative transition-all duration-300"
                      style={{
                        backgroundColor:
                          borderStyle === 'white-pati' ? '#FFFFFF' : 'transparent',
                        padding: borderStyle === 'white-pati' ? '8%' : '0px',
                        boxShadow:
                          borderStyle === 'white-pati'
                            ? 'inset 0 1px 3px rgba(0,0,0,0.16)'
                            : 'none',
                      }}
                    >
                      {/* Panel Aperture */}
                      <div className="w-full h-full overflow-hidden relative bg-[#171717]">
                        {/* 300% Wide Panoramic Layer shifted identically per panel */}
                        <div
                          className="h-full relative will-change-transform"
                          style={{
                            width: '300%',
                            maxWidth: 'none',
                            transform: `translateX(${offsetX})`,
                          }}
                        >
                          <img
                            src={displayImage}
                            alt={`${displayTitle} panel ${panelIdx + 1}`}
                            draggable={false}
                            className="w-full h-full object-cover object-center select-none block"
                          />

                          {showOverlay && (
                            <>
                              {activePreset.accentBg && (
                                <div
                                  className="absolute inset-0 pointer-events-none"
                                  style={{ background: activePreset.accentBg }}
                                />
                              )}
                              {activePreset.splitWord && (
                                <div className="absolute inset-x-0 top-[9%] sm:top-[11%] flex flex-col items-center pointer-events-none select-none px-4">
                                  <span
                                    className="font-semibold uppercase text-white/85 tracking-[0.22em] leading-none text-center whitespace-nowrap"
                                    style={{ fontSize: 'clamp(1.6rem, 6.2vw, 3.8rem)' }}
                                  >
                                    {activePreset.splitWord}
                                  </span>
                                  {activePreset.splitSubword && (
                                    <span className="mt-1.5 text-[8px] sm:text-[11px] font-medium uppercase tracking-[0.42em] text-[#F5F3EF]/85 whitespace-nowrap">
                                      {activePreset.splitSubword}
                                    </span>
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </div>

                        {/* Subtle glass reflection streak across each frame */}
                        <div
                          className="absolute inset-0 pointer-events-none opacity-25"
                          style={{
                            background:
                              'linear-gradient(125deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 42%)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Minimal Architectural Console / Credenza Horizon */}
              <div className="relative z-10 max-w-[700px] mx-auto mt-6 sm:mt-8">
                <div className="h-[10px] sm:h-[12px] bg-[#D9CEBF] border-t border-[#C7B9A5] rounded-t-[2px] shadow-[0_8px_18px_rgba(23,23,23,0.08)]" />
                <div className="h-4 sm:h-5 mx-4 bg-[#EAE4DA]/70 border-x border-[#DED6CA]" />
              </div>

              {/* Panel Guide Caption */}
              <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#777777]">
                <span>Includes Left • Center • Right matched prints &amp; frames</span>
                <span className="font-medium text-[#171717]">{activeFinish.name} Moulding</span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Copy & Minimal Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78]">
                3-Layer Frame Sets
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] leading-[1.08] text-[#171717]">
                One Story.
                <br />
                Three Connected Frames.
              </h2>
              <p className="text-sm sm:text-base text-[#777777] font-light leading-relaxed">
                Continuous panoramic triptychs precision-split across three matching frames — curated for supercars, architecture, or your own wide photograph.
              </p>
            </div>

            {/* Artwork Selector + Custom Upload */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                  Select 3-Layer Edition
                </label>
                {customPhoto && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomPhoto(null);
                      setCustomPhotoTitle('');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-[#171717] hover:text-[#B69A78] transition-colors"
                  >
                    <RotateCcw size={11} />
                    <span>Reset preset</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {TRIPTYCH_PRESETS.map((preset, idx) => {
                  const active = !customPhoto && selectedPresetIdx === idx;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setCustomPhoto(null);
                        setSelectedPresetIdx(idx);
                      }}
                      title={preset.title}
                      className={`group relative aspect-[3/2] overflow-hidden rounded-[2px] border transition-all ${
                        active
                          ? 'border-[#171717] ring-1 ring-[#171717]'
                          : 'border-[#E9E5DF] hover:border-[#171717]/60'
                      }`}
                    >
                      <img
                        src={preset.image}
                        alt={preset.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      {/* Subtle 3-slice divider hairlines in thumbnail */}
                      <div className="absolute inset-y-0 left-1/3 w-px bg-white/55 pointer-events-none" />
                      <div className="absolute inset-y-0 left-2/3 w-px bg-white/55 pointer-events-none" />
                    </button>
                  );
                })}

                <label className="aspect-[3/2] cursor-pointer rounded-[2px] border border-dashed border-[#B69A78] bg-[#F5F3EF] hover:bg-[#ECE7DF] flex flex-col items-center justify-center gap-1 text-[#171717] transition-colors col-span-4 sm:col-span-1">
                  <Upload size={13} strokeWidth={1.6} />
                  <span className="text-[10px] font-medium uppercase tracking-[0.12em]">
                    Your Pic
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              <p className="text-xs text-[#171717] font-medium truncate">{displayTitle}</p>
            </div>

            {/* Set Size Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777] block">
                Set Dimensions (Includes 3 Frames)
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(['A4', 'A3'] as TriptychSizeKey[]).map((key) => {
                  const active = selectedSize === key;
                  const info = SIZE_SPECS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedSize(key)}
                      className={`p-3 text-left rounded-[2px] border transition-colors ${
                        active
                          ? 'bg-[#171717] text-white border-[#171717]'
                          : 'bg-[#FFFFFF] text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-[0.12em]">
                          {info.label}
                        </span>
                        <span className="text-xs font-medium">
                          ₹{(info.basePrice + whitePatiAddon).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] mt-1 font-light ${
                          active ? 'text-[#E9E5DF]' : 'text-[#777777]'
                        }`}
                      >
                        {info.eachDim}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frame Spacing (Border Style with White Pati temporarily hidden) */}
            <div className="grid grid-cols-1 gap-4 pt-1">
              {/*
              <div className="space-y-2">
                <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777] block">
                  Border Style
                </label>
                <div className="grid grid-cols-2 border border-[#E9E5DF] rounded-[2px] overflow-hidden text-xs">
                  <button
                    type="button"
                    onClick={() => setBorderStyle('borderless')}
                    className={`py-2 px-2.5 font-medium transition-colors ${
                      borderStyle === 'borderless'
                        ? 'bg-[#171717] text-white'
                        : 'bg-white text-[#171717] hover:bg-[#F5F3EF]'
                    }`}
                  >
                    Edge Split
                  </button>
                  <button
                    type="button"
                    onClick={() => setBorderStyle('white-pati')}
                    className={`py-2 px-2.5 font-medium border-l border-[#E9E5DF] transition-colors ${
                      borderStyle === 'white-pati'
                        ? 'bg-[#171717] text-white'
                        : 'bg-white text-[#171717] hover:bg-[#F5F3EF]'
                    }`}
                  >
                    White Pati (+₹250)
                  </button>
                </div>
              </div>
              */}

              <div className="space-y-2">
                <label className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777] block">
                  Wall Spacing
                </label>
                <div className="grid grid-cols-2 border border-[#E9E5DF] rounded-[2px] overflow-hidden text-xs">
                  <button
                    type="button"
                    onClick={() => setPanelGap('tight')}
                    className={`py-2 px-2.5 font-medium transition-colors ${
                      panelGap === 'tight'
                        ? 'bg-[#171717] text-white'
                        : 'bg-white text-[#171717] hover:bg-[#F5F3EF]'
                    }`}
                  >
                    Tight (1.5 cm)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanelGap('gallery')}
                    className={`py-2 px-2.5 font-medium border-l border-[#E9E5DF] transition-colors ${
                      panelGap === 'gallery'
                        ? 'bg-[#171717] text-white'
                        : 'bg-white text-[#171717] hover:bg-[#F5F3EF]'
                    }`}
                  >
                    Gallery (3 cm)
                  </button>
                </div>
              </div>
            </div>

            {/* Frame Finish Swatches */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                  Frame Finish
                </span>
                <span className="text-[#171717] font-medium">{activeFinish.name}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {FINISH_OPTIONS.map((fin, idx) => {
                  const active = selectedFinishIdx === idx;
                  return (
                    <button
                      key={fin.name}
                      type="button"
                      onClick={() => setSelectedFinishIdx(idx)}
                      aria-label={fin.name}
                      title={fin.name}
                      className={`w-7 h-7 rounded-full border transition-all ${
                        active
                          ? 'ring-2 ring-[#171717] ring-offset-2 border-[#171717]'
                          : 'border-[#D5CFC6] hover:border-[#171717]'
                      }`}
                      style={{ backgroundColor: fin.swatch }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Price & Add Complete Set */}
            <div className="pt-4 border-t border-[#E9E5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#777777]">
                  Complete 3-Frame Set
                </p>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-semibold text-[#171717] tabular-nums">
                    ₹{totalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-sm text-[#777777] line-through tabular-nums">
                    ₹{compareAtPrice.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddTriptychSet}
                className="px-7 py-3.5 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px] transition-colors inline-flex items-center justify-center gap-2 shrink-0"
              >
                {addedToast ? (
                  <>
                    <Check size={14} />
                    <span>Added Set to Bag</span>
                  </>
                ) : (
                  <span>Add 3-Layer Set</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ThreeLayerFrameSection;
