import React, { useState, type ChangeEvent, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  Check,
  Clock,
  Sparkles,
  ImagePlus,
  Minus,
  Plus,
  MessageCircle,
  Instagram,
  Maximize2,
  RotateCcw,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { STORE_WHATSAPP_NUMBER, openInstagramOrderDM } from '@/data/products';
import FrameAssetMockup from '@/components/FrameAssetMockup';
import { BeveledFrameShell } from '@/components/RealisticFrame';
import {
  getPersonalisedSinglePrice,
  type StandardSizeKey,
  type WebsiteBorderKey,
} from '@/data/websitePriceList';

const DEFAULT_PREVIEW_IMAGE =
  'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=1000&auto=format&fit=crop&q=85';

const CUSTOM_FINISHES = [
  { name: 'Matte Black', hex: '#171717', ring: '#171717' },
  { name: 'Studio White', hex: '#FAF9F6', ring: '#D6D1C7' },
] as const;

const WALL_TONES = [
  { id: 'ivory', name: 'Warm Ivory', bg: '#F4F1EA', text: '#5E5A53' },
  { id: 'stone', name: 'Soft Stone', bg: '#EAE6DF', text: '#4B4842' },
  { id: 'sage', name: 'Minimal Sage', bg: '#E3E7E1', text: '#454D44' },
  { id: 'charcoal', name: 'Gallery Dark', bg: '#1E1E20', text: '#C8C5BE' },
] as const;

const AVAILABLE_PHOTO_SIZES: {
  id: StandardSizeKey;
  label: string;
  posterLabel: string;
  ratioClass: string;
  previewW: number;
  previewH: number;
}[] = [
    {
      id: '6×8',
      label: '6 × 8"',
      posterLabel: '5×7" Print',
      ratioClass: 'w-3.5 h-5',
      previewW: 196,
      previewH: 262,
    },
    {
      id: '7×9',
      label: '7 × 9"',
      posterLabel: '6×8" Print',
      ratioClass: 'w-4 h-5',
      previewW: 214,
      previewH: 276,
    },
    {
      id: '9×11',
      label: '9 × 11"',
      posterLabel: '8×10" Print',
      ratioClass: 'w-4 h-[22px]',
      previewW: 236,
      previewH: 288,
    },
    {
      id: '9×13',
      label: '9 × 13"',
      posterLabel: 'A4 • 8×12"',
      ratioClass: 'w-4 h-6',
      previewW: 238,
      previewH: 344,
    },
    {
      id: '13×19',
      label: '13 × 19"',
      posterLabel: 'A3 • 12×18"',
      ratioClass: 'w-[18px] h-7',
      previewW: 266,
      previewH: 386,
    },
  ];

export const CustomFrameSection: React.FC = () => {
  const { addItem } = useCart();

  const [selectedSize, setSelectedSize] = useState<StandardSizeKey>('9×13');
  const [borderWidth, setBorderWidth] = useState<WebsiteBorderKey>('0.75');
  const [selectedColor, setSelectedColor] = useState<(typeof CUSTOM_FINISHES)[number]>(
    CUSTOM_FINISHES[0]
  );
  const [wallTone, setWallTone] = useState<(typeof WALL_TONES)[number]>(WALL_TONES[0]);
  const [uploadedPreview, setUploadedPreview] = useState<string>(DEFAULT_PREVIEW_IMAGE);
  const [uploadName, setUploadName] = useState<string>('Sample Studio Print');
  const [isCustomUploaded, setIsCustomUploaded] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [addedToast, setAddedToast] = useState<boolean>(false);
  const [dmNotice, setDmNotice] = useState<string>('');

  const activeSizeMeta =
    AVAILABLE_PHOTO_SIZES.find((s) => s.id === selectedSize) || AVAILABLE_PHOTO_SIZES[3];
  const unitPrice = getPersonalisedSinglePrice(selectedSize, borderWidth);
  const totalPrice = unitPrice * quantity;

  const processFile = (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreview(reader.result);
        setUploadName(file.name.replace(/\.[^.]+$/, ''));
        setIsCustomUploaded(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    processFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const handleResetSample = () => {
    setUploadedPreview(DEFAULT_PREVIEW_IMAGE);
    setUploadName('Sample Studio Print');
    setIsCustomUploaded(false);
  };

  const handleAddCustomFrame = () => {
    const sizeLabel = `${activeSizeMeta.label} (${borderWidth}" • Clear Glass)`;
    addItem(
      {
        id: `custom-photo-${selectedSize}-${borderWidth}-${selectedColor.name
          .toLowerCase()
          .replace(/\s+/g, '-')}-${Date.now()}`,
        title: `Personalised Photo Frame (${activeSizeMeta.label})`,
        slug: 'custom-frames',
        category: 'Personalised Photo Frames',
        subcategory: activeSizeMeta.posterLabel,
        tags: [activeSizeMeta.label, `${borderWidth}" Border`, selectedColor.name, 'Clear Glass'],
        image: uploadedPreview.startsWith('data:')
          ? DEFAULT_PREVIEW_IMAGE
          : uploadedPreview,
        description: `Personalised ${activeSizeMeta.label} frame with ${borderWidth}" moulding, Clear Glass, and your uploaded photograph printed on 300 GSM archival stock.`,
        paperQuality: `300 GSM Archival Print • Clear Glass • ${borderWidth}" Border`,
        rating: 5.0,
        reviews: 95,
      },
      sizeLabel,
      true,
      selectedColor.name,
      quantity,
      unitPrice,
      `${activeSizeMeta.posterLabel} • ${borderWidth}" Border • Clear Glass`,
      { 'Uploaded Photo': uploadName }
    );
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);
  };

  const buildCustomMsg = () => {
    const deliveryNote =
      selectedSize === '13×19'
        ? 'Delivery: ₹200 Haryana / ₹280 Other States'
        : 'Delivery: ₹80 Haryana / ₹120 Other States';
    return [
      `*WALLORA - Personalised Photo Frame Order* 🖼️✨`,
      `• *Frame Size:* ${activeSizeMeta.label} (${activeSizeMeta.posterLabel})`,
      `• *Finish & Border:* ${borderWidth}" ${selectedColor.name} Moulding`,
      `• *Front Sheet:* Clear Glass + MDF Back`,
      `• *Print Paper:* 300 GSM Archival Stock Included`,
      `• *Photo File:* ${isCustomUploaded ? `${uploadName} (will share image in chat)` : 'Custom photo (will share image in chat)'}`,
      `• *Quantity:* ${quantity} × ₹${unitPrice.toLocaleString('en-IN')}`,
      `• *Subtotal:* ₹${totalPrice.toLocaleString('en-IN')}`,
      `• *${deliveryNote}*`,
    ].join('\n');
  };

  const handleInstagramEnquiry = async () => {
    const copied = await openInstagramOrderDM(buildCustomMsg());
    setDmNotice(
      copied
        ? 'Order details copied! Paste & send directly in @bywallora Instagram DM.'
        : 'Opening @bywallora Instagram DM with your order summary.'
    );
    window.setTimeout(() => setDmNotice(''), 4500);
  };

  const handleWhatsAppEnquiry = () => {
    const msg = buildCustomMsg();
    const popup = window.open(
      `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
    if (!popup) {
      void handleInstagramEnquiry();
    }
  };

  const framePaddingPx = borderWidth === '1' ? 16 : 11;

  return (
    <section
      id="custom-frames"
      className="py-10 sm:py-14 lg:py-20 bg-[#FFFFFF] border-b border-[#E9E5DF]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Gallery Preview Stage */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className="relative rounded-[4px] border border-[#E9E5DF] overflow-hidden transition-colors duration-300"
              style={{ backgroundColor: wallTone.bg }}
            >
              {/* Top Minimal Canvas Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-black/5">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block w-1.5 h-1.5 rounded-full bg-[#B69A78]"
                    aria-hidden="true"
                  />
                  <span
                    className="text-[11px] font-medium uppercase tracking-[0.18em]"
                    style={{ color: wallTone.text }}
                  >
                    Live Preview · {activeSizeMeta.label} · {borderWidth}&quot; {selectedColor.name}
                  </span>
                </div>

                {/* Wall Background Swatches */}
                <div className="flex items-center gap-2">
                  <span
                    className="text-[10px] uppercase tracking-[0.14em] hidden sm:inline"
                    style={{ color: wallTone.text }}
                  >
                    Wall Tone:
                  </span>
                  {WALL_TONES.map((wt) => (
                    <button
                      key={wt.id}
                      type="button"
                      onClick={() => setWallTone(wt)}
                      title={wt.name}
                      className={`w-5 h-5 rounded-full border transition-transform ${wallTone.id === wt.id
                        ? 'ring-2 ring-[#B69A78] ring-offset-1 scale-110 border-black/30'
                        : 'border-black/15 opacity-80 hover:opacity-100'
                        }`}
                      style={{ backgroundColor: wt.bg }}
                    />
                  ))}
                </div>
              </div>

              {/* Center Frame Stage */}
              <div className="min-h-[380px] sm:min-h-[470px] lg:min-h-[520px] flex flex-col items-center justify-center p-6 sm:p-10 relative">
                {isDragging && (
                  <div className="absolute inset-4 border-2 border-dashed border-[#B69A78] bg-white/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-2 rounded-[4px]">
                    <Upload size={24} className="text-[#171717]" />
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]">
                      Drop photograph to preview
                    </p>
                  </div>
                )}

                <div className="relative group">
                  {selectedColor.name === 'Matte Black' ? (
                    <div
                      className="transition-all duration-300 drop-shadow-[0_24px_38px_rgba(0,0,0,0.28)]"
                      style={{
                        width: `${activeSizeMeta.previewW}px`,
                        height: `${activeSizeMeta.previewH}px`,
                      }}
                    >
                      <FrameAssetMockup
                        designId="classic-borderless"
                        imageSrc={uploadedPreview}
                        alt={uploadName}
                        orientation="portrait"
                        thicknessPx={framePaddingPx}
                        className="w-full h-full"
                      />
                    </div>
                  ) : (
                    <BeveledFrameShell
                      finish={selectedColor.name}
                      thicknessPx={framePaddingPx}
                      showGlassReflection={true}
                      className="transition-all duration-300"
                      style={{
                        width: `${activeSizeMeta.previewW}px`,
                        height: `${activeSizeMeta.previewH}px`,
                      }}
                      contentClassName="bg-[#171717]"
                    >
                      <img
                        src={uploadedPreview}
                        alt={uploadName}
                        className="w-full h-full object-cover"
                      />
                    </BeveledFrameShell>
                  )}

                  {/* Quick Hover Photo Swap Overlay */}
                  <label
                    htmlFor="home-custom-upload"
                    className="cursor-pointer absolute bottom-3 right-3 px-3 py-1.5 bg-[#171717]/88 hover:bg-[#171717] text-white text-[10px] font-medium uppercase tracking-[0.14em] rounded-[2px] opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 shadow-md"
                  >
                    <ImagePlus size={12} />
                    <span>Change Photo</span>
                  </label>
                </div>
              </div>

              {/* Bottom Spec Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t border-black/5 text-[11px]">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1" style={{ color: wallTone.text }}>
                  <span>
                    <strong className={wallTone.id === 'charcoal' ? 'text-white' : 'text-[#171717]'}>
                      Frame:
                    </strong>{' '}
                    {activeSizeMeta.label}
                  </span>
                  <span>
                    <strong className={wallTone.id === 'charcoal' ? 'text-white' : 'text-[#171717]'}>
                      Print:
                    </strong>{' '}
                    {activeSizeMeta.posterLabel} (300 GSM)
                  </span>
                  <span>Clear Glass Included</span>
                </div>

                <Link
                  to="/custom-frame"
                  className="inline-flex items-center gap-1.5 font-medium hover:underline"
                  style={{ color: wallTone.id === 'charcoal' ? '#E5D3B3' : '#171717' }}
                >
                  <Maximize2 size={12} />
                  <span>Full Wall Simulator</span>
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT: Refined Configurator Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2 pb-4 border-b border-[#E9E5DF]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B69A78]">
                Custom Photo Framing Studio
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#171717]">
                Frame Your Moment.
              </h2>
              <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
                Upload a photo to preview it in our 5 signature Clear Glass frame sizes, printed on 300 GSM archival stock.
              </p>
            </div>

            {/* Step 1: Upload Photo Dropzone Card */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171717]">
                  1. Your Photograph
                </label>
                {isCustomUploaded && (
                  <button
                    type="button"
                    onClick={handleResetSample}
                    className="text-[11px] text-[#777777] hover:text-[#171717] inline-flex items-center gap-1"
                  >
                    <RotateCcw size={11} /> Reset sample
                  </button>
                )}
              </div>

              <label
                htmlFor="home-custom-upload"
                className="cursor-pointer group flex items-center gap-3.5 p-3 rounded-[4px] border border-[#E9E5DF] hover:border-[#171717] bg-[#FAF9F6] transition-all"
              >
                <div className="w-12 h-14 rounded-[2px] overflow-hidden bg-neutral-200 shrink-0 border border-black/10">
                  <img
                    src={uploadedPreview}
                    alt={uploadName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#171717] truncate">
                    {isCustomUploaded ? uploadName : 'Choose or Drop Photo Here'}
                  </p>
                  <p className="text-[11px] text-[#777777] mt-0.5">
                    {isCustomUploaded
                      ? 'Click to replace image (JPG, PNG, WEBP)'
                      : 'Upload JPG / PNG / WEBP for instant live preview'}
                  </p>
                </div>
                <span className="px-3 py-1.5 bg-white border border-[#E9E5DF] group-hover:bg-[#171717] group-hover:text-white group-hover:border-[#171717] text-[10px] font-semibold uppercase tracking-[0.14em] rounded-[2px] transition-colors shrink-0">
                  Upload
                </span>
              </label>
              <input
                id="home-custom-upload"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {/* Step 2: Frame Size Tiles */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171717]">
                  2. Available Size
                </label>
                <span className="text-[11px] text-[#777777]">Includes 300 GSM Print</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AVAILABLE_PHOTO_SIZES.map((sz) => {
                  const active = selectedSize === sz.id;
                  const szPrice = getPersonalisedSinglePrice(sz.id, borderWidth);
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setSelectedSize(sz.id)}
                      className={`p-3 rounded-[4px] border text-left transition-all flex flex-col justify-between gap-2 ${active
                        ? 'border-[#171717] bg-[#171717] text-white shadow-sm'
                        : 'border-[#E9E5DF] bg-white text-[#171717] hover:border-[#171717]/60'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`inline-block border ${sz.ratioClass} ${active ? 'border-[#B69A78]' : 'border-neutral-400'
                            }`}
                        />
                        <span
                          className={`text-xs font-bold tabular-nums ${active ? 'text-[#E7D3B5]' : 'text-[#171717]'
                            }`}
                        >
                          ₹{szPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold">{sz.label}</p>
                        <p
                          className={`text-[10px] mt-0.5 ${active ? 'text-neutral-300' : 'text-[#777777]'
                            }`}
                        >
                          {sz.posterLabel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Clean Coming Soon Callout */}
              <div className="px-3.5 py-2.5 rounded-[4px] border border-dashed border-[#D8D1C7] bg-[#FAF8F4] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#555555]">
                  <Clock size={13} className="text-[#B69A78] shrink-0" />
                  <span>Need a different custom dimension?</span>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 bg-white border border-[#E5DEC9] text-[#171717] rounded-[2px] shrink-0">
                  Coming Soon
                </span>
              </div>
            </div>

            {/* Step 3: Border Profile & Frame Finish */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171717] block">
                  3. Moulding Width
                </label>
                <div className="grid grid-cols-2 border border-[#E9E5DF] rounded-[4px] overflow-hidden bg-[#FAF9F6] p-0.5">
                  {(['0.75', '1'] as WebsiteBorderKey[]).map((bw) => (
                    <button
                      key={bw}
                      type="button"
                      onClick={() => setBorderWidth(bw)}
                      className={`py-2 text-xs font-semibold rounded-[2px] transition-all ${borderWidth === bw
                        ? 'bg-[#171717] text-white shadow-sm'
                        : 'text-[#666666] hover:text-[#171717]'
                        }`}
                    >
                      {bw}&quot; Profile
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171717] block">
                  4. Finish — <span className="font-normal text-[#666666]">{selectedColor.name}</span>
                </label>
                <div className="flex items-center gap-3 h-[38px] px-1">
                  {CUSTOM_FINISHES.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-[4px] border text-xs font-medium transition-all ${selectedColor.name === c.name
                        ? 'border-[#171717] bg-[#F5F3EF] text-[#171717]'
                        : 'border-[#E9E5DF] bg-white text-[#666666] hover:border-[#171717]/50'
                        }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Box */}
            <div className="p-5 rounded-[4px] bg-[#F7F5F1] border border-[#E9E5DF] space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#777777] font-semibold block">
                    Total ({activeSizeMeta.label} · {borderWidth}&quot; Clear Glass)
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-bold text-[#171717] tabular-nums">
                      ₹{totalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-[#666666]">+ delivery at checkout</span>
                  </div>
                </div>

                {/* Quantity Stepper */}
                <div className="flex items-center border border-[#D8D1C7] bg-white rounded-[4px]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-[#555555] hover:text-[#171717]"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="px-2.5 text-xs font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2 text-[#555555] hover:text-[#171717]"
                    aria-label="Increase quantity"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <button
                  type="button"
                  onClick={handleAddCustomFrame}
                  className="sm:col-span-6 py-3.5 px-5 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-[0.16em] rounded-[4px] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  {addedToast ? <Check size={14} className="text-emerald-400" /> : <Sparkles size={14} />}
                  <span>{addedToast ? 'Added to Bag' : `Add to Cart · ₹${totalPrice}`}</span>
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppEnquiry}
                  className="sm:col-span-3 py-3.5 px-3 bg-white hover:bg-[#FAF9F6] border border-[#171717] text-[#171717] text-xs font-semibold uppercase tracking-[0.12em] rounded-[4px] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle size={14} className="text-emerald-700" />
                  <span>WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={handleInstagramEnquiry}
                  className="sm:col-span-3 py-3.5 px-3 bg-white hover:bg-[#FAF9F6] border border-[#171717] text-[#171717] text-xs font-semibold uppercase tracking-[0.12em] rounded-[4px] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Instagram size={14} className="text-pink-600" />
                  <span>Insta DM</span>
                </button>
              </div>

              {dmNotice && (
                <p className="text-xs font-medium text-[#171717] bg-white border border-[#E9E5DF] rounded-[4px] px-3 py-2">
                  {dmNotice}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomFrameSection;
