import type { FrameDesignId } from './frameDesigns';
import { WALL_GALLERY_PHOTOS } from './wallGalleryPhotos';

export type ShopCollectionSlug =
  | 'all'
  | 'a3-frames'
  | 'a4-frames'
  | 'a5-frames'
  | 'custom-frames'
  | 'gallery-walls'
  | 'multi-frame-sets'
  | 'individual-frames';

export type FrameSizeType = '13×19"' | '9×13"' | '9×11"' | 'Custom' | 'Multi-Set';
export type FrameColorType = 'Matte Black' | 'Dark Chocolate' | 'Warm Oak' | 'Champagne Gold' | 'Ivory White';
export type FrameStyleType = 'Minimalist' | 'Gallery Classic' | 'Floating' | 'Beveled';

export interface FrameCatalogItem {
  id: string;
  title: string;
  slug: string;
  categorySlug: Exclude<ShopCollectionSlug, 'all' | 'gallery-walls'>;
  categoryLabel: string;
  size: FrameSizeType;
  dimensions: string;
  innerDimensions: string;
  color: FrameColorType;
  material: 'Solid Teak Wood' | 'Engineered Matte Wood' | 'Anodized Aluminum';
  style: FrameStyleType;
  frameDesignId?: FrameDesignId;
  hasWhitePati?: boolean;
  frameCount: number;
  price: number;
  originalPrice: number;
  image: string;
  galleryImages: string[];
  rating: number;
  reviews: number;
  isBestSeller?: boolean;
  description: string;
}

export interface ShopCategoryMeta {
  slug: ShopCollectionSlug;
  title: string;
  subtitle: string;
  description: string;
}

export const SHOP_COLLECTION_META: Record<ShopCollectionSlug, ShopCategoryMeta> = {
  all: {
    slug: 'all',
    title: 'All WALLORA Frames & Collections',
    subtitle: 'Handcrafted Wood & Gallery Sets',
    description:
      'Explore museum-grade individual photo frames, custom-sized profiles, and curated gallery wall collage collections.',
  },
  'a3-frames': {
    slug: 'a3-frames',
    title: '13 × 19 Photo Frames',
    subtitle: 'Largest Frame • Poster: A3 (12 × 18 in)',
    description:
      'Our largest statement frames crafted for A3 (12 × 18 in) posters in living rooms, feature walls, and architectural displays.',
  },
  'a4-frames': {
    slug: 'a4-frames',
    title: '9 × 13 Photo Frames',
    subtitle: 'Standard Wall Frame • Poster: A4 (8 × 12 in)',
    description:
      'Versatile everyday 9 × 13 inch wall and tabletop frames tailored for A4 (8 × 12 in) posters with glass or acrylic fronts.',
  },
  'a5-frames': {
    slug: 'a5-frames',
    title: '9 × 11 Photo Frames',
    subtitle: 'Compact Portrait Frame • Poster: 8 × 10 in',
    description:
      'Balanced 9 × 11 inch frames designed for 8 × 10 in prints, bedside tables, workspaces, and gallery grids.',
  },
  'custom-frames': {
    slug: 'custom-frames',
    title: 'Custom Photo Frames',
    subtitle: 'Made-to-Measure Width & Height',
    description:
      'Specify exact dimensions in centimetres or inches, upload your photograph, and preview live.',
  },
  'gallery-walls': {
    slug: 'gallery-walls',
    title: 'Gallery Wall Collections',
    subtitle: '12 Curated Multi-Frame Arrangements',
    description:
      'Pre-planned gallery wall sets complete with hanging templates, hardware, and balanced frame proportions.',
  },
  'multi-frame-sets': {
    slug: 'multi-frame-sets',
    title: 'Multi-Frame Sets',
    subtitle: 'Coordinated Pairs, Trios & Quartets',
    description:
      'Matching frame bundles curated for cohesive symmetry across living spaces and hallways.',
  },
  'individual-frames': {
    slug: 'individual-frames',
    title: 'Individual Wall Frames',
    subtitle: 'Single Architectural Mouldings',
    description:
      'Purchase standalone 13×19", 9×13", or 9×11" frames individually in Dark Chocolate, Matte Black, Oak, or Gold.',
  },
};

