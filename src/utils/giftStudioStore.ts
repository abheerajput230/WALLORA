import { useEffect, useState } from 'react';
import { WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';
import type {
  GiftOccasionCategory,
  GiftPackagingOption,
  GiftTemplateEconomics,
  GiftTemplateRecord,
} from '@/types/giftStudio';
import type {
  FramePricingProduct,
  FrontSheetOption,
  GlobalPricingSettings,
} from '@/types/pricingStudio';
import {
  getEffectiveSettingsForProduct,
  loadStudioProducts,
  loadStudioSettings,
} from '@/utils/pricingEngine';

const giftAssetModules = import.meta.glob<string>(
  [
    '../assets/Aniversery/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Aniversery/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/baby/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/baby/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Birthday/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Birthday/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/couples/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/couples/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Family/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Family/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Friendship/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Friendship/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Papa/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Papa/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
  ],
  { eager: true, query: '?url', import: 'default' }
);

interface AssetGiftEntry {
  folderKey: string;
  title: string;
  slug: string;
  imageUrl: string;
}

const FOLDER_TO_OCCASION: Record<
  string,
  {
    categoryId: string;
    label: string;
    price: number;
    compare: number;
  }
> = {
  birthday: {
    categoryId: 'occ-birthday',
    label: 'Birthday',
    price: 249,
    compare: 499,
  },
  aniversery: {
    categoryId: 'occ-anniversary',
    label: 'Anniversary',
    price: 249,
    compare: 599,
  },
  couples: {
    categoryId: 'occ-couple',
    label: 'Couple',
    price: 249,
    compare: 499,
  },
  family: {
    categoryId: 'occ-family',
    label: 'Family',
    price: 249,
    compare: 499,
  },
  friendship: {
    categoryId: 'occ-friendship',
    label: 'Friendship',
    price: 249,
    compare: 499,
  },
  baby: {
    categoryId: 'occ-baby-welcome',
    label: 'Baby Welcome',
    price: 249,
    compare: 499,
  },
  papa: {
    categoryId: 'occ-fathers-day',
    label: 'Papa & Father',
    price: 249,
    compare: 499,
  },
};

function resolveFieldsForGiftAsset(
  folderKey: string,
  title: string
): GiftTemplateRecord['enabledFields'] {
  const t = title.toLowerCase();
  const isCollage =
    t.includes('collage') ||
    t.includes('scrapbook') ||
    t.includes('book') ||
    t.includes('pic') ||
    t.includes('memories');
  const isGreetingOrCard = t.includes('greeting') || t.includes('card');
  const hasPhoto = isCollage || t.includes('photo') || t.includes('frame') || t.includes('poster');

  switch (folderKey) {
    case 'aniversery':
      return {
        name: false,
        coupleNames: true,
        birthdayDate: false,
        anniversaryDate: true,
        customMessage: false,
        shortWishes: false,
        photoUpload: hasPhoto || isCollage,
        designVariation: false,
      };
    case 'couples':
      return {
        name: false,
        coupleNames: true,
        birthdayDate: false,
        anniversaryDate: t.includes('casamento') || t.includes('moment'),
        customMessage: false,
        shortWishes: false,
        photoUpload: !t.includes('convite'),
        designVariation: false,
      };
    case 'birthday':
      return {
        name: true,
        coupleNames: false,
        birthdayDate: true,
        anniversaryDate: false,
        customMessage: isGreetingOrCard && !isCollage,
        shortWishes: isGreetingOrCard && !isCollage,
        photoUpload: !isGreetingOrCard || t.includes('photo') || isCollage,
        designVariation: false,
      };
    case 'baby':
      return {
        name: true,
        coupleNames: false,
        birthdayDate: true,
        anniversaryDate: false,
        customMessage: false,
        shortWishes: false,
        photoUpload: true,
        designVariation: false,
      };
    case 'family':
      return {
        name: true,
        coupleNames: false,
        birthdayDate: false,
        anniversaryDate: false,
        customMessage: false,
        shortWishes: false,
        photoUpload: true,
        designVariation: false,
      };
    case 'friendship':
      return {
        name: !t.includes('untitled'),
        coupleNames: false,
        birthdayDate: false,
        anniversaryDate: false,
        customMessage: false,
        shortWishes: false,
        photoUpload: true,
        designVariation: false,
      };
    case 'papa':
      return {
        name: true,
        coupleNames: false,
        birthdayDate: false,
        anniversaryDate: false,
        customMessage: isGreetingOrCard && !isCollage,
        shortWishes: isGreetingOrCard && !isCollage,
        photoUpload: isCollage || t.includes('photo'),
        designVariation: false,
      };
    default:
      return {
        name: true,
        coupleNames: false,
        birthdayDate: false,
        anniversaryDate: false,
        customMessage: false,
        shortWishes: false,
        photoUpload: true,
        designVariation: false,
      };
  }
}

function collectGiftAssets(): AssetGiftEntry[] {
  const entries: AssetGiftEntry[] = [];
  const seen = new Set<string>();

  for (const rawPath in giftAssetModules) {
    const imageUrl = giftAssetModules[rawPath];
    if (!imageUrl || typeof imageUrl !== 'string') continue;

    const normalized = rawPath.replace(/\\/g, '/');
    const match = normalized.match(/\/assets\/([^/]+)\/(.+)$/);
    if (!match) continue;

    const folderKey = match[1].trim().toLowerCase();
    if (!FOLDER_TO_OCCASION[folderKey]) continue;

    const filename = match[2].split('/').pop() || '';
    const uniqueKey = `${folderKey}-${filename}`;
    if (seen.has(uniqueKey)) continue;
    seen.add(uniqueKey);

    const baseName = filename.replace(/\.(jfif|jpeg|jpg|png|webp|avif|svg)+$/i, '');
    const cleanTitle =
      baseName
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 48) || `${FOLDER_TO_OCCASION[folderKey].label} Frame`;

    const slug = `gift-${folderKey}-${baseName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 42)}-${entries.length + 1}`;

    entries.push({ folderKey, title: cleanTitle, slug, imageUrl });
  }
  return entries;
}

