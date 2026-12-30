export type Orientation = 'portrait' | 'landscape';
export type FitMode = 'cover' | 'contain';
export type CustomFrameSize = 'A4' | 'A3';
export type StudioMode = 'single' | 'collage' | 'template' | 'gallery';
export type OccasionCategory = 'birthday' | 'anniversary' | 'friends';

export interface SizePricingSpec {
  label: CustomFrameSize;
  dimensions: string;
  cmPortrait: { w: number; h: number };
  basePrice: number;
  shippingNote: string;
}

export const CUSTOM_FRAME_SIZES: Record<CustomFrameSize, SizePricingSpec> = {
  A4: {
    label: 'A4',
    dimensions: '9 × 13 in Frame • Poster: A4 (8 × 12 in)',
    cmPortrait: { w: 23, h: 33 },
    basePrice: 349,
    shippingNote: 'Clear Glass • 300 GSM Poster Included',
  },
  A3: {
    label: 'A3',
    dimensions: '13 × 19 in Frame • Poster: A3 (12 × 18 in)',
    cmPortrait: { w: 33, h: 48 },
    basePrice: 899,
    shippingNote: 'Clear Glass • 300 GSM Poster Included',
  },
};

// Custom collage / occasion templates follow the unified Personalised Single rate
export const COLLAGE_DESIGN_EXTRA = 0;
export const TEMPLATE_DESIGN_EXTRA = 0;

export const BLACK_FRAME_STYLE = {
  id: 'matte-black',
  name: 'Classic Black',
  swatch: '#161616',
  outerBg: 'linear-gradient(135deg, #2c2c2c 0%, #161616 50%, #0b0b0b 100%)',
  outerBorder: '#121212',
  innerBevel: 'inset 1px 1px 2px rgba(255,255,255,0.18), inset -1px -1px 3px rgba(0,0,0,0.85)',
};

export interface CollageBox {
  x: number; // percentage 0..100 of inner area
  y: number;
  w: number;
  h: number;
  isHeart?: boolean;
}

export interface SingleCollageLayout {
  id: string;
  name: string;
  photoCount: number;
  tag: string;
  supportsCaption: boolean;
  defaultCaption: string;
  boxes: CollageBox[];
}