export interface SizeCardMeta {
  id: string;
  title: string;
  dimensions: string;
  startingPrice: number;
  slug: ShopCollectionSlug;
  image: string;
  frameColor: 'black' | 'wood' | 'gold' | 'white';
}

export const SHOP_BY_SIZE_CARDS: SizeCardMeta[] = [
  {
    id: 'size-13x19',
    title: '13 × 19 Frames',
    dimensions: '13 × 19 in Frame • Poster: A3 (12 × 18 in)',
    startingPrice: 499,
    slug: 'a3-frames',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80',
    frameColor: 'black',
  },
  {
    id: 'size-9x13',
    title: '9 × 13 Frames',
    dimensions: '9 × 13 in Frame • Poster: A4 (8 × 12 in)',
    startingPrice: 199,
    slug: 'a4-frames',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=700&auto=format&fit=crop&q=80',
    frameColor: 'wood',
  },
  {
    id: 'size-9x11',
    title: '9 × 11 Frames',
    dimensions: '9 × 11 in Frame • Poster: 8 × 10 in',
    startingPrice: 169,
    slug: 'a5-frames',
    image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=700&auto=format&fit=crop&q=80',
    frameColor: 'gold',
  },
  {
    id: 'size-custom',
    title: 'Custom Size Frames',
    dimensions: 'Tailored inches / cm + Image Upload',
    startingPrice: 299,
    slug: 'custom-frames',
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=700&auto=format&fit=crop&q=80',
    frameColor: 'black',
  },
];