const COLLECTED_GIFT_ASSETS = collectGiftAssets();
const firstAssetFor = (folderKey: string, fallback: string): string =>
  COLLECTED_GIFT_ASSETS.find((a) => a.folderKey === folderKey)?.imageUrl || fallback;

const IMG_BIRTHDAY = firstAssetFor(
  'birthday',
  'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=700&auto=format&fit=crop&q=80'
);
const IMG_ANNIVERSARY = firstAssetFor(
  'aniversery',
  'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=700&auto=format&fit=crop&q=80'
);
const IMG_COUPLE = firstAssetFor('couples', WALL_GALLERY_PHOTOS.modernGridFamily);
const IMG_FAMILY = firstAssetFor('family', WALL_GALLERY_PHOTOS.modernGridFamily);
const IMG_BABY = firstAssetFor('baby', WALL_GALLERY_PHOTOS.squareClusterSage);
const IMG_PAPA = firstAssetFor('papa', WALL_GALLERY_PHOTOS.balancedFiveLiving);
const IMG_WEDDING = WALL_GALLERY_PHOTOS.squareClusterSage;
const IMG_FRIENDS = firstAssetFor('friendship', WALL_GALLERY_PHOTOS.musicTravelLiving);
const IMG_SPECIAL = WALL_GALLERY_PHOTOS.balancedFiveLiving;
const IMG_MINIMAL =
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80';
const IMG_FLORAL =
  'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700&auto=format&fit=crop&q=80';

