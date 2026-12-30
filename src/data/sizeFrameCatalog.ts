import type { StandardSizeKey } from '@/data/websitePriceList';
import frame6x8Img from '@/assets/size-frames/frame-6x8.jpg';
import frame7x9Img from '@/assets/size-frames/frame-7x9.jpg';
import frame9x11Img from '@/assets/size-frames/frame-9x11.jpg';
import frame9x13Img from '@/assets/size-frames/frame-9x13.jpg';
import frame13x19Img from '@/assets/size-frames/frame-13x19.jpg';
import frameBackDetailImg from '@/assets/size-frames/frame-back-detail.jpg';

export type FrameMockupFinish = 'black' | 'white';

export interface SizeFrameCatalogItem {
  slug: string;
  sizeKey: StandardSizeKey;
  title: string;
  shortTitle: string;
  posterSpec: string;
  sku: string;
  defaultFinish: FrameMockupFinish;
  aspectClass: string;
  widthPctClass: string;
  image: string;
  galleryImages: { id: string; src: string; label: string }[];
  description: string;
}

export const SIZE_FRAME_BACK_DETAIL_IMAGE = frameBackDetailImg;

export const SIZE_FRAME_CATALOG: SizeFrameCatalogItem[] = [
  {
    slug: '6x8',
    sizeKey: '6×8',
    title: '6×8 Photo Frame',
    shortTitle: '6×8"',
    posterSpec: 'Poster: 5 × 7 in (300 GSM)',
    sku: 'WLR-6X8-GLS',
    defaultFinish: 'black',
    aspectClass: 'aspect-[6/8]',
    widthPctClass: 'w-[58%]',
    image: frame6x8Img,
    galleryImages: [
      { id: 'front', src: frame6x8Img, label: '0.75" Front View' },
      { id: 'wide', src: frame9x11Img, label: '1" Wide Bevel' },
      { id: 'angle', src: frame13x19Img, label: 'Profile Angle' },
      { id: 'back', src: frameBackDetailImg, label: 'MDF & Wall Hooks' },
    ],
    description:
      'Compact 6×8 inch matte black beveled photo frame with optical-grade Clear Glass front, brown MDF backboard, dual hanging hooks, and 300 GSM poster included.',
  },
  {
    slug: '7x9',
    sizeKey: '7×9',
    title: '7×9 Photo Frame',
    shortTitle: '7×9"',
    posterSpec: 'Poster: 6 × 8 in (300 GSM)',
    sku: 'WLR-7X9-GLS',
    defaultFinish: 'black',
    aspectClass: 'aspect-[7/9]',
    widthPctClass: 'w-[62%]',
    image: frame7x9Img,
    galleryImages: [
      { id: 'front', src: frame7x9Img, label: '0.75" Front View' },
      { id: 'wide', src: frame9x11Img, label: '1" Wide Bevel' },
      { id: 'angle', src: frame13x19Img, label: 'Profile Angle' },
      { id: 'back', src: frameBackDetailImg, label: 'MDF & Wall Hooks' },
    ],
    description:
      'Classic 7×9 inch matte black beveled frame crafted for bedside tables, shelves, and gallery clusters. Includes 300 GSM archival print, Clear Glass glazing, and rust-proof hanging hooks.',
  },
  {
    slug: '9x11',
    sizeKey: '9×11',
    title: '9×11 Photo Frame',
    shortTitle: '9×11"',
    posterSpec: 'Poster: 8 × 10 in (300 GSM)',
    sku: 'WLR-9X11-GLS',
    defaultFinish: 'black',
    aspectClass: 'aspect-[9/11]',
    widthPctClass: 'w-[68%]',
    image: frame9x11Img,
    galleryImages: [
      { id: 'front', src: frame9x11Img, label: 'Bevel Front View' },
      { id: 'slim', src: frame7x9Img, label: '0.75" Slim Profile' },
      { id: 'angle', src: frame13x19Img, label: 'Profile Angle' },
      { id: 'back', src: frameBackDetailImg, label: 'MDF & Wall Hooks' },
    ],
    description:
      'Versatile 9×11 inch medium portrait frame sized for 8×10 inch prints. Built with precision mitered corners, rigid MDF backing, and Clear Glass front sheet.',
  },
  {
    slug: '9x13',
    sizeKey: '9×13',
    title: '9×13 (A4) Photo Frame',
    shortTitle: '9×13" (A4)',
    posterSpec: 'Poster: A4 • 8 × 12 in (300 GSM)',
    sku: 'WLR-9X13-GLS',
    defaultFinish: 'black',
    aspectClass: 'aspect-[9/13]',
    widthPctClass: 'w-[56%]',
    image: frame9x13Img,
    galleryImages: [
      { id: 'front', src: frame9x13Img, label: '0.75" Front View' },
      { id: 'wide', src: frame9x11Img, label: '1" Wide Bevel' },
      { id: 'angle', src: frame13x19Img, label: 'Profile Angle' },
      { id: 'back', src: frameBackDetailImg, label: 'MDF & Wall Hooks' },
    ],
    description:
      'Bestselling 9×13 inch matte black wall frame designed for A4 (8×12 in) posters and prints. Ships ready to hang with Clear Glass front, sturdy MDF backboard, and 300 GSM poster.',
  },
  {
    slug: '13x19',
    sizeKey: '13×19',
    title: '13×19 (A3) Photo Frame',
    shortTitle: '13×19" (A3)',
    posterSpec: 'Poster: A3 • 12 × 18 in (300 GSM)',
    sku: 'WLR-13X19-GLS',
    defaultFinish: 'black',
    aspectClass: 'aspect-[13/19]',
    widthPctClass: 'w-[60%]',
    image: frame13x19Img,
    galleryImages: [
      { id: 'front', src: frame13x19Img, label: 'Statement 3/4 View' },
      { id: 'flat', src: frame9x13Img, label: 'Front Bevel' },
      { id: 'wide', src: frame9x11Img, label: '1" Wide Profile' },
      { id: 'back', src: frameBackDetailImg, label: 'MDF & Wall Hooks' },
    ],
    description:
      'Grand 13×19 inch statement wall frame built for A3 (12×18 in) artwork. Features reinforced beveled joinery, Clear Glass front, heavy-duty wall hangers, and 300 GSM archival print.',
  },
];

export function getSizeFrameBySlug(slug?: string): SizeFrameCatalogItem | undefined {
  if (!slug) return undefined;
  const clean = slug.toLowerCase().trim();
  return SIZE_FRAME_CATALOG.find(
    (item) => item.slug.toLowerCase() === clean || item.sizeKey.replace('×', 'x') === clean
  );
}