export const FRAME_CATALOG: FrameCatalogItem[] = [
  {
    id: 'fr-a3-black-minimal',
    title: 'Milan Matte Black 13×19" Frame',
    slug: 'milan-matte-black-13x19-frame',
    categorySlug: 'a3-frames',
    categoryLabel: '13 × 19 Photo Frames',
    size: '13×19"',
    dimensions: 'Frame 13 × 19 in',
    innerDimensions: 'Poster: A3 (12 × 18 in)',
    color: 'Matte Black',
    material: 'Solid Teak Wood',
    style: 'Minimalist',
    frameDesignId: 'classic-borderless',
    hasWhitePati: false,
    frameCount: 1,
    price: 549,
    originalPrice: 899,
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 148,
    isBestSeller: true,
    description:
      'Normal borderless 13×19" matte black frame built for A3 (12 × 18 in) posters with anti-glare acrylic or clear glass.',
  },
  {
    id: 'fr-a3-white-pati-classic',
    title: 'Milan White Pati Premium 13×19" Frame',
    slug: 'milan-white-pati-premium-13x19-frame',
    categorySlug: 'a3-frames',
    categoryLabel: '13 × 19 Photo Frames',
    size: '13×19"',
    dimensions: 'Frame 13 × 19 in',
    innerDimensions: 'Poster: A3 (12 × 18 in) + White Pati',
    color: 'Matte Black',
    material: 'Solid Teak Wood',
    style: 'Gallery Classic',
    frameDesignId: 'white-pati-classic',
    hasWhitePati: true,
    frameCount: 1,
    price: 699,
    originalPrice: 1099,
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 5.0,
    reviews: 132,
    isBestSeller: true,
    description:
      'Premium 13×19" matte black frame featuring acid-free beveled white pati border around A3 (12 × 18 in) artwork.',
  },
  {
    id: 'fr-a3-white-pati-museum',
    title: 'Gallery Museum Wide Pati 13×19" Frame',
    slug: 'gallery-museum-wide-pati-13x19-frame',
    categorySlug: 'a3-frames',
    categoryLabel: '13 × 19 Photo Frames',
    size: '13×19"',
    dimensions: 'Frame 13 × 19 in',
    innerDimensions: 'Poster: A3 (12 × 18 in) + Wide Mat',
    color: 'Matte Black',
    material: 'Solid Teak Wood',
    style: 'Gallery Classic',
    frameDesignId: 'white-pati-museum',
    hasWhitePati: true,
    frameCount: 1,
    price: 749,
    originalPrice: 1149,
    image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 5.0,
    reviews: 94,
    isBestSeller: true,
    description:
      'Flagship wide white pati exhibition frame (13×19") crafted for A3 (12 × 18 in) fine art prints.',
  },
  {
    id: 'fr-a3-chocolate-walnut',
    title: 'Kyoto Dark Chocolate 13×19" Gallery Frame',
    slug: 'kyoto-dark-chocolate-13x19-frame',
    categorySlug: 'a3-frames',
    categoryLabel: '13 × 19 Photo Frames',
    size: '13×19"',
    dimensions: 'Frame 13 × 19 in',
    innerDimensions: 'Poster: A3 (12 × 18 in)',
    color: 'Dark Chocolate',
    material: 'Solid Teak Wood',
    style: 'Gallery Classic',
    frameCount: 1,
    price: 599,
    originalPrice: 949,
    image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 112,
    isBestSeller: true,
    description:
      'Deep espresso chocolate finish 13×19" frame tailored for A3 (12 × 18 in) posters.',
  },
  {
    id: 'fr-a3-champagne-gold',
    title: 'Sienna Brushed Gold 13×19" Statement Frame',
    slug: 'sienna-brushed-gold-13x19-frame',
    categorySlug: 'a3-frames',
    categoryLabel: '13 × 19 Photo Frames',
    size: '13×19"',
    dimensions: 'Frame 13 × 19 in',
    innerDimensions: 'Poster: A3 (12 × 18 in)',
    color: 'Champagne Gold',
    material: 'Anodized Aluminum',
    style: 'Floating',
    frameCount: 1,
    price: 649,
    originalPrice: 999,
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1549887534-1541e9326642?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.8,
    reviews: 76,
    description:
      'Brushed champagne gold metallic 13×19" profile tailored for A3 (12 × 18 in) prints and luxury living spaces.',
  },
  {
    id: 'fr-a4-chocolate-classic',
    title: 'Oslo Dark Chocolate 9×13" Frame',
    slug: 'oslo-dark-chocolate-9x13-frame',
    categorySlug: 'a4-frames',
    categoryLabel: '9 × 13 Photo Frames',
    size: '9×13"',
    dimensions: 'Frame 9 × 13 in',
    innerDimensions: 'Poster: A4 (8 × 12 in)',
    color: 'Dark Chocolate',
    material: 'Solid Teak Wood',
    style: 'Gallery Classic',
    frameCount: 1,
    price: 299,
    originalPrice: 499,
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 214,
    isBestSeller: true,
    description:
      '9 × 13 in solid wood frame sized for A4 (8 × 12 in) posters with tabletop easel and wall hanger.',
  },
  {
    id: 'fr-a4-matte-black',
    title: 'Studio Matte Black 9×13" Frame',
    slug: 'studio-matte-black-9x13-frame',
    categorySlug: 'a4-frames',
    categoryLabel: '9 × 13 Photo Frames',
    size: '9×13"',
    dimensions: 'Frame 9 × 13 in',
    innerDimensions: 'Poster: A4 (8 × 12 in)',
    color: 'Matte Black',
    material: 'Engineered Matte Wood',
    style: 'Minimalist',
    frameDesignId: 'acrylic-borderless',
    hasWhitePati: false,
    frameCount: 1,
    price: 249,
    originalPrice: 449,
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 320,
    isBestSeller: true,
    description:
      'Normal borderless satin black 9×13" profile built for A4 (8 × 12 in) posters — ready to hang vertically or horizontally.',
  },
  {
    id: 'fr-a4-white-pati-classic',
    title: 'Studio White Pati Premium 9×13" Frame',
    slug: 'studio-white-pati-premium-9x13-frame',
    categorySlug: 'a4-frames',
    categoryLabel: '9 × 13 Photo Frames',
    size: '9×13"',
    dimensions: 'Frame 9 × 13 in',
    innerDimensions: 'Poster: A4 (8 × 12 in) + White Pati',
    color: 'Matte Black',
    material: 'Solid Teak Wood',
    style: 'Gallery Classic',
    frameDesignId: 'white-pati-classic',
    hasWhitePati: true,
    frameCount: 1,
    price: 349,
    originalPrice: 599,
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 5.0,
    reviews: 176,
    isBestSeller: true,
    description:
      'Premium 9×13" black frame crafted with beveled white pati border for A4 (8 × 12 in) portrait and minimalist prints.',
  },
  {
    id: 'fr-a4-warm-oak',
    title: 'Nordic Warm Oak 9×13" Frame',
    slug: 'nordic-warm-oak-9x13-frame',
    categorySlug: 'a4-frames',
    categoryLabel: '9 × 13 Photo Frames',
    size: '9×13"',
    dimensions: 'Frame 9 × 13 in',
    innerDimensions: 'Poster: A4 (8 × 12 in)',
    color: 'Warm Oak',
    material: 'Solid Teak Wood',
    style: 'Beveled',
    frameCount: 1,
    price: 329,
    originalPrice: 549,
    image: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.8,
    reviews: 94,
    description:
      'Warm Scandinavian wood grain finish crafted for sunlit interiors and A4 (8 × 12 in) prints.',
  },
  {
    id: 'fr-a5-ivory-desk',
    title: 'Linen Ivory 9×11" Desk & Wall Frame',
    slug: 'linen-ivory-9x11-frame',
    categorySlug: 'a5-frames',
    categoryLabel: '9 × 11 Photo Frames',
    size: '9×11"',
    dimensions: 'Frame 9 × 11 in',
    innerDimensions: 'Poster: 8 × 10 in',
    color: 'Ivory White',
    material: 'Engineered Matte Wood',
    style: 'Minimalist',
    frameCount: 1,
    price: 199,
    originalPrice: 349,
    image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.8,
    reviews: 82,
    description:
      'Compact 9 × 11 in profile tailored for 8 × 10 in prints with brass easel stand and concealed wall hanger.',
  },
  {
    id: 'fr-a5-gold-bevel',
    title: 'Aurelia Champagne Gold 9×11" Frame',
    slug: 'aurelia-champagne-gold-9x11-frame',
    categorySlug: 'a5-frames',
    categoryLabel: '9 × 11 Photo Frames',
    size: '9×11"',
    dimensions: 'Frame 9 × 11 in',
    innerDimensions: 'Poster: 8 × 10 in',
    color: 'Champagne Gold',
    material: 'Anodized Aluminum',
    style: 'Beveled',
    frameCount: 1,
    price: 229,
    originalPrice: 399,
    image: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 65,
    description:
      'Intimate tabletop & gallery accent 9×11" frame in satin champagne gold for 8 × 10 in artwork.',
  },
  {
    id: 'fr-set-duo-black',
    title: 'Architectural 13×19" Pair (Set of 2)',
    slug: 'architectural-13x19-pair-set',
    categorySlug: 'multi-frame-sets',
    categoryLabel: 'Multi-Frame Sets',
    size: 'Multi-Set',
    dimensions: '2× 13 × 19 in Frames',
    innerDimensions: 'Poster: 2× A3 (12 × 18 in)',
    color: 'Matte Black',
    material: 'Solid Teak Wood',
    style: 'Minimalist',
    frameCount: 2,
    price: 1099,
    originalPrice: 1699,
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 108,
    isBestSeller: true,
    description:
      'Matching diptych pair of 13×19" matte black frames crafted for A3 (12 × 18 in) posters.',
  },
  {
    id: 'fr-set-quartet-chocolate',
    title: 'Heritage Walnut Quartet (Set of 4 9×13")',
    slug: 'heritage-walnut-quartet-set',
    categorySlug: 'multi-frame-sets',
    categoryLabel: 'Multi-Frame Sets',
    size: 'Multi-Set',
    dimensions: '4× 9 × 13 in Frames',
    innerDimensions: 'Poster: 4× A4 (8 × 12 in)',
    color: 'Dark Chocolate',
    material: 'Solid Teak Wood',
    style: 'Gallery Classic',
    frameCount: 4,
    price: 1099,
    originalPrice: 1799,
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 89,
    description:
      'Coordinated quartet of four 9×13" Dark Chocolate frames with spacing guide for A4 (8 × 12 in) posters.',
  },
  {
    id: 'fr-custom-atelier',
    title: 'Atelier Custom-Size Solid Wood Frame',
    slug: 'atelier-custom-size-frame',
    categorySlug: 'custom-frames',
    categoryLabel: 'Custom Photo Frames',
    size: 'Custom',
    dimensions: 'Custom Width × Height (in / cm)',
    innerDimensions: 'Tailored to your artwork',
    color: 'Dark Chocolate',
    material: 'Solid Teak Wood',
    style: 'Beveled',
    frameCount: 1,
    price: 399,
    originalPrice: 649,
    image: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 5.0,
    reviews: 162,
    description:
      'Hand-cut to your exact measurements with choice of museum white mat, finish, and custom photo printing.',
  },
  {
    id: 'fr-indiv-floating-oak',
    title: 'Gallery Floating Oak 9×13" Individual Frame',
    slug: 'gallery-floating-oak-frame',
    categorySlug: 'individual-frames',
    categoryLabel: 'Individual Wall Frames',
    size: '9×13"',
    dimensions: 'Frame 9 × 13 in',
    innerDimensions: 'Poster: A4 (8 × 12 in)',
    color: 'Warm Oak',
    material: 'Solid Teak Wood',
    style: 'Floating',
    frameCount: 1,
    price: 379,
    originalPrice: 599,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.8,
    reviews: 57,
    description:
      'Depth-recessed 9×13" Warm Oak frame sized for A4 (8 × 12 in) posters.',
  },
];