export const SINGLE_COLLAGE_LAYOUTS: SingleCollageLayout[] = [
  {
    id: 'collage-4',
    name: '4-Photo Grid',
    photoCount: 4,
    tag: '2×2 Clean',
    supportsCaption: true,
    defaultCaption: 'Our Favorite Moments',
    boxes: [
      { x: 0, y: 0, w: 50, h: 50 },
      { x: 50, y: 0, w: 50, h: 50 },
      { x: 0, y: 50, w: 50, h: 50 },
      { x: 50, y: 50, w: 50, h: 50 },
    ],
  },
  {
    id: 'collage-6',
    name: '6-Photo Grid',
    photoCount: 6,
    tag: '2×3 Classic',
    supportsCaption: true,
    defaultCaption: 'Memories Made Together',
    boxes: [
      { x: 0, y: 0, w: 50, h: 33.33 },
      { x: 50, y: 0, w: 50, h: 33.33 },
      { x: 0, y: 33.33, w: 50, h: 33.34 },
      { x: 50, y: 33.33, w: 50, h: 33.34 },
      { x: 0, y: 66.67, w: 50, h: 33.33 },
      { x: 50, y: 66.67, w: 50, h: 33.33 },
    ],
  },
  {
    id: 'collage-7',
    name: '7-Photo Collage',
    photoCount: 7,
    tag: 'Center Hero',
    supportsCaption: true,
    defaultCaption: 'Good Times & Forever Memories',
    boxes: [
      { x: 0, y: 0, w: 50, h: 28 },
      { x: 50, y: 0, w: 50, h: 28 },
      { x: 0, y: 28, w: 28, h: 44 },
      { x: 28, y: 28, w: 44, h: 44 },
      { x: 72, y: 28, w: 28, h: 44 },
      { x: 0, y: 72, w: 50, h: 28 },
      { x: 50, y: 72, w: 50, h: 28 },
    ],
  },
  {
    id: 'collage-8-mosaic',
    name: '8-Photo Mosaic',
    photoCount: 8,
    tag: 'Story Grid',
    supportsCaption: true,
    defaultCaption: 'Every Frame Tells A Story',
    boxes: [
      { x: 0, y: 0, w: 34, h: 28 },
      { x: 34, y: 0, w: 32, h: 28 },
      { x: 66, y: 0, w: 34, h: 28 },
      { x: 0, y: 28, w: 34, h: 38 },
      { x: 34, y: 28, w: 66, h: 38 },
      { x: 0, y: 66, w: 65, h: 34 },
      { x: 65, y: 66, w: 35, h: 17 },
      { x: 65, y: 83, w: 35, h: 17 },
    ],
  },
  {
    id: 'collage-9-hero',
    name: '9-Photo Center Hero',
    photoCount: 9,
    tag: 'Spotlight',
    supportsCaption: true,
    defaultCaption: 'Forever In Our Hearts',
    boxes: [
      { x: 0, y: 0, w: 50, h: 24 },
      { x: 50, y: 0, w: 50, h: 24 },
      { x: 0, y: 24, w: 29, h: 26 },
      { x: 0, y: 50, w: 29, h: 26 },
      { x: 29, y: 24, w: 42, h: 52 },
      { x: 71, y: 24, w: 29, h: 26 },
      { x: 71, y: 50, w: 29, h: 26 },
      { x: 0, y: 76, w: 50, h: 24 },
      { x: 50, y: 76, w: 50, h: 24 },
    ],
  },
  {
    id: 'collage-11-family',
    name: '11-Photo Family Wall',
    photoCount: 11,
    tag: 'Best Seller',
    supportsCaption: true,
    defaultCaption: 'Cherish Every Moment, Together Forever!',
    boxes: [
      { x: 0, y: 0, w: 33.33, h: 24 },
      { x: 33.33, y: 0, w: 33.34, h: 24 },
      { x: 66.67, y: 0, w: 33.33, h: 24 },
      { x: 0, y: 24, w: 30, h: 25 },
      { x: 0, y: 49, w: 30, h: 25 },
      { x: 30, y: 24, w: 40, h: 50 },
      { x: 70, y: 24, w: 30, h: 25 },
      { x: 70, y: 49, w: 30, h: 25 },
      { x: 0, y: 74, w: 33.33, h: 26 },
      { x: 33.33, y: 74, w: 33.34, h: 26 },
      { x: 66.67, y: 74, w: 33.33, h: 26 },
    ],
  },
  {
    id: 'collage-12',
    name: '12-Photo Grid',
    photoCount: 12,
    tag: '3×4 Pack',
    supportsCaption: true,
    defaultCaption: 'Twelve Months of Memories',
    boxes: [
      { x: 0, y: 0, w: 33.33, h: 25 },
      { x: 33.33, y: 0, w: 33.34, h: 25 },
      { x: 66.67, y: 0, w: 33.33, h: 25 },
      { x: 0, y: 25, w: 33.33, h: 25 },
      { x: 33.33, y: 25, w: 33.34, h: 25 },
      { x: 66.67, y: 25, w: 33.33, h: 25 },
      { x: 0, y: 50, w: 33.33, h: 25 },
      { x: 33.33, y: 50, w: 33.34, h: 25 },
      { x: 66.67, y: 50, w: 33.33, h: 25 },
      { x: 0, y: 75, w: 33.33, h: 25 },
      { x: 33.33, y: 75, w: 33.34, h: 25 },
      { x: 66.67, y: 75, w: 33.33, h: 25 },
    ],
  },
];

export interface OccasionThemePalette {
  id: string;
  name: string;
  bg: string;
  cardBg: string;
  accent: string;
  text: string;
}