export const DEFAULT_OCCASION_CATEGORIES: GiftOccasionCategory[] = [
  {
    id: 'occ-birthday',
    name: 'Birthday Gifts',
    slug: 'birthday-gifts',
    description: 'Personalized milestone birthday frames with date, name, wish & portrait.',
    coverImage: IMG_BIRTHDAY,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 1,
  },
  {
    id: 'occ-anniversary',
    name: 'Anniversary Gifts',
    slug: 'anniversary-gifts',
    description: 'Couple milestone framed keepsakes with custom anniversary date & message.',
    coverImage: IMG_ANNIVERSARY,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 2,
  },
  {
    id: 'occ-couple',
    name: 'Couple Gifts',
    slug: 'couple-gifts',
    description: 'Romantic dual-name wall art & custom photo memories framed cleanly.',
    coverImage: IMG_COUPLE,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 3,
  },
  {
    id: 'occ-wedding',
    name: 'Wedding Gifts',
    slug: 'wedding-gifts',
    description: 'Timeless bridal & wedding bless-frame keepsakes in solid wood mouldings.',
    coverImage: IMG_WEDDING,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 4,
  },
  {
    id: 'occ-valentine',
    name: "Valentine's Day Gifts",
    slug: 'valentines-day-gifts',
    description: 'Intimate love note frames and shared photo collages for Valentine celebrations.',
    coverImage: IMG_FLORAL,
    featuredOnHomepage: false,
    active: true,
    displayOrder: 5,
  },
  {
    id: 'occ-mothers-day',
    name: "Mother's Day Gifts",
    slug: 'mothers-day-gifts',
    description: 'Warm gratitude dedications and family memory frames for Mom.',
    coverImage: IMG_MINIMAL,
    featuredOnHomepage: false,
    active: true,
    displayOrder: 6,
  },
  {
    id: 'occ-fathers-day',
    name: 'Papa & Father Gifts',
    slug: 'fathers-day-gifts',
    description: 'Classic black oak keepsake prints honoring Dad & Papa with personalized typography.',
    coverImage: IMG_PAPA,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 7,
  },
  {
    id: 'occ-family',
    name: 'Family Collage Gifts',
    slug: 'family-gifts',
    description: 'Illustrated and photo collage family wall frames celebrating every generation.',
    coverImage: IMG_FAMILY,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 8,
  },
  {
    id: 'occ-best-friend',
    name: 'Best Friend Gifts',
    slug: 'best-friend-gifts',
    description: 'Multi-memory polaroid & candid caption frames made for lifelong besties.',
    coverImage: IMG_FRIENDS,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 9,
  },
  {
    id: 'occ-baby-welcome',
    name: 'Baby Welcome Gifts',
    slug: 'baby-welcome-gifts',
    description: 'Nursery name plaques and welcome home baby keepsake photo frames.',
    coverImage: IMG_BABY,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 10,
  },
  {
    id: 'occ-newborn',
    name: 'New Born Baby Gifts',
    slug: 'new-born-baby-gifts',
    description: 'Birth weight, date, time & first portrait nursery keepsake frames.',
    coverImage: IMG_BABY,
    featuredOnHomepage: false,
    active: true,
    displayOrder: 11,
  },
  {
    id: 'occ-friendship',
    name: 'Friendship Gifts',
    slug: 'friendship-gifts',
    description: 'Group hangout memories framed with short custom friendship quotes.',
    coverImage: IMG_FRIENDS,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 12,
  },
  {
    id: 'occ-housewarming',
    name: 'Housewarming Gifts',
    slug: 'housewarming-gifts',
    description: 'Elegant new-home blessing frames customized with family surname & date.',
    coverImage: WALL_GALLERY_PHOTOS.minimalArchConsole,
    featuredOnHomepage: false,
    active: true,
    displayOrder: 12,
  },
  {
    id: 'occ-graduation',
    name: 'Graduation Gifts',
    slug: 'graduation-gifts',
    description: 'Commemorative degree year & achievement portrait wall frames.',
    coverImage: WALL_GALLERY_PHOTOS.deskHeroFive,
    featuredOnHomepage: false,
    active: true,
    displayOrder: 13,
  },
  {
    id: 'occ-custom-photo',
    name: 'Custom Photo Gifts',
    slug: 'custom-photo-gifts',
    description: 'Upload your personal photograph with custom matte typography.',
    coverImage: IMG_ANNIVERSARY,
    featuredOnHomepage: false,
    active: true,
    displayOrder: 14,
  },
  {
    id: 'occ-special',
    name: 'Special Occasion Gifts',
    slug: 'special-occasion-gifts',
    description: 'Curated celebration templates tailored for retirements, milestones & surprises.',
    coverImage: IMG_SPECIAL,
    featuredOnHomepage: true,
    active: true,
    displayOrder: 15,
  },
];

export const DEFAULT_GIFT_PACKAGING: GiftPackagingOption[] = [
  {
    id: 'pkg-standard',
    name: 'Standard Packaging',
    description: 'Protective bubble wrap + rigid corner box',
    internalCost: 18,
    customerPrice: 0,
    active: true,
  },
  {
    id: 'pkg-premium',
    name: 'Premium Gift Packaging',
    description: 'Linen gift sleeve, satin ribbon & note card',
    internalCost: 38,
    customerPrice: 79,
    active: true,
  },
  {
    id: 'pkg-birthday',
    name: 'Birthday Gift Packaging',
    description: 'Festive birthday wrap, tag & greeting card',
    internalCost: 45,
    customerPrice: 99,
    active: true,
  },
  {
    id: 'pkg-anniversary',
    name: 'Anniversary Gift Packaging',
    description: 'Ivory keepsake wrap, gold wax seal & card',
    internalCost: 52,
    customerPrice: 119,
    active: true,
  },
];

