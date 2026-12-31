import { useEffect, useState } from 'react';
import godKrishnaImg from '@/assets/Gods/Baby Krishna and the Butter Pot.webp';
import godRamaImg from '@/assets/Gods/Blue Deity with Ornate Bow and Crown.webp';
import godHanumanMaceImg from '@/assets/Gods/Devotion Before the Golden Mace.webp';
import godHanumanGoldImg from '@/assets/Gods/Devotional Hanuman in Golden Splendor.webp';
import { WALL_GALLERY_PHOTOS } from '@/data/wallGalleryPhotos';
import type {
  CollectionCategory,
  CollectionEconomics,
  CollectionFrameSlot,
  FramePricingProduct,
  FrontSheetOption,
  GlobalPricingSettings,
  WalloraCollectionRecord,
} from '@/types/pricingStudio';
import {
  applyRounding,
  calculateProductMetrics,
  loadStudioProducts,
  loadStudioSettings,
} from '@/utils/pricingEngine';

export interface CollectionCategoryMeta {
  id: CollectionCategory;
  title: string;
  shortLabel: string;
  subtitle: string;
}

export const COLLECTION_CATEGORIES_META: CollectionCategoryMeta[] = [
  {
    id: 'mini-frame',
    title: 'Mini Frame Collections',
    shortLabel: 'Mini Frame (3 Pcs)',
    subtitle: 'Three coordinated small frames designed as a cohesive wall trio.',
  },
  {
    id: 'god-wall',
    title: 'God Frame Wall Collections',
    shortLabel: 'God Wall Collection',
    subtitle: 'Sacred devotional multi-frame wall arrangements for pooja & living spaces.',
  },
  {
    id: 'gallery-wall',
    title: 'Gallery Wall Collections',
    shortLabel: 'Gallery Wall (7–10 Pcs)',
    subtitle: 'Architectural 7 to 10-frame mixed-size compositions arranged for full feature walls.',
  },
  {
    id: 'custom-combo',
    title: 'Custom Quantity Combos',
    shortLabel: 'Custom Quantity Combos',
    subtitle: 'Fixed multi-pack frame bundles curated at special direct studio prices.',
  },
  {
    id: 'admin-special',
    title: "Admin's Special Combos",
    shortLabel: "Admin's Special",
    subtitle: 'Signature seasonal bundles and showroom-exclusive combinations.',
  },
];

const ART_5 =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&auto=format&fit=crop&q=80';
const ART_6 =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&auto=format&fit=crop&q=80';
const ART_7 =
  'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=700&auto=format&fit=crop&q=80';
const ART_1 =
  'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=700&auto=format&fit=crop&q=80';
const ART_2 =
  'https://images.unsplash.com/photo-1549887534-1541e9326642?w=700&auto=format&fit=crop&q=80';
const ART_3 =
  'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=700&auto=format&fit=crop&q=80';
const ART_4 =
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80';