export const OCCASION_PALETTES: OccasionThemePalette[] = [
  {
    id: 'blush-rose',
    name: 'Blush Rose',
    bg: '#FFF8FA',
    cardBg: '#FFE8EF',
    accent: '#D9467A',
    text: '#2B1B22',
  },
  {
    id: 'champagne-gold',
    name: 'Royal Gold',
    bg: '#FCF9F2',
    cardBg: '#F6ECD8',
    accent: '#B07D2B',
    text: '#261D12',
  },
  {
    id: 'classic-bw',
    name: 'Classic Ink',
    bg: '#FFFFFF',
    cardBg: '#F3F4F6',
    accent: '#171717',
    text: '#111827',
  },
  {
    id: 'sky-butterfly',
    name: 'Sky Pastel',
    bg: '#F4F9FF',
    cardBg: '#E1EEFF',
    accent: '#2563EB',
    text: '#172554',
  },
  {
    id: 'lavender-dream',
    name: 'Lavender',
    bg: '#FAF7FF',
    cardBg: '#EDE4FF',
    accent: '#7C3AED',
    text: '#2E1065',
  },
];

export interface OccasionTemplateSpec {
  id: string;
  category: OccasionCategory;
  name: string;
  tag: string;
  styleVariant: 'calendar-heart' | 'center-wish' | 'banner-grid' | 'editorial-couple';
  photoCount: number;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultDate: string;
  defaultWish: string;
  defaultHighlightDay: number;
  defaultPaletteId: string;
  boxes: CollageBox[];
}