export interface CustomerReview {
  id: string;
  name: string;
  city: string;
  rating: number;
  productPurchased: string;
  comment: string;
  avatar: string;
  productImage: string;
}

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    name: 'Ananya Deshmukh',
    city: 'Mumbai',
    rating: 5,
    productPurchased: 'Balanced Five Gallery Wall (Matte Black)',
    comment:
      'The hanging template made arranging all five frames above our linen sofa effortless. The matte finish looks genuinely architectural.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    productImage: WALL_GALLERY_PHOTOS.balancedFiveLiving,
  },
  {
    id: 'rev-2',
    name: 'Raghavendra Nair',
    city: 'Bengaluru',
    rating: 5,
    productPurchased: 'Kyoto Dark Chocolate A3 Frame',
    comment:
      'Zero glare on the acrylic front and the dark chocolate wood grain blends seamlessly with our teak dining console. Packaging was rock solid.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    productImage: WALL_GALLERY_PHOTOS.gooseWarmSideboard,
  },
  {
    id: 'rev-3',
    name: 'Meera Kapoor',
    city: 'New Delhi',
    rating: 5,
    productPurchased: 'Custom Size Frame (16 × 22 in)',
    comment:
      'Uploaded a family portrait and ordered a custom champagne gold frame. Cut to exact millimetres and delivered ready to hang.',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    productImage: WALL_GALLERY_PHOTOS.mixMatchLiving,
  },
];
