import type { FrameDesignId } from './frameDesigns';

export type ShopCollectionSlug =
  | 'all'
  | 'a3-frames'
  | 'a4-frames'
  | 'a5-frames'
  | 'custom-frames'
  | 'gallery-walls'
  | 'multi-frame-sets'
  | 'individual-frames';

export type FrameSizeType = 'A3' | 'A4' | 'A5' | 'Custom' | 'Multi-Set';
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
    title: 'A3 Photo Frames',
    subtitle: '29.7 × 42 cm Display Profiles',
    description:
      'Generous statement frames built for living rooms, feature walls, and architectural prints.',
  },
  'a4-frames': {
    slug: 'a4-frames',
    title: 'A4 Photo Frames',
    subtitle: '21 × 29.7 cm Classic Proportions',
    description:
      'Versatile everyday wall and tabletop frames with crystal-clear shatterproof acrylic fronts.',
  },
  'a5-frames': {
    slug: 'a5-frames',
    title: 'A5 Photo Frames',
    subtitle: '14.8 × 21 cm Compact Accent Frames',
    description:
      'Refined compact frames crafted for bedside tables, bookshelves, and intimate collage accents.',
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
      'Purchase standalone A3, A4, or A5 frames individually in Chocolate Walnut, Matte Black, Oak, or Gold.',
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
    id: 'size-a3',
    title: 'A3 Frames',
    dimensions: '29.7 × 42 cm (11.7 × 16.5 in)',
    startingPrice: 449,
    slug: 'a3-frames',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80',
    frameColor: 'black',
  },
  {
    id: 'size-a4',
    title: 'A4 Frames',
    dimensions: '21 × 29.7 cm (8.3 × 11.7 in)',
    startingPrice: 249,
    slug: 'a4-frames',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=700&auto=format&fit=crop&q=80',
    frameColor: 'wood',
  },
  {
    id: 'size-a5',
    title: 'A5 Frames',
    dimensions: '14.8 × 21 cm (5.8 × 8.3 in)',
    startingPrice: 179,
    slug: 'a5-frames',
    image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=700&auto=format&fit=crop&q=80',
    frameColor: 'gold',
  },
  {
    id: 'size-custom',
    title: 'Custom Size Frames',
    dimensions: 'Tailored cm or inches + Image Upload',
    startingPrice: 299,
    slug: 'custom-frames',
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=700&auto=format&fit=crop&q=80',
    frameColor: 'black',
  },
];