export const OCCASION_TEMPLATES: OccasionTemplateSpec[] = [
  // BIRTHDAY DESIGNS
  {
    id: 'bday-calendar',
    category: 'birthday',
    name: 'Birthday Wish & Calendar',
    tag: '7 Photos + Heart + Date',
    styleVariant: 'calendar-heart',
    photoCount: 7,
    defaultTitle: 'HAPPY BIRTHDAY',
    defaultSubtitle: 'Dear Ananya',
    defaultDate: 'July',
    defaultHighlightDay: 14,
    defaultWish:
      'Wishing you a day filled with happiness and a year filled with joy. Hope your special day brings you all that your heart desires!',
    defaultPaletteId: 'blush-rose',
    boxes: [
      { x: 0, y: 12, w: 28, h: 20 },
      { x: 28, y: 12, w: 28, h: 20 },
      { x: 0, y: 32, w: 28, h: 26 },
      { x: 28, y: 32, w: 28, h: 26 },
      { x: 0, y: 58, w: 28, h: 30 },
      { x: 28, y: 58, w: 28, h: 30 },
      { x: 63, y: 6, w: 32, h: 24, isHeart: true },
    ],
  },
  {
    id: 'bday-center-wish',
    category: 'birthday',
    name: 'Birthday Center Wish Card',
    tag: '8 Photos + Note Card',
    styleVariant: 'center-wish',
    photoCount: 8,
    defaultTitle: 'Happy Birthday',
    defaultSubtitle: 'To My Favorite Person',
    defaultDate: 'Forever Loved',
    defaultHighlightDay: 1,
    defaultWish:
      'You are my comfort, my strength, and my favourite blessing. Every moment with you feels special and stays close to my heart.',
    defaultPaletteId: 'blush-rose',
    boxes: [
      { x: 0, y: 11, w: 56, h: 20 },
      { x: 56, y: 11, w: 44, h: 23 },
      { x: 0, y: 31, w: 25, h: 26 },
      { x: 75, y: 34, w: 25, h: 19 },
      { x: 0, y: 57, w: 25, h: 17 },
      { x: 75, y: 53, w: 25, h: 21 },
      { x: 0, y: 74, w: 48, h: 26 },
      { x: 48, y: 74, w: 52, h: 26 },
    ],
  },
  {
    id: 'bday-classic-6',
    category: 'birthday',
    name: 'Birthday Milestone 6',
    tag: '6 Photos + Bold Banner',
    styleVariant: 'banner-grid',
    photoCount: 6,
    defaultTitle: 'HAPPY BIRTHDAY',
    defaultSubtitle: 'Celebrating You Today & Always',
    defaultDate: '14 . 07 . 2025',
    defaultHighlightDay: 14,
    defaultWish: 'Cheers to another amazing chapter full of laughter, love & adventures!',
    defaultPaletteId: 'sky-butterfly',
    boxes: [
      { x: 0, y: 14, w: 50, h: 24 },
      { x: 50, y: 14, w: 50, h: 24 },
      { x: 0, y: 38, w: 50, h: 24 },
      { x: 50, y: 38, w: 50, h: 24 },
      { x: 0, y: 62, w: 50, h: 24 },
      { x: 50, y: 62, w: 50, h: 24 },
    ],
  },

  // ANNIVERSARY / COUPLE DESIGNS
  {
    id: 'anniv-together',
    category: 'anniversary',
    name: 'Together Forever Couple',
    tag: '5 Photos + Couple Names',
    styleVariant: 'editorial-couple',
    photoCount: 5,
    defaultTitle: 'TOGETHER FOREVER',
    defaultSubtitle: 'Simran & Arsh',
    defaultDate: '20 . 06 . 2025',
    defaultHighlightDay: 20,
    defaultWish: 'Two souls, one journey, countless memories.',
    defaultPaletteId: 'champagne-gold',
    boxes: [
      { x: 0, y: 0, w: 48, h: 38 },
      { x: 48, y: 0, w: 52, h: 22 },
      { x: 48, y: 22, w: 52, h: 34 },
      { x: 0, y: 38, w: 48, h: 46 },
      { x: 48, y: 56, w: 52, h: 28 },
    ],
  },
  {
    id: 'anniv-center-heart',
    category: 'anniversary',
    name: 'Anniversary Love Card',
    tag: '8 Photos + Love Note',
    styleVariant: 'center-wish',
    photoCount: 8,
    defaultTitle: 'Happy Anniversary',
    defaultSubtitle: 'Rohan & Meera',
    defaultDate: '1 Year of Togetherness',
    defaultHighlightDay: 1,
    defaultWish:
      'Thank you for every laugh, every quiet evening, and every dream we are building together. Here is to forever with you.',
    defaultPaletteId: 'champagne-gold',
    boxes: [
      { x: 0, y: 11, w: 56, h: 20 },
      { x: 56, y: 11, w: 44, h: 23 },
      { x: 0, y: 31, w: 25, h: 26 },
      { x: 75, y: 34, w: 25, h: 19 },
      { x: 0, y: 57, w: 25, h: 17 },
      { x: 75, y: 53, w: 25, h: 21 },
      { x: 0, y: 74, w: 48, h: 26 },
      { x: 48, y: 74, w: 52, h: 26 },
    ],
  },

  // FRIENDSHIP / SQUAD DESIGNS
  {
    id: 'friends-forever-6',
    category: 'friends',
    name: 'Friends Forever Grid',
    tag: '6 Photos + Squad Quote',
    styleVariant: 'banner-grid',
    photoCount: 6,
    defaultTitle: 'FRIENDS FOREVER',
    defaultSubtitle: 'Besties Since 2020',
    defaultDate: 'NO BAD DAYS',
    defaultHighlightDay: 1,
    defaultWish:
      'Real friends make good times better and hard times easier. Forever grateful for our crazy squad!',
    defaultPaletteId: 'classic-bw',
    boxes: [
      { x: 0, y: 14, w: 50, h: 24 },
      { x: 50, y: 14, w: 50, h: 24 },
      { x: 0, y: 38, w: 50, h: 24 },
      { x: 50, y: 38, w: 50, h: 24 },
      { x: 0, y: 62, w: 50, h: 24 },
      { x: 50, y: 62, w: 50, h: 24 },
    ],
  },
  {
    id: 'friends-center-note',
    category: 'friends',
    name: 'Squad Tribute Collage',
    tag: '8 Photos + Bestie Note',
    styleVariant: 'center-wish',
    photoCount: 8,
    defaultTitle: 'Besties Forever',
    defaultSubtitle: 'To My Soul Sisters & Bros',
    defaultDate: 'Squad Goals',
    defaultHighlightDay: 1,
    defaultWish:
      'From late night talks to unforgettable trips — thank you for turning ordinary days into core memories!',
    defaultPaletteId: 'lavender-dream',
    boxes: [
      { x: 0, y: 11, w: 56, h: 20 },
      { x: 56, y: 11, w: 44, h: 23 },
      { x: 0, y: 31, w: 25, h: 26 },
      { x: 75, y: 34, w: 25, h: 19 },
      { x: 0, y: 57, w: 25, h: 17 },
      { x: 75, y: 53, w: 25, h: 21 },
      { x: 0, y: 74, w: 48, h: 26 },
      { x: 48, y: 74, w: 52, h: 26 },
    ],
  },
];

