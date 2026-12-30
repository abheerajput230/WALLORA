import React, { useState, type ChangeEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingBag, Sparkles, Upload } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import type { FrontSheetOption } from '@/types/pricingStudio';
import { useGiftStudio } from '@/utils/giftStudioStore';
import {
  useSignatureRates,
  getOnlineFramePriceForSpec,
  type BorderWidthId,
  type SheetTypeId,
} from '@/data/offlineRates';
import { calculateOriginalPrice } from '@/data/products';

const GiftDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories, templates, packagingOptions } = useGiftStudio();
  const { addItem } = useCart();
  const { sizeRates, extraRates } = useSignatureRates();

  const template = templates.find((t) => t.slug === slug || t.id === slug);

  const [activeImage, setActiveImage] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>(template?.availableSizes[0] || '9×13');
  const [borderWidth, setBorderWidth] = useState<BorderWidthId>('0.75');
  const [sheetType, setSheetType] = useState<SheetTypeId>(
    template?.defaultSheet === 'glass' ? 'glass' : 'acrylic'
  );
  const [variationId, setVariationId] = useState<string>(
    template?.designVariations[0]?.id || ''
  );
  const [packagingId] = useState<string>(packagingOptions[0]?.id || 'pkg-standard');

  // Dynamic Customer Personalization Inputs
  const [recipientName, setRecipientName] = useState('');
  const [coupleNames, setCoupleNames] = useState('');
  const [birthdayDate, setBirthdayDate] = useState('');
  const [anniversaryDate, setAnniversaryDate] = useState('');
  const [shortWishes, setShortWishes] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [uploadedPhotoData, setUploadedPhotoData] = useState<string>('');
  const [uploadedPhotoName, setUploadedPhotoName] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [addedToast, setAddedToast] = useState<boolean>(false);

  if (!template || (!template.published && !template.active)) {
    return (
      <div className="py-28 bg-[#F5F3EF] text-center px-4">
        <h1 className="text-3xl font-semibold text-[#171717] mb-3">Gift Template Not Found</h1>
        <Link
          to="/gifts"
          className="inline-block px-7 py-3 bg-[#171717] text-white text-xs font-medium uppercase tracking-[0.18em] rounded-[2px]"
        >
          Explore Gift Studio
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === template.categoryId);
  const activeVariation =
    template.designVariations.find((v) => v.id === variationId) || template.designVariations[0];
  const activePackaging =
    packagingOptions.find((p) => p.id === packagingId) || packagingOptions[0];

  const getUnifiedGiftPrice = (
    sz: string,
    bw: BorderWidthId = borderWidth,
    sh: SheetTypeId = sheetType
  ) => {
    const official = getOnlineFramePriceForSpec(sz, bw, sh, sizeRates, extraRates, true);
    if (official !== null) return official;
    return getOnlineFramePriceForSpec('9×13', bw, sh, sizeRates, extraRates, true) ?? 349;
  };

  const sizeBasePrice = getUnifiedGiftPrice(selectedSize, borderWidth, sheetType);
  const sizeComparePrice = calculateOriginalPrice(
    selectedSize === '13×19' ? '13 × 19' : '9 × 13',
    true,
    false
  );
  const pkgAddon = activePackaging ? activePackaging.customerPrice : 0;

  const finalCalculatedPrice = Math.max(99, sizeBasePrice + pkgAddon);
  const wideBorderExtra = Math.max(
    0,
    getUnifiedGiftPrice(selectedSize, '1', sheetType) -
      getUnifiedGiftPrice(selectedSize, '0.75', sheetType)
  );
  const glassSheetExtra = Math.max(
    0,
    getUnifiedGiftPrice(selectedSize, borderWidth, 'glass') -
      getUnifiedGiftPrice(selectedSize, borderWidth, 'acrylic')
  );

  const previewUrl =
    uploadedPhotoData || activeImage || template.previewImage;
  const allThumbnails = [template.previewImage, ...template.additionalPreviews];

  const handleCustomerPhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a valid JPG, PNG, or WebP photograph.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Image exceeds 10 MB limit. Please upload a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPhotoData(reader.result);
        setUploadedPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddPersonalizedGift = (e: React.FormEvent) => {
    e.preventDefault();

    const personalizationDetails: Record<string, string> = {};
    if (template.enabledFields.name && recipientName.trim()) {
      personalizationDetails['Recipient Name'] = recipientName.trim();
    }
    if (template.enabledFields.coupleNames && coupleNames.trim()) {
      personalizationDetails['Couple Names'] = coupleNames.trim();
    }
    if (template.enabledFields.birthdayDate && birthdayDate) {
      personalizationDetails['Birthday Date'] = birthdayDate;
    }
    if (template.enabledFields.anniversaryDate && anniversaryDate) {
      personalizationDetails['Anniversary Date'] = anniversaryDate;
    }
    if (template.enabledFields.shortWishes && shortWishes.trim()) {
      personalizationDetails['Headline / Wish'] = shortWishes.trim();
    }
    if (template.enabledFields.customMessage && customMessage.trim()) {
      personalizationDetails['Custom Message'] = customMessage.trim();
    }
    if (template.enabledFields.designVariation && activeVariation) {
      personalizationDetails['Design Style'] = activeVariation.name;
    }
    if (uploadedPhotoName) {
      personalizationDetails['Customer Photo'] = uploadedPhotoName;
    }
    personalizationDetails['Border Width'] = `${borderWidth}" Frame Profile`;

    const customSummary = `${selectedSize} (${borderWidth}" Border) • ${
      sheetType === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'
    }`;

    addItem(
      {
        id: `${template.id}-${selectedSize}-${borderWidth}-${sheetType}-${Date.now()}`,
        title: `${template.name} (Personalized)`,
        slug: `gift/${template.slug}`,
        category: category?.name || 'WALLORA Gift Studio',
        subcategory: template.material,
        tags: ['Personalized Gift', selectedSize, `${borderWidth}" Border`, sheetType],
        image: template.previewImage,
        description: template.description,
        paperQuality: `${template.material} • ${borderWidth}" Border • ${
          sheetType === 'acrylic' ? 'Acrylic Sheet' : 'Clear Glass'
        }`,
        rating: 5.0,
        reviews: 64,
      },
      selectedSize,
      true,
      `${template.material} (${borderWidth}" Border${
        activeVariation ? ` • ${activeVariation.name}` : ''
      })`,
      1,
      finalCalculatedPrice,
      customSummary,
      personalizationDetails
    );

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2400);
  };

  return (
    <div className="bg-[#FFFFFF] text-[#171717] py-10 lg:py-16 border-b border-[#E9E5DF]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <Link
          to={category ? `/gifts/category/${category.slug}` : '/gifts'}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#777777] hover:text-[#171717] mb-8"
        >
          <ArrowLeft size={14} />
          <span>Back to {category?.name || 'Gift Studio'}</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT: Live Personalized Template Frame Preview */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/5] bg-[#F5F3EF] border border-[#E9E5DF] rounded-[2px] p-6 sm:p-10 flex items-center justify-center">
              <div
                className={`w-full h-[500px] max-w-[390px] bg-[#171717] shadow-[0_24px_48px_rgba(23,23,23,0.28)] transition-all duration-200 ${
                  borderWidth === '1' ? 'p-[18px]' : 'p-[12px]'
                }`}
              >
                <div
                  className="w-full h-full relative overflow-hidden flex flex-col justify-between"
                  style={{ backgroundColor: activeVariation?.accentHex || '#FFFFFF' }}
                >
                  <div className="flex-1 overflow-hidden relative bg-[#EAE4DA]">
                    <img
                      src={previewUrl}
                      alt={template.name}
                      className="w-full h-full object-fill"
                    />
                  </div>


                </div>
              </div>
            </div>

            {allThumbnails.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto">
                {allThumbnails.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setUploadedPhotoData('');
                      setActiveImage(src);
                    }}
                    className={`w-16 h-20 border overflow-hidden rounded-[2px] shrink-0 ${(activeImage || template.previewImage) === src && !uploadedPhotoData
                      ? 'border-[#171717] ring-1 ring-[#171717]'
                      : 'border-[#E9E5DF]'
                      }`}
                  >
                    <img src={src} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Personalization Form & Pricing */}
          <form onSubmit={handleAddPersonalizedGift} className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B69A78] inline-flex items-center gap-1.5">
                <Sparkles size={12} /> {category?.name || 'Personalized Gift'}
              </p>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#171717]">
                {template.name}
              </h1>
              <p className="text-sm text-[#777777] font-light leading-relaxed">
                {template.description}
              </p>
            </div>

            <div className="flex items-baseline gap-3 pb-4 border-b border-[#E9E5DF]">
              <span className="text-3xl font-semibold text-[#171717] tabular-nums">
                ₹{finalCalculatedPrice.toLocaleString('en-IN')}
              </span>
              {sizeComparePrice > sizeBasePrice && (
                <span className="text-sm text-[#777777] line-through tabular-nums">
                  ₹{(sizeComparePrice + pkgAddon).toLocaleString('en-IN')}
                </span>
              )}
            </div>

            {/* Frame Size, Border Width & Front Sheet Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#777777] block">
                  Frame Size
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {template.availableSizes.map((sz) => {
                    const szPrice = getUnifiedGiftPrice(sz, borderWidth, sheetType);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`px-3 py-2 text-xs font-medium rounded-[2px] border ${
                          selectedSize === sz
                            ? 'bg-[#171717] text-white border-[#171717]'
                            : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                        }`}
                      >
                        {sz === '13×19'
                          ? `13×19" (A3: 12×18 in) — ₹${szPrice}`
                          : sz === '9×13'
                          ? `9×13" (A4: 8×12 in) — ₹${szPrice}`
                          : `${sz} — ₹${szPrice}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#777777] block">
                  Border Width
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBorderWidth('0.75')}
                    className={`py-2 px-3 text-xs font-medium rounded-[2px] border ${
                      borderWidth === '0.75'
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-white text-[#171717] border-[#E9E5DF]'
                    }`}
                  >
                    0.75&quot; Standard
                  </button>
                  <button
                    type="button"
                    onClick={() => setBorderWidth('1')}
                    className={`py-2 px-3 text-xs font-medium rounded-[2px] border ${
                      borderWidth === '1'
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-white text-[#171717] border-[#E9E5DF]'
                    }`}
                  >
                    1&quot; Wide {wideBorderExtra > 0 ? `(+₹${wideBorderExtra})` : ''}
                  </button>
                </div>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#777777] block">
                  Front Sheet ({template.material})
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {template.enableAcrylic && (
                    <button
                      type="button"
                      onClick={() => setSheetType('acrylic')}
                      className={`py-2 px-3 text-xs font-medium rounded-[2px] border ${
                        sheetType === 'acrylic'
                          ? 'bg-[#171717] text-white border-[#171717]'
                          : 'bg-white text-[#171717] border-[#E9E5DF]'
                      }`}
                    >
                      Acrylic Sheet
                    </button>
                  )}
                  {template.enableGlass && (
                    <button
                      type="button"
                      onClick={() => setSheetType('glass')}
                      className={`py-2 px-3 text-xs font-medium rounded-[2px] border ${
                        sheetType === 'glass'
                          ? 'bg-[#171717] text-white border-[#171717]'
                          : 'bg-white text-[#171717] border-[#E9E5DF]'
                      }`}
                    >
                      Clear Glass {glassSheetExtra > 0 ? `(+₹${glassSheetExtra})` : ''}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Design Variations */}
            {template.enabledFields.designVariation && template.designVariations.length > 0 && (
              <div className="space-y-2">
                <label className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#777777] block">
                  Template Style Variation
                </label>
                <div className="flex flex-wrap gap-2">
                  {template.designVariations.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariationId(v.id)}
                      className={`px-3 py-2 text-xs rounded-[2px] border flex items-center gap-2 ${variationId === v.id
                        ? 'border-[#171717] bg-[#F5F3EF] font-semibold'
                        : 'border-[#E9E5DF] bg-white'
                        }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: v.accentHex }}
                      />
                      <span>{v.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Admin-Enabled Personalization Fields (only renders when at least 1 input is enabled) */}
            {(template.enabledFields.name ||
              template.enabledFields.coupleNames ||
              template.enabledFields.birthdayDate ||
              template.enabledFields.anniversaryDate ||
              template.enabledFields.shortWishes ||
              template.enabledFields.customMessage ||
              template.enabledFields.photoUpload) && (
                <div className="bg-[#FAF9F6] border border-[#E9E5DF] rounded-[2px] p-5 space-y-4">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#171717]">
                    Personalize Your Frame
                  </h2>

                  {(template.enabledFields.name ||
                    template.enabledFields.coupleNames ||
                    template.enabledFields.birthdayDate ||
                    template.enabledFields.anniversaryDate ||
                    template.enabledFields.shortWishes ||
                    template.enabledFields.customMessage) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                        {template.enabledFields.name && (
                          <div>
                            <label className="text-[11px] text-[#555555] block mb-1">
                              {category?.slug === 'baby-welcome-gifts'
                                ? 'Baby Name'
                                : category?.slug === 'family-gifts'
                                  ? 'Family / Surname'
                                  : category?.slug === 'friendship-gifts'
                                    ? 'Friend Name(s)'
                                    : 'Name'}
                            </label>
                            <input
                              type="text"
                              value={recipientName}
                              onChange={(e) => setRecipientName(e.target.value)}
                              placeholder="e.g. Aarav Sharma"
                              className="w-full px-3 py-2 border border-[#E9E5DF] bg-white rounded-[2px] focus:outline-none focus:border-[#171717]"
                            />
                          </div>
                        )}

                        {template.enabledFields.coupleNames && (
                          <div>
                            <label className="text-[11px] text-[#555555] block mb-1">Couple Names</label>
                            <input
                              type="text"
                              value={coupleNames}
                              onChange={(e) => setCoupleNames(e.target.value)}
                              placeholder="e.g. Rohan & Ananya"
                              className="w-full px-3 py-2 border border-[#E9E5DF] bg-white rounded-[2px] focus:outline-none focus:border-[#171717]"
                            />
                          </div>
                        )}

                        {template.enabledFields.birthdayDate && (
                          <div>
                            <label className="text-[11px] text-[#555555] block mb-1">
                              {category?.slug === 'baby-welcome-gifts' ? 'Birth Date' : 'Birthday Date'}
                            </label>
                            <input
                              type="text"
                              value={birthdayDate}
                              onChange={(e) => setBirthdayDate(e.target.value)}
                              placeholder="e.g. 14 October 2026"
                              className="w-full px-3 py-2 border border-[#E9E5DF] bg-white rounded-[2px] focus:outline-none focus:border-[#171717]"
                            />
                          </div>
                        )}

                        {template.enabledFields.anniversaryDate && (
                          <div>
                            <label className="text-[11px] text-[#555555] block mb-1">
                              Anniversary / Special Date
                            </label>
                            <input
                              type="text"
                              value={anniversaryDate}
                              onChange={(e) => setAnniversaryDate(e.target.value)}
                              placeholder="e.g. 22 November 2021"
                              className="w-full px-3 py-2 border border-[#E9E5DF] bg-white rounded-[2px] focus:outline-none focus:border-[#171717]"
                            />
                          </div>
                        )}

                        {template.enabledFields.shortWishes && (
                          <div className="sm:col-span-2">
                            <label className="text-[11px] text-[#555555] block mb-1">
                              Short Wish / Headline
                            </label>
                            <input
                              type="text"
                              value={shortWishes}
                              onChange={(e) => setShortWishes(e.target.value)}
                              placeholder="e.g. Happy 25th Birthday • Forever & Always"
                              className="w-full px-3 py-2 border border-[#E9E5DF] bg-white rounded-[2px] focus:outline-none focus:border-[#171717]"
                            />
                          </div>
                        )}

                        {template.enabledFields.customMessage && (
                          <div className="sm:col-span-2">
                            <label className="text-[11px] text-[#555555] block mb-1">
                              Custom Dedication Message
                            </label>
                            <textarea
                              rows={2}
                              value={customMessage}
                              onChange={(e) => setCustomMessage(e.target.value)}
                              placeholder="Write a personal note printed below your photograph..."
                              className="w-full px-3 py-2 border border-[#E9E5DF] bg-white rounded-[2px] focus:outline-none focus:border-[#171717]"
                            />
                          </div>
                        )}
                      </div>
                    )}

                  {template.enabledFields.photoUpload && (
                    <div className="pt-1 space-y-1.5">
                      <label className="w-full py-3 px-4 border border-dashed border-[#B69A78] bg-white hover:bg-[#F5F3EF] rounded-[2px] cursor-pointer flex items-center justify-center gap-2 text-xs font-medium text-[#171717]">
                        <Upload size={14} />
                        <span>
                          {uploadedPhotoName
                            ? `Uploaded: ${uploadedPhotoName} (Click to replace)`
                            : 'Upload Personal Photograph (JPG/PNG, max 10MB)'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCustomerPhotoUpload}
                          className="sr-only"
                        />
                      </label>
                      {uploadError && <p className="text-[11px] text-rose-600">{uploadError}</p>}
                    </div>
                  )}
                </div>
              )}

            {/* Special Gift Packaging Selector */}
            {/* <div className="space-y-2">
              <label className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#777777] block">
                Special Gift Packaging
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {packagingOptions
                  .filter((p) => p.active)
                  .map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setPackagingId(pkg.id)}
                      className={`p-3 text-left rounded-[2px] border transition-colors ${packagingId === pkg.id
                        ? 'bg-[#171717] text-white border-[#171717]'
                        : 'bg-white text-[#171717] border-[#E9E5DF] hover:border-[#171717]'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{pkg.name}</span>
                        <span className="font-semibold">
                          {pkg.customerPrice > 0 ? `+₹${pkg.customerPrice}` : 'Free'}
                        </span>
                      </div>
                      <p
                        className={`text-[10px] mt-0.5 ${packagingId === pkg.id ? 'text-[#D4D4D4]' : 'text-[#777777]'
                          }`}
                      >
                        {pkg.description}
                      </p>
                    </button>
                  ))}
              </div>
            </div> */}

            {/* Submit Personalized Gift */}
            <button
              type="submit"
              className="w-full py-4 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-[0.2em] rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors"
            >
              {addedToast ? <Check size={15} /> : <ShoppingBag size={15} />}
              <span>
                {addedToast
                  ? 'Personalized Gift Added to Bag'
                  : `Add Personalized Gift • ₹${finalCalculatedPrice.toLocaleString('en-IN')}`}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GiftDetailPage;