export const DEFAULT_ADMIN_COLLECTIONS: WalloraCollectionRecord[] = [
  {
    id: 'col-mini-3-landscape',
    slug: '3-landscape-mini-collection',
    category: 'mini-frame',
    name: '3 Serene Landscapes Mini Trio',
    description:
      'Three compact Clear Glass framed nature & horizon studies styled to mount side-by-side over desks or studio shelves.',
    thumbnail: ART_5,
    roomMockupImage: WALL_GALLERY_PHOTOS.classicTrioMusic,
    material: 'Matte Black Engineered Wood',
    sheet: 'glass',
    published: true,
    active: true,
    featuredOnHomepage: true,
    displayOrder: 1,
    stockQty: 25,
    originalPrice: 549,
    sellingPrice: 289,
    slots: [
      {
        id: 'mc-1',
        productId: 'wlr-7x9-gls-075',
        label: 'Coastal Morning Tide',
        image: ART_5,
        sizeLabel: '7×9"',
        material: 'Matte Black',
        sheet: 'glass',
        quantity: 1,
        xPct: 6,
        yPct: 16,
        widthPct: 26,
        heightPct: 68,
      },
      {
        id: 'mc-2',
        productId: 'wlr-7x9-gls-075',
        label: 'Amber Valley Mist',
        image: ART_6,
        sizeLabel: '7×9"',
        material: 'Matte Black',
        sheet: 'glass',
        quantity: 1,
        xPct: 37,
        yPct: 16,
        widthPct: 26,
        heightPct: 68,
      },
      {
        id: 'mc-3',
        productId: 'wlr-7x9-gls-075',
        label: 'Quiet Sunlit Lounge',
        image: ART_7,
        sizeLabel: '7×9"',
        material: 'Matte Black',
        sheet: 'glass',
        quantity: 1,
        xPct: 68,
        yPct: 16,
        widthPct: 26,
        heightPct: 68,
      },
    ],
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'col-mini-3-art',
    slug: '3-minimalist-art-mini-collection',
    category: 'mini-frame',
    name: '3 Minimalist Study Mini Collection',
    description:
      'Clean contemporary gallery trio with shatterproof acrylic fronts for calm interior corners.',
    thumbnail: ART_1,
    roomMockupImage: WALL_GALLERY_PHOTOS.minimalArchConsole,
    material: 'Natural Oak Wood',
    sheet: 'acrylic',
    published: true,
    active: true,
    featuredOnHomepage: false,
    displayOrder: 2,
    stockQty: 18,
    originalPrice: 799,
    sellingPrice: 549,
    slots: [
      {
        id: 'ma-1',
        productId: 'wlr-6x8-acr-050',
        label: 'Warm Ochre Abstract',
        image: ART_1,
        sizeLabel: '6×8"',
        material: 'Natural Oak',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 6,
        yPct: 18,
        widthPct: 26,
        heightPct: 64,
      },
      {
        id: 'ma-2',
        productId: 'wlr-6x8-acr-050',
        label: 'Nordic Ridge Mist',
        image: ART_2,
        sizeLabel: '6×8"',
        material: 'Natural Oak',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 37,
        yPct: 18,
        widthPct: 26,
        heightPct: 64,
      },
      {
        id: 'ma-3',
        productId: 'wlr-6x8-acr-050',
        label: 'Sculptural Light Form',
        image: ART_3,
        sizeLabel: '6×8"',
        material: 'Natural Oak',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 68,
        yPct: 18,
        widthPct: 26,
        heightPct: 64,
      },
    ],
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'col-god-wall-4',
    slug: 'sacred-bhakti-4-frame-god-wall',
    category: 'god-wall',
    name: 'Sacred Bhakti — 4-Frame God Wall Set',
    description:
      'Harmonized devotional ensemble of Baby Krishna, Shri Rama, and Veer Hanuman artworks on 300 GSM archival stock.',
    thumbnail: godHanumanGoldImg,
    roomMockupImage: WALL_GALLERY_PHOTOS.balancedFiveLiving,
    material: 'Matte Black 0.75" Moulding',
    sheet: 'acrylic',
    published: true,
    active: true,
    featuredOnHomepage: true,
    displayOrder: 3,
    stockQty: 14,
    originalPrice: 1399,
    sellingPrice: 999,
    slots: [
      {
        id: 'gw-1',
        productId: 'wlr-9x13-acr-050',
        label: 'Bal Krishna Butter Pot',
        image: godKrishnaImg,
        sizeLabel: '9×13"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 4,
        yPct: 22,
        widthPct: 21,
        heightPct: 56,
      },
      {
        id: 'gw-2',
        productId: 'wlr-13x19-acr-050',
        label: 'Shri Rama Ornate Bow',
        image: godRamaImg,
        sizeLabel: '13×19"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 28,
        yPct: 12,
        widthPct: 23,
        heightPct: 74,
      },
      {
        id: 'gw-3',
        productId: 'wlr-9x13-acr-050',
        label: 'Hanuman Golden Splendor',
        image: godHanumanGoldImg,
        sizeLabel: '9×13"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 54,
        yPct: 22,
        widthPct: 21,
        heightPct: 56,
      },
      {
        id: 'gw-4',
        productId: 'wlr-9x11-acr-050',
        label: 'Devotion Before Golden Mace',
        image: godHanumanMaceImg,
        sizeLabel: '9×11"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 78,
        yPct: 24,
        widthPct: 19,
        heightPct: 50,
      },
    ],
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'col-gallery-wall-7',
    slug: 'architectural-7-frame-gallery-wall',
    category: 'gallery-wall',
    name: 'Architectural 7-Frame Sofa Collage (1 Big + 2 Med + 4 Small)',
    description:
      'Balanced 7-piece designer wall collage combining 1 Hero 13×19", 2 Medium 9×13", and 4 Accent 6×8" frames with hanging template.',
    thumbnail: WALL_GALLERY_PHOTOS.templateSofaGrid,
    roomMockupImage: WALL_GALLERY_PHOTOS.templateSofaGrid,
    material: 'Matte Black Solid Wood',
    sheet: 'acrylic',
    published: true,
    active: true,
    featuredOnHomepage: true,
    displayOrder: 4,
    stockQty: 10,
    originalPrice: 2299,
    sellingPrice: 1599,
    slots: [
      {
        id: 'gl-1',
        productId: 'wlr-13x19-acr-050',
        label: 'Hero Focal 13×19"',
        image: ART_4,
        sizeLabel: '13×19"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 37,
        yPct: 14,
        widthPct: 26,
        heightPct: 70,
      },
      {
        id: 'gl-2',
        productId: 'wlr-9x13-acr-050',
        label: 'Left Tall 9×13"',
        image: ART_2,
        sizeLabel: '9×13"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 16,
        yPct: 14,
        widthPct: 18,
        heightPct: 48,
      },
      {
        id: 'gl-3',
        productId: 'wlr-9x13-acr-050',
        label: 'Right Tall 9×13"',
        image: ART_1,
        sizeLabel: '9×13"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 66,
        yPct: 14,
        widthPct: 18,
        heightPct: 48,
      },
      {
        id: 'gl-4',
        productId: 'wlr-6x8-acr-050',
        label: 'Small Accent L1',
        image: ART_3,
        sizeLabel: '6×8"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 4,
        yPct: 18,
        widthPct: 10,
        heightPct: 30,
      },
      {
        id: 'gl-5',
        productId: 'wlr-6x8-acr-050',
        label: 'Small Accent L2',
        image: ART_5,
        sizeLabel: '6×8"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 4,
        yPct: 54,
        widthPct: 10,
        heightPct: 30,
      },
      {
        id: 'gl-6',
        productId: 'wlr-6x8-acr-050',
        label: 'Small Accent R1',
        image: ART_6,
        sizeLabel: '6×8"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 86,
        yPct: 18,
        widthPct: 10,
        heightPct: 30,
      },
      {
        id: 'gl-7',
        productId: 'wlr-6x8-acr-050',
        label: 'Small Accent R2',
        image: ART_7,
        sizeLabel: '6×8"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 1,
        xPct: 86,
        yPct: 54,
        widthPct: 10,
        heightPct: 30,
      },
    ],
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'col-qty-5x-9x13',
    slug: '5-pieces-9x13-studio-pack',
    category: 'custom-combo',
    name: 'Studio Value Pack — 5 × 9×13" Frames',
    description:
      'Fixed 5-piece bundle of 9×13 inch Acrylic frames (with 8×12" 300 GSM posters) for symmetric wall grids.',
    thumbnail: WALL_GALLERY_PHOTOS.balancedFiveLiving,
    roomMockupImage: WALL_GALLERY_PHOTOS.balancedFiveLiving,
    material: 'Matte Black 0.75" Moulding',
    sheet: 'acrylic',
    published: true,
    active: true,
    featuredOnHomepage: true,
    displayOrder: 5,
    stockQty: 30,
    originalPrice: 1245,
    sellingPrice: 899,
    slots: [
      {
        id: 'qc-1',
        productId: 'wlr-9x13-acr-050',
        label: '9×13" Frame Pack',
        image: ART_4,
        sizeLabel: '9×13"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 5,
        xPct: 8,
        yPct: 22,
        widthPct: 15,
        heightPct: 56,
      },
    ],
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'col-special-collector',
    slug: 'admin-special-2-big-4-medium-combo',
    category: 'admin-special',
    name: "Founder's Pick — 2× 13×19\" + 4× 9×13\" Mega Wall Set",
    description:
      'Admin curated 6-frame living room & office statement bundle engineered for sharp savings and protected margin.',
    thumbnail: WALL_GALLERY_PHOTOS.mixMatchLiving,
    roomMockupImage: WALL_GALLERY_PHOTOS.mixMatchLiving,
    material: 'Matte Black Solid Wood',
    sheet: 'acrylic',
    published: true,
    active: true,
    featuredOnHomepage: true,
    displayOrder: 6,
    stockQty: 12,
    originalPrice: 2499,
    sellingPrice: 1899,
    slots: [
      {
        id: 'as-1',
        productId: 'wlr-13x19-acr-050',
        label: '13×19" Hero Frames',
        image: ART_5,
        sizeLabel: '13×19"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 2,
        xPct: 10,
        yPct: 14,
        widthPct: 24,
        heightPct: 68,
      },
      {
        id: 'as-2',
        productId: 'wlr-9x13-acr-050',
        label: '9×13" Flanking Frames',
        image: ART_2,
        sizeLabel: '9×13"',
        material: 'Matte Black',
        sheet: 'acrylic',
        quantity: 4,
        xPct: 40,
        yPct: 20,
        widthPct: 16,
        heightPct: 52,
      },
    ],
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-27T10:00:00.000Z',
  },
];