const ASSET_GIFT_TEMPLATES: GiftTemplateRecord[] = COLLECTED_GIFT_ASSETS.map((item, idx) => {
  const cfg = FOLDER_TO_OCCASION[item.folderKey];
  const resolvedFields = resolveFieldsForGiftAsset(item.folderKey, item.title);
  return {
    id: `tpl-asset-${idx + 1}`,
    slug: item.slug,
    name: item.title,
    categoryId: cfg.categoryId,
    description: `Personalized ${cfg.label} framed keepsake available in 6×8", 7×9", 9×11", 9×13" & 13×19" Clear Glass profiles with 300 GSM archival print.`,
    previewImage: item.imageUrl,
    additionalPreviews: [],
    linkedProductId: 'wlr-9x13-acr-050',
    availableSizes: ['6×8', '7×9', '9×11', '9×13', '13×19'],
    material: 'Matte Black Engineered Wood',
    enableAcrylic: false,
    enableGlass: true,
    defaultSheet: 'glass',
    baseSellingPrice: cfg.compare,
    discountedPrice: cfg.price,
    customPrintingSurcharge: 30,
    stockQty: 30,
    active: true,
    published: true,
    featured: idx < 8,
    enabledFields: resolvedFields,
    designVariations: [],
    createdAt: '2026-12-28T10:00:00.000Z',
    updatedAt: '2026-12-28T10:00:00.000Z',
  };
});

export const DEFAULT_GIFT_TEMPLATES: GiftTemplateRecord[] = ASSET_GIFT_TEMPLATES;

const KEY_CATEGORIES = 'wallora_gift_categories_v2';
const KEY_TEMPLATES = 'wallora_gift_templates_v9';
const KEY_PACKAGING = 'wallora_gift_packaging_v1';
const GIFT_UPDATED_EVENT = 'wallora-gift-studio-updated';

export function loadOccasionCategories(): GiftOccasionCategory[] {
  try {
    const raw = localStorage.getItem(KEY_CATEGORIES);
    if (!raw) return DEFAULT_OCCASION_CATEGORIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_OCCASION_CATEGORIES;
  } catch {
    return DEFAULT_OCCASION_CATEGORIES;
  }
}

export function loadGiftTemplates(): GiftTemplateRecord[] {
  try {
    const raw = localStorage.getItem(KEY_TEMPLATES);
    if (!raw) return DEFAULT_GIFT_TEMPLATES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_GIFT_TEMPLATES;
  } catch {
    return DEFAULT_GIFT_TEMPLATES;
  }
}

export function loadGiftPackaging(): GiftPackagingOption[] {
  try {
    const raw = localStorage.getItem(KEY_PACKAGING);
    if (!raw) return DEFAULT_GIFT_PACKAGING;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_GIFT_PACKAGING;
  } catch {
    return DEFAULT_GIFT_PACKAGING;
  }
}