// Multi-frame wall gallery combinations (multiple physical frames on wall)
export interface PresetSlotBlueprint {
  size: CustomFrameSize;
  orientation: Orientation;
  x: number;
  y: number;
}

export interface GalleryTemplate {
  id: string;
  name: string;
  tag: string;
  count: number;
  kind: 'grid' | 'asymmetric';
  cols?: number;
  rows?: number;
  defaultSize?: CustomFrameSize;
  blueprints?: PresetSlotBlueprint[];
}

export const GALLERY_TEMPLATES: GalleryTemplate[] = [
  {
    id: 'grid-1x3',
    name: 'Triptych 1×3',
    tag: '3 Frames',
    count: 3,
    kind: 'grid',
    cols: 3,
    rows: 1,
    defaultSize: 'A4',
  },
  {
    id: 'grid-2x2',
    name: 'Quad 2×2',
    tag: '4 Frames',
    count: 4,
    kind: 'grid',
    cols: 2,
    rows: 2,
    defaultSize: 'A4',
  },
  {
    id: 'mix-4',
    name: 'Staggered 4',
    tag: '2 A3 + 2 A4',
    count: 4,
    kind: 'asymmetric',
    blueprints: [
      { size: 'A3', orientation: 'portrait', x: 0, y: 0 },
      { size: 'A4', orientation: 'portrait', x: 34, y: 6 },
      { size: 'A4', orientation: 'portrait', x: 59, y: 6 },
      { size: 'A3', orientation: 'portrait', x: 84, y: 0 },
    ],
  },
  {
    id: 'mix-6',
    name: 'Designer Mix 6',
    tag: '4 A3 + 2 A4',
    count: 6,
    kind: 'asymmetric',
    blueprints: [
      { size: 'A3', orientation: 'landscape', x: 12, y: 4 },
      { size: 'A3', orientation: 'portrait', x: 57, y: 0 },
      { size: 'A4', orientation: 'portrait', x: 90, y: 9 },
      { size: 'A4', orientation: 'portrait', x: 0, y: 37 },
      { size: 'A3', orientation: 'portrait', x: 24, y: 37 },
      { size: 'A3', orientation: 'landscape', x: 57, y: 45 },
    ],
  },
  {
    id: 'grid-2x3',
    name: 'Gallery 3×2',
    tag: '6 Frames',
    count: 6,
    kind: 'grid',
    cols: 3,
    rows: 2,
    defaultSize: 'A4',
  },
  {
    id: 'mix-7',
    name: 'Gallery Wall 7',
    tag: '2 A3 + 5 A4',
    count: 7,
    kind: 'asymmetric',
    blueprints: [
      { size: 'A4', orientation: 'landscape', x: 0, y: 6 },
      { size: 'A3', orientation: 'portrait', x: 0, y: 30 },
      { size: 'A3', orientation: 'portrait', x: 33, y: 0 },
      { size: 'A4', orientation: 'landscape', x: 33, y: 45 },
      { size: 'A4', orientation: 'portrait', x: 66, y: 0 },
      { size: 'A4', orientation: 'portrait', x: 66, y: 33 },
      { size: 'A4', orientation: 'portrait', x: 90, y: 15 },
    ],
  },
  {
    id: 'grid-4x2',
    name: 'Panorama 4×2',
    tag: '8 Frames',
    count: 8,
    kind: 'grid',
    cols: 4,
    rows: 2,
    defaultSize: 'A4',
  },
  {
    id: 'grid-3x3',
    name: 'Grid 3×3',
    tag: '9 Frames',
    count: 9,
    kind: 'grid',
    cols: 3,
    rows: 3,
    defaultSize: 'A4',
  },
  {
    id: 'grid-4x4',
    name: 'Mega 4×4',
    tag: '16 Frames',
    count: 16,
    kind: 'grid',
    cols: 4,
    rows: 4,
    defaultSize: 'A4',
  },
];