const STORAGE_COLLECTIONS_KEY = 'wallora_admin_collections_v2';
const COLLECTIONS_UPDATED_EVENT = 'wallora-collections-updated';

export function loadCollections(): WalloraCollectionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_COLLECTIONS_KEY);
    if (!raw) return DEFAULT_ADMIN_COLLECTIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ADMIN_COLLECTIONS;
  } catch {
    return DEFAULT_ADMIN_COLLECTIONS;
  }
}

export function saveCollections(records: WalloraCollectionRecord[]): void {
  try {
    localStorage.setItem(STORAGE_COLLECTIONS_KEY, JSON.stringify(records));
    window.dispatchEvent(new Event(COLLECTIONS_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function resetCollectionsToDefault(): WalloraCollectionRecord[] {
  try {
    localStorage.removeItem(STORAGE_COLLECTIONS_KEY);
    window.dispatchEvent(new Event(COLLECTIONS_UPDATED_EVENT));
  } catch {
    // ignore errors
  }
  return DEFAULT_ADMIN_COLLECTIONS;
}

/**
 * Generates an evenly spaced Gallery Wall canvas layout for (bigQty + medQty + smallQty) frames.
 */
export function generateGalleryPresetSlots(
  bigQty: number,
  medQty: number,
  smallQty: number,
  products: FramePricingProduct[],
  defaultSheet: FrontSheetOption = 'acrylic'
): CollectionFrameSlot[] {
  const bigProd =
    products.find((p) => p.frameSize === '13×19' || p.frameSize === '12×18' || p.frameSize === 'A3') ||
    products[products.length - 1];
  const medProd =
    products.find((p) => p.frameSize === '9×13' || p.frameSize === '9×11' || p.frameSize === 'A4') ||
    products[1] ||
    products[0];
  const smallProd =
    products.find((p) => p.frameSize === '6×8' || p.frameSize === '7×9' || p.frameSize === 'A5') ||
    products[0];

  const slots: CollectionFrameSlot[] = [];
  const total = bigQty + medQty + smallQty;
  const cols = Math.min(5, Math.max(3, Math.ceil(total / 2)));

  const itemsList: Array<{ prod: FramePricingProduct; role: string; w: number; h: number }> = [];
  for (let i = 0; i < bigQty && bigProd; i++) {
    itemsList.push({ prod: bigProd, role: `Big ${bigProd.frameSize}`, w: 20, h: 52 });
  }
  for (let i = 0; i < medQty && medProd; i++) {
    itemsList.push({ prod: medProd, role: `Med ${medProd.frameSize}`, w: 16, h: 42 });
  }
  for (let i = 0; i < smallQty && smallProd; i++) {
    itemsList.push({ prod: smallProd, role: `Small ${smallProd.frameSize}`, w: 12, h: 32 });
  }

  const galleryImgs = [ART_4, ART_2, ART_1, ART_3, ART_5, ART_6, ART_7];

  itemsList.forEach((entry, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cellW = 92 / cols;
    const xPct = Math.round(4 + col * cellW + (cellW - entry.w) / 2);
    const yPct = row === 0 ? 8 : 56;
    slots.push({
      id: `slot-${Date.now()}-${idx}`,
      productId: entry.prod.id,
      label: `${entry.role} #${idx + 1}`,
      image: entry.prod.thumbnail || galleryImgs[idx % galleryImgs.length],
      sizeLabel: entry.prod.frameSize,
      material: entry.prod.material,
      sheet: defaultSheet,
      quantity: 1,
      xPct: Math.min(86, Math.max(2, xPct)),
      yPct,
      widthPct: entry.w,
      heightPct: entry.h,
    });
  });

  return slots;
}

/**
 * Integrates every Collection directly with the central Products + GlobalSettings pricing engine.
 */
export function evaluateCollectionEconomics(
  collection: WalloraCollectionRecord,
  products: FramePricingProduct[],
  globals: GlobalPricingSettings
): CollectionEconomics {
  const productMap = new Map(products.map((p) => [p.id, p]));

  let totalFramesCount = 0;
  let totalRawCost = 0;
  let totalMdfCost = 0;
  let totalSheetCost = 0;
  let totalPosterCost = 0;
  let totalOtherCost = 0;
  let standaloneValueTotal = 0;
  let hasGlass = collection.sheet === 'glass';

  for (const slot of collection.slots) {
    const qty = Math.max(1, slot.quantity || 1);
    const prod = productMap.get(slot.productId) || products[0];
    if (!prod) continue;

    const effSheet = slot.sheet || collection.sheet;
    if (effSheet === 'glass') hasGlass = true;

    const mdf = prod.rawIncludesMdf ? 0 : prod.mdfCost;
    const sheetCost = effSheet === 'acrylic' ? prod.acrylicCost : prod.glassCost;

    totalFramesCount += qty;
    totalRawCost += prod.rawFrameCost * qty;
    totalMdfCost += mdf * qty;
    totalSheetCost += sheetCost * qty;
    totalPosterCost += prod.posterCost * qty;
    totalOtherCost += prod.otherExpenses * qty;

    const m = calculateProductMetrics(prod, globals);
    const unitSelling =
      effSheet === 'acrylic'
        ? m.acrylicComparison.onlineMetrics.finalSellingPrice
        : m.glassComparison.onlineMetrics.finalSellingPrice;
    standaloneValueTotal += unitSelling * qty;
  }

  const totalProductCost =
    totalRawCost + totalMdfCost + totalSheetCost + totalPosterCost + totalOtherCost;

  const packagingCost =
    collection.customPackingCost !== undefined
      ? collection.customPackingCost
      : totalFramesCount === 0
        ? 0
        : totalFramesCount * globals.comboPerItemPackCost +
          (hasGlass ? globals.glassPackingSurcharge : globals.acrylicPackingCost);

  const shippingCost =
    collection.customShippingCost !== undefined
      ? collection.customShippingCost
      : totalFramesCount === 0
        ? 0
        : globals.comboBaseShippingCost + Math.max(0, totalFramesCount - 2) * 12;

  const sellingPrice = Math.max(0, collection.sellingPrice || 0);
  const feePct = globals.platformCommissionPct + globals.paymentFeePct;
  const platformCharges = (sellingPrice * feePct) / 100;
  const rtoReserve = (sellingPrice * globals.rtoReservePct) / 100;

  const totalComboCost =
    totalProductCost + packagingCost + shippingCost + platformCharges + rtoReserve;
  const netProfit = sellingPrice - totalComboCost;
  const netProfitMarginPct = sellingPrice > 0 ? (netProfit / sellingPrice) * 100 : 0;

  // Recommended safe price keeping minAcceptableMarginPct
  const fixedComboCost = totalProductCost + packagingCost + shippingCost;
  const safeSlice = Math.min(90, globals.minAcceptableMarginPct + feePct + globals.rtoReservePct);
  const rawSafePrice = fixedComboCost / Math.max(0.1, 1 - safeSlice / 100);
  const recommendedSafeSellingPrice = applyRounding(rawSafePrice, globals.roundingRule);

  return {
    totalFramesCount,
    totalRawCost: Number(totalRawCost.toFixed(2)),
    totalMdfCost: Number(totalMdfCost.toFixed(2)),
    totalSheetCost: Number(totalSheetCost.toFixed(2)),
    totalPosterCost: Number(totalPosterCost.toFixed(2)),
    totalOtherCost: Number(totalOtherCost.toFixed(2)),
    totalProductCost: Number(totalProductCost.toFixed(2)),
    packagingCost: Number(packagingCost.toFixed(2)),
    shippingCost: Number(shippingCost.toFixed(2)),
    platformCharges: Number(platformCharges.toFixed(2)),
    rtoReserve: Number(rtoReserve.toFixed(2)),
    totalComboCost: Number(totalComboCost.toFixed(2)),
    sellingPrice: Number(sellingPrice.toFixed(2)),
    standaloneValueTotal: Number(standaloneValueTotal.toFixed(2)),
    netProfit: Number(netProfit.toFixed(2)),
    netProfitMarginPct: Number(netProfitMarginPct.toFixed(2)),
    marginBelowMinimum: netProfitMarginPct < globals.minAcceptableMarginPct,
    recommendedSafeSellingPrice,
  };
}

export function useWalloraCollections() {
  const [collections, setCollections] = useState<WalloraCollectionRecord[]>(() =>
    loadCollections()
  );
  const [products, setProducts] = useState<FramePricingProduct[]>(() => loadStudioProducts());
  const [settings, setSettings] = useState<GlobalPricingSettings>(() => loadStudioSettings());

  useEffect(() => {
    const sync = () => {
      setCollections(loadCollections());
      setProducts(loadStudioProducts());
      setSettings(loadStudioSettings());
    };
    window.addEventListener(COLLECTIONS_UPDATED_EVENT, sync);
    window.addEventListener('wallora-studio-products-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(COLLECTIONS_UPDATED_EVENT, sync);
      window.removeEventListener('wallora-studio-products-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const persistCollections = (next: WalloraCollectionRecord[]) => {
    setCollections(next);
    saveCollections(next);
  };

  return {
    collections,
    products,
    settings,
    persistCollections,
    resetToDefaults: () => {
      const fresh = resetCollectionsToDefault();
      setCollections(fresh);
    },
  };
}