export function saveOccasionCategories(list: GiftOccasionCategory[]): void {
  try {
    localStorage.setItem(KEY_CATEGORIES, JSON.stringify(list));
    window.dispatchEvent(new Event(GIFT_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function saveGiftTemplates(list: GiftTemplateRecord[]): void {
  try {
    localStorage.setItem(KEY_TEMPLATES, JSON.stringify(list));
    window.dispatchEvent(new Event(GIFT_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function saveGiftPackaging(list: GiftPackagingOption[]): void {
  try {
    localStorage.setItem(KEY_PACKAGING, JSON.stringify(list));
    window.dispatchEvent(new Event(GIFT_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function resetGiftStudioDefaults(): void {
  try {
    localStorage.removeItem(KEY_CATEGORIES);
    localStorage.removeItem(KEY_TEMPLATES);
    localStorage.removeItem(KEY_PACKAGING);
    window.dispatchEvent(new Event(GIFT_UPDATED_EVENT));
  } catch {
    // ignore errors
  }
}

export function evaluateGiftTemplateEconomics(
  tpl: GiftTemplateRecord,
  products: FramePricingProduct[],
  settings: GlobalPricingSettings,
  sheetOverride?: FrontSheetOption,
  packagingOpt?: GiftPackagingOption
): GiftTemplateEconomics {
  const baseProd = products.find((p) => p.id === tpl.linkedProductId) || products[0];
  const sheet = sheetOverride || tpl.defaultSheet;

  const rawFrameCost = baseProd?.rawFrameCost ?? 68;
  const mdfCost = baseProd ? (baseProd.rawIncludesMdf ? 0 : baseProd.mdfCost) : 18;
  const sheetCost = baseProd
    ? sheet === 'acrylic'
      ? baseProd.acrylicCost
      : baseProd.glassCost
    : 26;
  const posterPrintingCost = baseProd?.posterCost ?? 12;
  const customPrintingSurcharge = tpl.customPrintingSurcharge || 0;

  const eff = baseProd ? getEffectiveSettingsForProduct(baseProd, settings) : null;
  const sheetPackAddon =
    sheet === 'glass' ? settings.glassPackingSurcharge : settings.acrylicPackingCost;
  const pkgAddonCost = packagingOpt ? packagingOpt.internalCost : 0;
  const packagingCost = (eff ? eff.onlinePacking : settings.onlinePackingCost) + sheetPackAddon + pkgAddonCost;
  const shippingCost = eff ? eff.shipping : settings.shippingCost;

  const pkgRevenueAddon = packagingOpt ? packagingOpt.customerPrice : 0;
  const effectiveSellingPrice =
    (tpl.discountedPrice > 0 && tpl.discountedPrice < tpl.baseSellingPrice
      ? tpl.discountedPrice
      : tpl.baseSellingPrice) + pkgRevenueAddon;

  const platformPct = (eff ? eff.platformPct : settings.platformCommissionPct) + (eff ? eff.paymentPct : settings.paymentFeePct);
  const platformFees = (effectiveSellingPrice * platformPct) / 100;

  const totalProductCost =
    rawFrameCost +
    mdfCost +
    sheetCost +
    posterPrintingCost +
    customPrintingSurcharge +
    packagingCost +
    shippingCost +
    platformFees;

  const netProfit = effectiveSellingPrice - totalProductCost;
  const profitMarginPct = effectiveSellingPrice > 0 ? (netProfit / effectiveSellingPrice) * 100 : 0;

  return {
    rawFrameCost: Number(rawFrameCost.toFixed(2)),
    mdfCost: Number(mdfCost.toFixed(2)),
    sheetCost: Number(sheetCost.toFixed(2)),
    posterPrintingCost: Number(posterPrintingCost.toFixed(2)),
    customPrintingSurcharge: Number(customPrintingSurcharge.toFixed(2)),
    packagingCost: Number(packagingCost.toFixed(2)),
    shippingCost: Number(shippingCost.toFixed(2)),
    platformFees: Number(platformFees.toFixed(2)),
    totalProductCost: Number(totalProductCost.toFixed(2)),
    effectiveSellingPrice: Number(effectiveSellingPrice.toFixed(2)),
    netProfit: Number(netProfit.toFixed(2)),
    profitMarginPct: Number(profitMarginPct.toFixed(2)),
    isBelowMinMargin: profitMarginPct < settings.minAcceptableMarginPct,
  };
}

export function useGiftStudio() {
  const [categories, setCategories] = useState<GiftOccasionCategory[]>(() =>
    loadOccasionCategories()
  );
  const [templates, setTemplates] = useState<GiftTemplateRecord[]>(() => loadGiftTemplates());
  const [packagingOptions, setPackagingOptions] = useState<GiftPackagingOption[]>(() =>
    loadGiftPackaging()
  );
  const [products, setProducts] = useState<FramePricingProduct[]>(() => loadStudioProducts());
  const [settings, setSettings] = useState<GlobalPricingSettings>(() => loadStudioSettings());

  useEffect(() => {
    const sync = () => {
      setCategories(loadOccasionCategories());
      setTemplates(loadGiftTemplates());
      setPackagingOptions(loadGiftPackaging());
      setProducts(loadStudioProducts());
      setSettings(loadStudioSettings());
    };
    window.addEventListener(GIFT_UPDATED_EVENT, sync);
    window.addEventListener('wallora-studio-products-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(GIFT_UPDATED_EVENT, sync);
      window.removeEventListener('wallora-studio-products-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return {
    categories,
    templates,
    packagingOptions,
    products,
    settings,
    persistCategories: (next: GiftOccasionCategory[]) => {
      setCategories(next);
      saveOccasionCategories(next);
    },
    persistTemplates: (next: GiftTemplateRecord[]) => {
      setTemplates(next);
      saveGiftTemplates(next);
    },
    persistPackaging: (next: GiftPackagingOption[]) => {
      setPackagingOptions(next);
      saveGiftPackaging(next);
    },
    resetDefaults: () => {
      resetGiftStudioDefaults();
    },
  };
}
