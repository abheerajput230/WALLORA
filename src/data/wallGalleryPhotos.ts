import wfClassicTrioMusic from '@/assets/Wall frames/794533559255527127.jpg';
import wfModernGridFamily from '@/assets/Wall frames/347551296267321535.jpg';
import wfSquareClusterSage from '@/assets/Wall frames/1085015735226485624.jpg';
import wfBalancedFiveLiving from '@/assets/Wall frames/Gallery Wall That Makes Your Living Room Look Expensive.jpg';
import wfMoodyCinemaCorner from '@/assets/Wall frames/Moody Dark Living Room Ideas with Leather Chair and Movie Wall Decor.jpg';
import wfMinimalArchConsole from '@/assets/Wall frames/simple wall theme.jpg';
import wfTemplateSofaGrid from '@/assets/Wall frames/Stylish Gallery Wall Templates to Elevate Any Room ! Gallery Wall Template.jpg';
import wfDiamondCenterSofa from '@/assets/Wall frames/393009505002146991.jpg';
import wfEstateBlackWhiteSofa from '@/assets/Wall frames/273171533644629128.jpg';
import wfSportsLuxurySofa from '@/assets/Wall frames/Transform Any Space with This Luxury Sports-Themed Wall Decor Idea 🏀🔥.jpg';
import wfGooseWarmSideboard from '@/assets/Wall frames/_Voices In My Head_ Funny Insomnia Print _ Bold Typography Goose Wall Art.jpg';
import wfMixMatchLiving from '@/assets/Wall frames/Gallery Wall Inspiration_ Mix & Match Art Styles Like a Pro.jpg';
import wfItalianMuseumWall from '@/assets/Wall frames/416794140536453046.jpg';
import wfDeskHeroFive from '@/assets/Wall frames/download (26).jpg';
import wfMusicTravelLiving from '@/assets/Wall frames/download (27).jpg';
import wfMonochromeChair from '@/assets/Wall frames/854417360542547652.jpg';
import wfVinylDarkSideboard from '@/assets/Wall frames/Wall.jpg';

export const WALL_GALLERY_PHOTOS = {
  classicTrioMusic: wfClassicTrioMusic,
  modernGridFamily: wfModernGridFamily,
  squareClusterSage: wfSquareClusterSage,
  balancedFiveLiving: wfBalancedFiveLiving,
  moodyCinemaCorner: wfMoodyCinemaCorner,
  minimalArchConsole: wfMinimalArchConsole,
  templateSofaGrid: wfTemplateSofaGrid,
  diamondCenterSofa: wfDiamondCenterSofa,
  estateBlackWhiteSofa: wfEstateBlackWhiteSofa,
  sportsLuxurySofa: wfSportsLuxurySofa,
  gooseWarmSideboard: wfGooseWarmSideboard,
  mixMatchLiving: wfMixMatchLiving,
  italianMuseumWall: wfItalianMuseumWall,
  deskHeroFive: wfDeskHeroFive,
  musicTravelLiving: wfMusicTravelLiving,
  monochromeChair: wfMonochromeChair,
  vinylDarkSideboard: wfVinylDarkSideboard,
};

export interface WallInspirationShot {
  id: string;
  title: string;
  roomLabel: string;
  image: string;
  collectionSlug: string;
}

export const ALL_WALL_GALLERY_PHOTOS: WallInspirationShot[] = [
  {
    id: 'inspo-1',
    title: 'Spotlight Living Room Ensemble',
    roomLabel: '5-Frame Living Room Wall',
    image: wfBalancedFiveLiving,
    collectionSlug: 'balanced-five',
  },
  {
    id: 'inspo-2',
    title: 'Architectural Living Room Grid',
    roomLabel: '8-Frame Sofa Showcase',
    image: wfTemplateSofaGrid,
    collectionSlug: 'wide-statement',
  },
  {
    id: 'inspo-3',
    title: 'Classic Black Frame Trio',
    roomLabel: '3-Frame Minimalist Sofa',
    image: wfClassicTrioMusic,
    collectionSlug: 'classic-trio',
  },
  {
    id: 'inspo-4',
    title: 'Mix & Match Salon Wall',
    roomLabel: 'Multi-Size Lounge Feature',
    image: wfMixMatchLiving,
    collectionSlug: 'symmetric-grid',
  },
  {
    id: 'inspo-5',
    title: 'Warm Rattan Credenza Collage',
    roomLabel: '5-Frame Sunlit Dining Wall',
    image: wfGooseWarmSideboard,
    collectionSlug: 'creative-five',
  },
  {
    id: 'inspo-6',
    title: 'Monochrome Architecture Cascade',
    roomLabel: 'Multi-Frame Study Wall',
    image: wfMinimalArchConsole,
    collectionSlug: 'horizontal-flow',
  },
  {
    id: 'inspo-7',
    title: 'Luxury Sports Collector Wall',
    roomLabel: '5-Frame Living Room Focal',
    image: wfSportsLuxurySofa,
    collectionSlug: 'center-statement',
  },
  {
    id: 'inspo-8',
    title: 'Moody Cinema Lounge Corner',
    roomLabel: 'Dark Wall Accent Layout',
    image: wfMoodyCinemaCorner,
    collectionSlug: 'l-shape-layout',
  },
  {
    id: 'inspo-9',
    title: 'Estate Family Portrait Wall',
    roomLabel: 'Grand Sofa Multi-Frame Set',
    image: wfEstateBlackWhiteSofa,
    collectionSlug: 'wide-statement',
  },
  {
    id: 'inspo-10',
    title: 'Sage Green Corner Cluster',
    roomLabel: '5-Frame Reading Nook',
    image: wfSquareClusterSage,
    collectionSlug: 'square-cluster',
  },
  {
    id: 'inspo-11',
    title: 'Symmetrical White-Mat Family Grid',
    roomLabel: 'Structured 11-Piece Set',
    image: wfModernGridFamily,
    collectionSlug: 'modern-grid',
  },
  {
    id: 'inspo-12',
    title: 'Diamond Living Room Arrangement',
    roomLabel: 'Centered Focal Collage',
    image: wfDiamondCenterSofa,
    collectionSlug: 'center-statement',
  },
  {
    id: 'inspo-13',
    title: 'Atelier Study Desk Set',
    roomLabel: '5-Frame Office Composition',
    image: wfDeskHeroFive,
    collectionSlug: 'vertical-cascade',
  },
  {
    id: 'inspo-14',
    title: 'Italian Heritage Exhibition Wall',
    roomLabel: 'Tall Hallway & Dining',
    image: wfItalianMuseumWall,
    collectionSlug: 'staircase-flow',
  },
  {
    id: 'inspo-15',
    title: 'Acoustic Guitar Lounge Collage',
    roomLabel: 'Eclectic Sofa Gallery',
    image: wfMusicTravelLiving,
    collectionSlug: 'balanced-five',
  },
  {
    id: 'inspo-16',
    title: 'Monochrome Reading Corner',
    roomLabel: 'Minimalist Accent Chair',
    image: wfMonochromeChair,
    collectionSlug: 'square-cluster',
  },
  {
    id: 'inspo-17',
    title: 'Graphic Vinyl Console Wall',
    roomLabel: 'Contemporary Sideboard',
    image: wfVinylDarkSideboard,
    collectionSlug: 'creative-five',
  },
];
