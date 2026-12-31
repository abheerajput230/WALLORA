import blackBorderlessImg from '@/assets/Black Frame PNG 2.png';
import acrylicBorderlessImg from '@/assets/Group 454.webp';
import whitePatiClassicImg from '@/assets/Group 122.webp';
import whitePatiMuseumImg from '@/assets/Group 123.webp';

export type FrameDesignId =
  | 'classic-borderless'
  | 'acrylic-borderless'
  | 'white-pati-classic'
  | 'white-pati-museum';

export type FramePriceTier = 'normal' | 'premium';

export interface FrameDesignSpec {
  id: FrameDesignId;
  name: string;
  shortName: string;
  assetName: string;
  image: string;
  hasWhitePati: boolean;
  priceTier: FramePriceTier;
  tierLabel: string;
  premiumAddon: number;
  description: string;
  /** Exact inner cutout insets (percentage) for portrait PNG orientation */
  aperturePct: {
    left: number;
    right: number;
    top: number;
    bottom: number;
  };
  /** Equivalent white mat thickness ratio for canvas export */
  exportMatRatio: number;
}

export const WALLORA_FRAME_DESIGNS: FrameDesignSpec[] = [
  {
    id: 'classic-borderless',
    name: 'Classic Black (No White Pati)',
    shortName: 'Classic Borderless',
    assetName: 'Black Frame PNG 2.png',
    image: blackBorderlessImg,
    hasWhitePati: false,
    priceTier: 'normal',
    tierLabel: 'Normal Price',
    premiumAddon: 0,
    description: 'Sleek matte black frame edge-to-edge without white pati border.',
    aperturePct: { left: 6.1, right: 6.1, top: 4.3, bottom: 4.3 },
    exportMatRatio: 0,
  },
  {
    id: 'acrylic-borderless',
    name: 'Acrylic Sheen Black (No White Pati)',
    shortName: 'Acrylic Gloss',
    assetName: 'Group 454.png',
    image: acrylicBorderlessImg,
    hasWhitePati: false,
    priceTier: 'normal',
    tierLabel: 'Normal Price',
    premiumAddon: 0,
    description: 'Deep mitered black profile with glass glaze sheen, no white pati border.',
    aperturePct: { left: 10.0, right: 10.0, top: 7.7, bottom: 7.7 },
    exportMatRatio: 0,
  },
  {
    id: 'white-pati-classic',
    name: 'White Pati Classic Black',
    shortName: 'White Pati Classic',
    assetName: 'Group 122.png',
    image: whitePatiClassicImg,
    hasWhitePati: true,
    priceTier: 'premium',
    tierLabel: 'Premium (White Pati)',
    premiumAddon: 100,
    description: 'Signature beveled white pati (passe-partout) inside deep matte black moulding.',
    aperturePct: { left: 18.5, right: 18.0, top: 15.2, bottom: 13.3 },
    exportMatRatio: 0.085,
  },
  {
    id: 'white-pati-museum',
    name: 'White Pati Museum Wide',
    shortName: 'White Pati Museum',
    assetName: 'Group 123.png',
    image: whitePatiMuseumImg,
    hasWhitePati: true,
    priceTier: 'premium',
    tierLabel: 'Premium (Wide Pati)',
    premiumAddon: 150,
    description: 'Deep museum-grade white pati border for gallery-luxury artwork framing.',
    aperturePct: { left: 21.05, right: 20.2, top: 17.4, bottom: 15.9 },
    exportMatRatio: 0.125,
  },
];

export const FRAME_DESIGN_MAP: Record<FrameDesignId, FrameDesignSpec> = {
  'classic-borderless': WALLORA_FRAME_DESIGNS[0],
  'acrylic-borderless': WALLORA_FRAME_DESIGNS[1],
  'white-pati-classic': WALLORA_FRAME_DESIGNS[2],
  'white-pati-museum': WALLORA_FRAME_DESIGNS[3],
};

export function getFrameDesignById(id?: string): FrameDesignSpec {
  if (id && id in FRAME_DESIGN_MAP) {
    return FRAME_DESIGN_MAP[id as FrameDesignId];
  }
  return WALLORA_FRAME_DESIGNS[0];
}