export interface RoomPreset {
  id: string;
  name: string;
  subtitle: string;
  wallGradient: string;
  baseboardColor: string;
  sofaColor: string;
  cushionColor: string;
  spotlight: string;
}

export const ROOM_PRESETS: RoomPreset[] = [
  {
    id: 'living-warm',
    name: 'Warm Living Room',
    subtitle: 'Cream Plaster & Linen Sofa',
    wallGradient: 'linear-gradient(180deg, #F6F1E9 0%, #EFE8DC 75%, #E3D9C8 100%)',
    baseboardColor: '#D5CBB8',
    sofaColor: '#8C7A6B',
    cushionColor: '#C5B39F',
    spotlight: 'radial-gradient(ellipse at 50% 18%, rgba(255, 248, 232, 0.75) 0%, transparent 65%)',
  },
  {
    id: 'modern-concrete',
    name: 'Minimalist Loft',
    subtitle: 'Soft Grey Wall & Charcoal Couch',
    wallGradient: 'linear-gradient(180deg, #E5E7EB 0%, #D7DBE0 75%, #C6CCD4 100%)',
    baseboardColor: '#B3BAC4',
    sofaColor: '#2F3640',
    cushionColor: '#4B5563',
    spotlight: 'radial-gradient(ellipse at 50% 15%, rgba(255, 255, 255, 0.65) 0%, transparent 65%)',
  },
  {
    id: 'sage-bedroom',
    name: 'Sage Bedroom',
    subtitle: 'Calm Olive Sage & Oak Console',
    wallGradient: 'linear-gradient(180deg, #DDE5DC 0%, #CFDACE 75%, #BECCB9 100%)',
    baseboardColor: '#AEBEA9',
    sofaColor: '#7C5A3C',
    cushionColor: '#9E7855',
    spotlight: 'radial-gradient(ellipse at 50% 18%, rgba(255, 252, 240, 0.55) 0%, transparent 65%)',
  },
  {
    id: 'dark-gallery',
    name: 'Dark Studio Wall',
    subtitle: 'Obsidian Wall & Spotlight',
    wallGradient: 'linear-gradient(180deg, #24262B 0%, #191B1F 75%, #111215 100%)',
    baseboardColor: '#0C0D0F',
    sofaColor: '#37302B',
    cushionColor: '#574C43',
    spotlight: 'radial-gradient(ellipse at 50% 24%, rgba(255, 226, 175, 0.22) 0%, transparent 62%)',
  },
];

export const SOLID_WALL_COLORS = [
  { name: 'Gallery Cream', color: '#FAF8F5' },
  { name: 'Pure White', color: '#FFFFFF' },
  { name: 'Soft Stone', color: '#E5E7EB' },
  { name: 'Warm Sand', color: '#F3E5D0' },
  { name: 'Sage Mist', color: '#DCE5DC' },
  { name: 'Powder Blue', color: '#E0ECF8' },
  { name: 'Terracotta Blush', color: '#F1D9D2' },
  { name: 'Muted Lavender', color: '#EBE6F5' },
  { name: 'Charcoal', color: '#1F2937' },
  { name: 'Obsidian Black', color: '#111215' },
];