export const FRAME_CATALOG: FrameCatalogItem[] = [
  {
    id: 'fr-a3-black-minimal',
    title: 'Milan Matte Black A3 Frame',
    slug: 'milan-matte-black-a3-frame',
    categorySlug: 'a3-frames',
    categoryLabel: 'A3 Photo Frames',
    size: 'A3',
    dimensions: 'Outer 33 × 45 cm',
    innerDimensions: '29.7 × 42 cm (A3)',
    color: 'Matte Black',
    material: 'Solid Teak Wood',
    style: 'Minimalist',
    frameDesignId: 'classic-borderless',
    hasWhitePati: false,
    frameCount: 1,
    price: 499,
    originalPrice: 799,
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 148,
    isBestSeller: true,
    description:
      'Normal borderless black profile without white pati — slim architectural matte black moulding crafted with shatterproof anti-glare acrylic.',
  },
  {
    id: 'fr-a3-white-pati-classic',
    title: 'Milan White Pati Premium A3 Frame',
    slug: 'milan-white-pati-premium-a3-frame',
    categorySlug: 'a3-frames',
    categoryLabel: 'A3 Photo Frames',
    size: 'A3',
    dimensions: 'Outer 33 × 45 cm',
    innerDimensions: '29.7 × 42 cm + White Pati Mat',
    color: 'Matte Black',
    material: 'Solid Teak Wood',
    style: 'Gallery Classic',
    frameDesignId: 'white-pati-classic',
    hasWhitePati: true,
    frameCount: 1,
    price: 649,
    originalPrice: 999,
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 5.0,
    reviews: 132,
    isBestSeller: true,
    description:
      'Premium A3 matte black frame featuring our acid-free beveled white pati border (passe-partout) for gallery-style depth.',
  },
  {
    id: 'fr-a3-white-pati-museum',
    title: 'Gallery Museum Wide Pati A3 Frame',
    slug: 'gallery-museum-wide-pati-a3-frame',
    categorySlug: 'a3-frames',
    categoryLabel: 'A3 Photo Frames',
    size: 'A3',
    dimensions: 'Outer 35 × 47 cm',
    innerDimensions: 'Wide Museum White Pati Mat',
    color: 'Matte Black',
    material: 'Solid Teak Wood',
    style: 'Gallery Classic',
    frameDesignId: 'white-pati-museum',
    hasWhitePati: true,
    frameCount: 1,
    price: 699,
    originalPrice: 1099,
    image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 5.0,
    reviews: 94,
    isBestSeller: true,
    description:
      'Our flagship wide white pati exhibition frame with deep conservatory bevel cut for collector prints and fine photography.',
  },
  {
    id: 'fr-a3-chocolate-walnut',
    title: 'Kyoto Dark Chocolate A3 Gallery Frame',
    slug: 'kyoto-dark-chocolate-a3-frame',
    categorySlug: 'a3-frames',
    categoryLabel: 'A3 Photo Frames',
    size: 'A3',
    dimensions: 'Outer 33 × 45 cm',
    innerDimensions: '29.7 × 42 cm (A3)',
    color: 'Dark Chocolate',
    material: 'Solid Teak Wood',
    style: 'Gallery Classic',
    frameCount: 1,
    price: 549,
    originalPrice: 899,
    image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 112,
    isBestSeller: true,
    description:
      'Deep espresso chocolate finish with beveled inner lip and removable museum passe-partout mat.',
  },
  {
    id: 'fr-a3-champagne-gold',
    title: 'Sienna Brushed Gold A3 Statement Frame',
    slug: 'sienna-brushed-gold-a3-frame',
    categorySlug: 'a3-frames',
    categoryLabel: 'A3 Photo Frames',
    size: 'A3',
    dimensions: 'Outer 33 × 45 cm',
    innerDimensions: '29.7 × 42 cm (A3)',
    color: 'Champagne Gold',
    material: 'Anodized Aluminum',
    style: 'Floating',
    frameCount: 1,
    price: 599,
    originalPrice: 949,
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1549887534-1541e9326642?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.8,
    reviews: 76,
    description:
      'Ultra-thin brushed champagne gold metallic profile tailored for luxury living spaces and portrait photography.',
  },
  {
    id: 'fr-a4-chocolate-classic',
    title: 'Oslo Dark Chocolate A4 Frame',
    slug: 'oslo-dark-chocolate-a4-frame',
    categorySlug: 'a4-frames',
    categoryLabel: 'A4 Photo Frames',
    size: 'A4',
    dimensions: 'Outer 23 × 33.5 cm',
    innerDimensions: '19 × 29.2 cm (A4)',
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
      'Built to WALLORA authoritative Large (Tall) outer dimensions (23 × 33.5 cm) with tabletop easel and wall hanger.',
  },
  {
    id: 'fr-a4-matte-black',
    title: 'Studio Matte Black A4 Frame',
    slug: 'studio-matte-black-a4-frame',
    categorySlug: 'a4-frames',
    categoryLabel: 'A4 Photo Frames',
    size: 'A4',
    dimensions: 'Outer 23 × 33.5 cm',
    innerDimensions: '19 × 29.2 cm (A4)',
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
      'Normal borderless satin black A4 profile (no white pati) — lightweight, durable, and ready to hang vertically or horizontally.',
  },
  {
    id: 'fr-a4-white-pati-classic',
    title: 'Studio White Pati Premium A4 Frame',
    slug: 'studio-white-pati-premium-a4-frame',
    categorySlug: 'a4-frames',
    categoryLabel: 'A4 Photo Frames',
    size: 'A4',
    dimensions: 'Outer 23 × 33.5 cm',
    innerDimensions: '19 × 29.2 cm + White Pati Mat',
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
      'Premium A4 black frame crafted with crisp beveled white pati border for elevated portrait and minimalist print presentation.',
  },
  {
    id: 'fr-a4-warm-oak',
    title: 'Nordic Warm Oak A4 Frame',
    slug: 'nordic-warm-oak-a4-frame',
    categorySlug: 'a4-frames',
    categoryLabel: 'A4 Photo Frames',
    size: 'A4',
    dimensions: 'Outer 23.4 × 28.4 cm',
    innerDimensions: '18.4 × 24 cm',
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
      'Warm Scandinavian wood grain finish crafted for sunlit interiors, botanicals, and family portraits.',
  },
  {
    id: 'fr-a5-ivory-desk',
    title: 'Linen Ivory A5 Desk & Wall Frame',
    slug: 'linen-ivory-a5-frame',
    categorySlug: 'a5-frames',
    categoryLabel: 'A5 Photo Frames',
    size: 'A5',
    dimensions: 'Outer 18 × 23.8 cm',
    innerDimensions: '14.4 × 19.4 cm (Baby)',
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
      'Compact A5 Baby profile (18 × 23.8 cm outer) with brass easel stand and concealed wall hanger.',
  },
  {
    id: 'fr-a5-gold-bevel',
    title: 'Aurelia Champagne Gold A5 Frame',
    slug: 'aurelia-champagne-gold-a5-frame',
    categorySlug: 'a5-frames',
    categoryLabel: 'A5 Photo Frames',
    size: 'A5',
    dimensions: 'Outer 15.9 × 20.8 cm',
    innerDimensions: '12.6 × 16.5 cm (Small)',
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
      'Intimate tabletop & gallery accent frame in satin champagne gold with ivory conservation backing.',
  },
  {
    id: 'fr-set-duo-black',
    title: 'Architectural A3 Pair (Set of 2)',
    slug: 'architectural-a3-pair-set',
    categorySlug: 'multi-frame-sets',
    categoryLabel: 'Multi-Frame Sets',
    size: 'Multi-Set',
    dimensions: '2× A3 (33 × 45 cm each)',
    innerDimensions: '2× 29.7 × 42 cm',
    color: 'Matte Black',
    material: 'Solid Teak Wood',
    style: 'Minimalist',
    frameCount: 2,
    price: 949,
    originalPrice: 1499,
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700&auto=format&fit=crop&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&auto=format&fit=crop&q=80',
    ],
    rating: 4.9,
    reviews: 108,
    isBestSeller: true,
    description:
      'Matching diptych pair of A3 matte black solid wood frames crafted for balanced bedside or sofa symmetry.',
  },
  {
    id: 'fr-set-quartet-chocolate',
    title: 'Heritage Walnut Quartet (Set of 4 A4)',
    slug: 'heritage-walnut-quartet-set',
    categorySlug: 'multi-frame-sets',
    categoryLabel: 'Multi-Frame Sets',
    size: 'Multi-Set',
    dimensions: '4× A4 (23 × 33.5 cm each)',
    innerDimensions: '4× 19 × 29.2 cm',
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
      'Coordinated quartet of four Dark Chocolate frames complete with spacing guide and damage-free wall hooks.',
  },
  {
    id: 'fr-custom-atelier',
    title: 'Atelier Custom-Size Solid Wood Frame',
    slug: 'atelier-custom-size-frame',
    categorySlug: 'custom-frames',
    categoryLabel: 'Custom Photo Frames',
    size: 'Custom',
    dimensions: 'Custom Width × Height (cm / in)',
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
    title: 'Gallery Floating Oak Individual Frame',
    slug: 'gallery-floating-oak-frame',
    categorySlug: 'individual-frames',
    categoryLabel: 'Individual Wall Frames',
    size: 'A4',
    dimensions: 'Outer 23.4 × 28.4 cm',
    innerDimensions: '18.4 × 24 cm (Medium)',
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
      'Depth-recessed Medium frame (23.4 × 28.4 cm) creating a crisp shadow-box floating gallery illusion.',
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
    productImage: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=500&auto=format&fit=crop&q=80',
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
    productImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=80',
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
    productImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=500&auto=format&fit=crop&q=80',
  },
];
