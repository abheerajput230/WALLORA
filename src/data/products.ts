export type PosterSize = '6 × 8' | '7 × 9' | '9 × 11' | '9 × 13' | 'A4' | 'A3' | '12 × 18' | '13 × 19' | '18 × 24';

export interface SizeOption {
  label: PosterSize;
  dimensions: string;
  unframedPrice: number;
  framedPrice: number;
  originalUnframedPrice: number;
  originalFramedPrice: number;
  competitorPriceUnframed?: number;
  competitorPriceFramed?: number;
  bestFor?: string;
  badge?: string;
}

export interface FrameOption {
  label: string;
  colorCode: string;
  description: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  category: string;
  subcategory: string;
  tags: string[];
  image: string;
  additionalImages?: string[];
  description: string;
  paperQuality: string;
  rating: number;
  reviews: number;
  isBestSeller?: boolean;
  isNew?: boolean;
  featured?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: PosterSize | string;
  isFramed: boolean;
  selectedFrameColor?: string;
  customLabel?: string;
  personalizationDetails?: Record<string, string>;
  unitPrice: number;
  totalPrice: number;
}

export const SIZE_PRICING: Record<PosterSize, SizeOption> = {
  '6 × 8': {
    label: '6 × 8',
    dimensions: '6 × 8 in Frame • Poster: 5 × 7 in (300 GSM)',
    unframedPrice: 20,
    framedPrice: 149,
    originalUnframedPrice: 69,
    originalFramedPrice: 279,
    bestFor: 'Desk corners, bedside tables & compact photo shelves',
    badge: 'Compact Frame',
  },
  '7 × 9': {
    label: '7 × 9',
    dimensions: '7 × 9 in Frame • Poster: 6 × 8 in (300 GSM)',
    unframedPrice: 25,
    framedPrice: 179,
    originalUnframedPrice: 79,
    originalFramedPrice: 329,
    bestFor: 'Bookshelves, duo clusters & warm gift frames',
    badge: 'Classic Midi',
  },
  '9 × 11': {
    label: '9 × 11',
    dimensions: '9 × 11 in Frame • Poster: 8 × 10 in (300 GSM)',
    unframedPrice: 20,
    framedPrice: 199,
    originalUnframedPrice: 89,
    originalFramedPrice: 399,
    bestFor: 'Workspace walls, portraits & balanced grids',
    badge: 'Popular Compact',
  },
  '9 × 13': {
    label: '9 × 13',
    dimensions: '9 × 13 in Frame • Poster: A4 (8 × 12 in, 300 GSM)',
    unframedPrice: 30,
    framedPrice: 249,
    originalUnframedPrice: 99,
    originalFramedPrice: 699,
    competitorPriceUnframed: 149,
    competitorPriceFramed: 499,
    bestFor: 'Study desks, bedroom collage walls & multi-poster packs',
    badge: 'Bestselling 9×13"',
  },
  'A4': {
    label: 'A4',
    dimensions: '9 × 13 in Frame • Poster: A4 (8 × 12 in, 300 GSM)',
    unframedPrice: 30,
    framedPrice: 249,
    originalUnframedPrice: 99,
    originalFramedPrice: 699,
    competitorPriceUnframed: 149,
    competitorPriceFramed: 499,
    bestFor: 'Study desks, bedroom collage walls & multi-poster packs',
    badge: 'Bestselling 9×13"',
  },
  'A3': {
    label: 'A3',
    dimensions: '13 × 19 in Frame • Poster: A3 (12 × 18 in, 300 GSM)',
    unframedPrice: 149,
    framedPrice: 649,
    originalUnframedPrice: 349,
    originalFramedPrice: 1299,
    bestFor: 'Main living room centerpiece • Poster: A3 (12 × 18 in)',
    badge: 'Largest Frame',
  },
  '12 × 18': {
    label: '12 × 18',
    dimensions: '13 × 19 in Frame • Poster: A3 (12 × 18 in, 300 GSM)',
    unframedPrice: 149,
    framedPrice: 649,
    originalUnframedPrice: 349,
    originalFramedPrice: 1299,
    bestFor: 'Gaming dens, living room accent walls & iconic prints',
    badge: 'A3 Poster (12 × 18 in)',
  },
  '13 × 19': {
    label: '13 × 19',
    dimensions: '13 × 19 in Frame • Poster: A3 (12 × 18 in, 300 GSM)',
    unframedPrice: 149,
    framedPrice: 649,
    originalUnframedPrice: 349,
    originalFramedPrice: 1299,
    bestFor: 'Largest statement frame • Poster: A3 (12 × 18 in)',
    badge: '★ Largest Frame (13×19")',
  },
  '18 × 24': {
    label: '18 × 24',
    dimensions: '13 × 19 in Frame • Poster: A3 (12 × 18 in, 300 GSM)',
    unframedPrice: 149,
    framedPrice: 649,
    originalUnframedPrice: 349,
    originalFramedPrice: 1299,
    bestFor: 'Master living room centerpiece',
    badge: 'Grand Statement',
  },
};

export const SIZES_LIST: PosterSize[] = ['9 × 13'];

export const FRAME_OPTIONS: FrameOption[] = [
  { label: 'Matte Black', colorCode: '#111111', description: 'Deep satin black synthetic wood moulding' },
  { label: 'Studio White', colorCode: '#FFFFFF', description: 'Clean architectural crisp white profile' },
];

export const CATEGORIES_LIST = [
  'Gods & Devotional',
  'Typography Art',
  'Aesthetic Prints',
  'Minimalist Collection',
  'Movies & Cinema',
  'Gaming & Cyberpunk',
  'Sports & Legends',
  'Bikes & Superbikes',
  'Gym & Motivational',
  'Aesthetic & Minimalist',
  'Music & Pop Culture',
] as const;

export type CategoryName = typeof CATEGORIES_LIST[number];

export const CATEGORY_DETAILS: Record<CategoryName, { count: string; image: string; tag: string; description: string }> = {
  'Movies & Cinema': {
    count: '40+ Designs',
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=700&auto=format&fit=crop&q=80',
    tag: 'Cinema Icons',
    description: 'Iconic movie posters, cult cinematic masterworks, and visionary filmmaker artwork.',
  },
  'Gaming & Cyberpunk': {
    count: '30+ Designs',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=700&auto=format&fit=crop&q=80',
    tag: 'Retro & Neon',
    description: 'Cyberpunk neon aesthetics, AAA game tributes, and pixel nostalgia art.',
  },
  'Sports & Legends': {
    count: '25+ Designs',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=700&auto=format&fit=crop&q=80',
    tag: 'Athletes & GOATs',
    description: 'Tributes to football icons, basketball royalty, and champions of world sport.',
  },
  'Bikes & Superbikes': {
    count: '20+ Designs',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=700&auto=format&fit=crop&q=80',
    tag: 'Two-Wheeled Thrills',
    description: 'Ducati superbikes, cafe racers, custom choppers, and adrenaline track prints.',
  },
  'Gym & Motivational': {
    count: '35+ Designs',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700&auto=format&fit=crop&q=80',
    tag: 'Discipline & Hustle',
    description: 'Bold typography and inspiring grit visuals to conquer daily goals.',
  },
  'Gods & Devotional': {
    count: '50+ Designs',
    image: 'https://images.unsplash.com/photo-1545239351-ef35f43d514b?w=700&auto=format&fit=crop&q=80',
    tag: 'Divine & Peace',
    description: 'Sacred Hindu deities, serene Buddha art, and transcendent spiritual designs.',
  },
  'Aesthetic & Minimalist': {
    count: '45+ Designs',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=700&auto=format&fit=crop&q=80',
    tag: 'Bauhaus & Modern',
    description: 'Minimalist line art, Scandinavian abstracts, neutral warm palettes and geometry.',
  },
  'Typography Art': {
    count: 'Curated Designs',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=700&auto=format&fit=crop&q=80',
    tag: 'Bold Lettering',
    description: 'Editorial quotes, bold graphic statements, and monochrome typographic wall prints.',
  },
  'Aesthetic Prints': {
    count: 'Curated Designs',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80',
    tag: 'Warm & Editorial',
    description: 'Soft neutral compositions, architectural moodboards, and modern living room aesthetics.',
  },
  'Minimalist Collection': {
    count: 'Curated Designs',
    image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=700&auto=format&fit=crop&q=80',
    tag: 'Clean Geometry',
    description: 'Refined monochrome forms, negative-space studies, and serene gallery wall frames.',
  },
  'Music & Pop Culture': {
    count: '30+ Designs',
    image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=700&auto=format&fit=crop&q=80',
    tag: 'Vinyl & Rock',
    description: 'Legendary rock bands, hip-hop icons, retro album art, and musical tributes.',
  },
};

export const products: Product[] = [
  // 1. Movie & Cinema
  {
    id: 'm1',
    title: 'Metropolis: Noir Horizon',
    slug: 'metropolis-noir-horizon',
    category: 'Movies & Cinema',
    subcategory: 'Architectural Film',
    tags: ['Cinema', 'Noir', 'Architecture', 'Cult Classic'],
    image: 'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=800&auto=format&fit=crop&q=80',
    description: 'A moody architectural cinema tribute with ultra-rich black tones on 300 GSM Archival Matte Paper with anti-glare finish.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.9,
    reviews: 184,
    isBestSeller: true,
    featured: true,
  },
  {
    id: 'm2',
    title: 'Interstellar: Gargantua Singularity',
    slug: 'interstellar-gargantua-singularity',
    category: 'Movies & Cinema',
    subcategory: 'Sci-Fi Classics',
    tags: ['Interstellar', 'Space', 'Black Hole', 'Nolan', 'Sci-Fi'],
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
    description: 'Witness the gravitational lensing of Gargantua. An awe-inspiring space odyssey print rendered in cosmic high-fidelity pigments.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.9,
    reviews: 210,
    isBestSeller: true,
  },
  {
    id: 'm3',
    title: 'Pulp Fiction: Dancing Shadows',
    slug: 'pulp-fiction-dancing-shadows',
    category: 'Movies & Cinema',
    subcategory: 'Cult Classics',
    tags: ['Tarantino', 'Vintage', 'Cult', 'Cinema', 'Retro'],
    image: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800&auto=format&fit=crop&q=80',
    description: 'Vincent Vega and Mia Wallace in their iconic Jack Rabbit Slims twist contest. Retro palette and sharp 1990s aesthetic.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.8,
    reviews: 95,
  },

  // 4. Gaming & Cyberpunk
  {
    id: 'g1',
    title: 'Cyberpunk 2077: Night City Neon',
    slug: 'cyberpunk-2077-night-city-neon',
    category: 'Gaming & Cyberpunk',
    subcategory: 'Futuristic RPG',
    tags: ['Cyberpunk', 'Neon', 'Gaming', 'Night City', 'Sci-Fi'],
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
    description: 'Vibrant neon purple, magenta, and cyan hues illuminating the rain-drenched streets of Night City.',
    paperQuality: '300 GSM Heavyweight Matte Finish',
    rating: 4.9,
    reviews: 165,
    isBestSeller: true,
  },
  {
    id: 'g2',
    title: 'The Legend of Zelda: Silent Princess Bloom',
    slug: 'legend-of-zelda-silent-princess',
    category: 'Gaming & Cyberpunk',
    subcategory: 'Action Adventure',
    tags: ['Zelda', 'Link', 'Hyrule', 'Nintendo', 'Gaming'],
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
    description: 'Tranquil scenery of Hyrule with the legendary Master Sword resting among Silent Princess flowers.',
    paperQuality: '300 GSM Heavyweight Matte Finish',
    rating: 4.8,
    reviews: 112,
  },
  {
    id: 'g3',
    title: 'Retro Arcade: Insert Coin 1984',
    slug: 'retro-arcade-insert-coin-1984',
    category: 'Gaming & Cyberpunk',
    subcategory: 'Retro Gaming',
    tags: ['Arcade', '80s', 'Pixel', 'Synthwave', 'Retro'],
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
    description: 'Glowing CRT scanlines and nostalgic synthwave retro cabinet aesthetics for your gaming room.',
    paperQuality: '300 GSM Heavyweight Matte Finish',
    rating: 4.7,
    reviews: 74,
    isNew: true,
  },

  // 5. Sports & Legends
  {
    id: 'sp1',
    title: 'Leo Messi: World Champion 2022',
    slug: 'leo-messi-world-champion-2022',
    category: 'Sports & Legends',
    subcategory: 'Football Icons',
    tags: ['Messi', 'Football', 'World Cup', 'Argentina', 'GOAT'],
    image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80',
    description: 'The golden moment of sporting immortality. Lionel Messi lifting the World Cup trophy in Qatar.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 5.0,
    reviews: 290,
    isBestSeller: true,
    featured: true,
  },
  {
    id: 'sp2',
    title: 'Cristiano Ronaldo: The Siiiuuu Silhouette',
    slug: 'cristiano-ronaldo-the-siiiuuu-silhouette',
    category: 'Sports & Legends',
    subcategory: 'Football Icons',
    tags: ['CR7', 'Ronaldo', 'Real Madrid', 'Football', 'Legend'],
    image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=800&auto=format&fit=crop&q=80',
    description: 'The most iconic celebration in football history captured in high-contrast stadium floodlight brilliance.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.9,
    reviews: 230,
  },
  {
    id: 'sp3',
    title: 'Kobe Bryant: Mamba Mentality 24',
    slug: 'kobe-bryant-mamba-mentality',
    category: 'Sports & Legends',
    subcategory: 'Basketball',
    tags: ['Kobe', 'Lakers', 'Basketball', 'NBA', 'Mamba'],
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&auto=format&fit=crop&q=80',
    description: 'Relentless passion and timeless legacy of Kobe Bryant. Pure purple & gold intensity.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.9,
    reviews: 148,
  },

  // 7. Bikes & Superbikes
  {
    id: 'b1',
    title: 'Ducati Panigale V4R: Bologna Red',
    slug: 'ducati-panigale-v4r-bologna-red',
    category: 'Bikes & Superbikes',
    subcategory: 'Superbikes',
    tags: ['Ducati', 'Superbike', 'Racing', 'MotoGP', 'Motorcycle'],
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&auto=format&fit=crop&q=80',
    description: 'Pure Italian racing pedigree. Aerodynamic carbon wings and roaring 221 horsepower Desmosedici engine.',
    paperQuality: '300 GSM Heavyweight Matte Finish',
    rating: 4.8,
    reviews: 98,
    isBestSeller: true,
  },
  {
    id: 'b2',
    title: 'Harley-Davidson: Iron 888 Dark Custom',
    slug: 'harley-davidson-iron-dark-custom',
    category: 'Bikes & Superbikes',
    subcategory: 'Cruisers',
    tags: ['Harley', 'Bobber', 'Cruiser', 'Custom', 'Motorcycle'],
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&auto=format&fit=crop&q=80',
    description: 'Raw blacked-out V-Twin rumbling down empty highway tarmac at golden hour.',
    paperQuality: '300 GSM Heavyweight Matte Finish',
    rating: 4.7,
    reviews: 73,
  },
  {
    id: 'b3',
    title: 'Cafe Racer: Vintage British Single',
    slug: 'cafe-racer-vintage-british-single',
    category: 'Bikes & Superbikes',
    subcategory: 'Retro Classics',
    tags: ['Cafe Racer', 'Retro', 'Vintage', 'Custom', 'Classic'],
    image: 'https://images.unsplash.com/photo-1558981408-db0ecd8a1ee4?w=800&auto=format&fit=crop&q=80',
    description: 'Handcrafted leather seat, polished aluminum tank, and clip-on handlebars for the discerning gentleman rider.',
    paperQuality: '300 GSM Heavyweight Matte Finish',
    rating: 4.8,
    reviews: 64,
    isNew: true,
  },

  // 8. Gym & Motivational
  {
    id: 'gm1',
    title: 'Discipline Over Motivation: Heavy Iron',
    slug: 'discipline-over-motivation-heavy-iron',
    category: 'Gym & Motivational',
    subcategory: 'Mindset',
    tags: ['Gym', 'Fitness', 'Discipline', 'Motivation', 'Bodybuilding'],
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=80',
    description: 'Bold typography with distressed raw chalk textures. The ultimate reminder for your home gym or workout space.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.9,
    reviews: 215,
    isBestSeller: true,
    featured: true,
  },
  {
    id: 'gm2',
    title: 'Arnold Schwarzenegger: Golden Era Venice',
    slug: 'arnold-schwarzenegger-golden-era-venice',
    category: 'Gym & Motivational',
    subcategory: 'Legends',
    tags: ['Arnold', 'Mr Olympia', 'Gold Gym', 'Fitness', 'Vintage'],
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80',
    description: 'Classic monochrome portrait of Arnold Schwarzenegger pumping iron at Gold’s Gym Venice Beach in the 1970s.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.9,
    reviews: 188,
  },
  {
    id: 'gm3',
    title: 'Memento Mori & Amor Fati: Stoic Compass',
    slug: 'memento-mori-amor-fati-stoic-compass',
    category: 'Gym & Motivational',
    subcategory: 'Stoicism',
    tags: ['Stoic', 'Philosophy', 'Marcus Aurelius', 'Minimalist'],
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80',
    description: 'Marcus Aurelius & Seneca teachings captured in refined luxury serif typography and geometric hourglass design.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.8,
    reviews: 92,
  },

  // 9. Spiritual & Devotional
  {
    id: 'spg1',
    title: 'Lord Shiva: The Cosmic Adiyogi Meditation',
    slug: 'lord-shiva-cosmic-adiyogi-meditation',
    category: 'Gods & Devotional',
    subcategory: 'Vedic Deities',
    tags: ['Shiva', 'Mahadev', 'Bholenath', 'Spiritual', 'Meditation'],
    image: 'https://images.unsplash.com/photo-1545239351-ef35f43d514b?w=800&auto=format&fit=crop&q=80',
    description: 'Tranquil yet fierce representation of Lord Shiva in deep Himalayan cosmic dhyana. Rich indigo & saffron tones.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 5.0,
    reviews: 310,
    isBestSeller: true,
    featured: true,
  },
  {
    id: 'spg2',
    title: 'Lord Krishna: Vrindavan Flute Harmony',
    slug: 'lord-krishna-vrindavan-flute-harmony',
    category: 'Gods & Devotional',
    subcategory: 'Divine Art',
    tags: ['Krishna', 'Radha Krishna', 'Divine', 'Peacock', 'Spiritual'],
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80',
    description: 'Ethereal artwork depicting Shri Krishna playing the divine flute surrounded by gentle peacocks and Yamuna waves.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.9,
    reviews: 195,
  },
  {
    id: 'spg3',
    title: 'Zen Buddha: Golden Lotus Enlightenment',
    slug: 'zen-buddha-golden-lotus-enlightenment',
    category: 'Gods & Devotional',
    subcategory: 'Peace & Zen',
    tags: ['Buddha', 'Zen', 'Peace', 'Lotus', 'Spiritual'],
    image: 'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=800&auto=format&fit=crop&q=80',
    description: 'Warm gold foil aesthetic with serene meditative Buddha seated on sacred lotus petals.',
    paperQuality: '300 GSM Archival Velvet Matte Paper',
    rating: 4.8,
    reviews: 115,
  },

  // 10. Aesthetic & Minimalist
  {
    id: 'ae1',
    title: 'Bauhaus 1923: Geometric Abstract Exhibition',
    slug: 'bauhaus-1923-geometric-abstract',
    category: 'Aesthetic & Minimalist',
    subcategory: 'Modern Bauhaus',
    tags: ['Bauhaus', 'Minimalist', 'Abstract', 'Modern', 'Gallery'],
    image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&auto=format&fit=crop&q=80',
    description: 'Iconic Weimar exhibition design with harmonious primary geometry, clean circles, and warm cream parchment tone.',
    paperQuality: '300 GSM Fine Art Cotton Textured Paper',
    rating: 4.9,
    reviews: 178,
    isBestSeller: true,
  },
  {
    id: 'ae2',
    title: 'Kyoto Botanical: Zen Ginkgo Leaf Pair',
    slug: 'kyoto-botanical-zen-ginkgo-leaf',
    category: 'Aesthetic & Minimalist',
    subcategory: 'Japandi & Nature',
    tags: ['Japandi', 'Botanical', 'Zen', 'Leaves', 'Minimalist'],
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=800&auto=format&fit=crop&q=80',
    description: 'Subtle earthy ochre and sand textures portraying Japanese ginkgo biloba leaves. Calming aesthetic for bedrooms.',
    paperQuality: '300 GSM Fine Art Cotton Textured Paper',
    rating: 4.8,
    reviews: 134,
  },
  {
    id: 'ae3',
    title: 'Midnight Sun & Wave: Scandinavian Horizon',
    slug: 'midnight-sun-and-wave-scandinavian',
    category: 'Aesthetic & Minimalist',
    subcategory: 'Nordic Art',
    tags: ['Nordic', 'Scandi', 'Minimalist', 'Sun', 'Ocean'],
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
    description: 'Fluid wave arches meeting a terracotta sun against warm off-white linen background.',
    paperQuality: '300 GSM Fine Art Cotton Textured Paper',
    rating: 4.7,
    reviews: 86,
    isNew: true,
  },

  // 11. Music & Pop Culture
  {
    id: 'mu1',
    title: 'Abbey Road: The Beatles 1969 Crosswalk',
    slug: 'the-beatles-abbey-road-1969',
    category: 'Music & Pop Culture',
    subcategory: 'Rock Royalty',
    tags: ['Beatles', 'Rock', 'Music', 'Abbey Road', 'Vinyl'],
    image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
    description: 'The most famous zebra crosswalk in music history. London 1969 album art tribute printed in stunning vintage grain.',
    paperQuality: '300 GSM Heavyweight Matte Finish',
    rating: 4.9,
    reviews: 142,
    isBestSeller: true,
  },
  {
    id: 'mu2',
    title: 'Vinyl Reverie: Retro Turntable & Waveforms',
    slug: 'vinyl-reverie-retro-turntable',
    category: 'Music & Pop Culture',
    subcategory: 'Audiophile & Jazz',
    tags: ['Vinyl', 'Record Player', 'Jazz', 'Music', 'HiFi'],
    image: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=800&auto=format&fit=crop&q=80',
    description: 'Analog warmth in visual form. Macro needle drop on micro-grooved vinyl record.',
    paperQuality: '300 GSM Heavyweight Matte Finish',
    rating: 4.8,
    reviews: 104,
  },
  {
    id: 'mu3',
    title: 'Pink Floyd: Dark Side Prism Spectrum',
    slug: 'pink-floyd-dark-side-prism-spectrum',
    category: 'Music & Pop Culture',
    subcategory: 'Psychedelic Rock',
    tags: ['Pink Floyd', 'Prism', 'Rainbow', 'Rock', 'Music'],
    image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&auto=format&fit=crop&q=80',
    description: 'The legendary triangular prism dispersing white light into the full rainbow spectrum against deep space black.',
    paperQuality: '300 GSM Heavyweight Matte Finish',
    rating: 4.9,
    reviews: 189,
    isNew: true,
  },
];

// Helper calculations based on pricing table
export const PASSE_PARTOUT_MAT_EXTRA = 100;

export const calculatePrice = (
  size: PosterSize | string,
  isFramed: boolean,
  withMat: boolean = false
): number => {
  const cfg = SIZE_PRICING[size as PosterSize] || SIZE_PRICING['A4'];
  if (!isFramed) return cfg.unframedPrice;
  return cfg.framedPrice + (withMat ? PASSE_PARTOUT_MAT_EXTRA : 0);
};

export const calculateOriginalPrice = (
  size: PosterSize | string,
  isFramed: boolean,
  withMat: boolean = false
): number => {
  const cfg = SIZE_PRICING[size as PosterSize] || SIZE_PRICING['A4'];
  if (!isFramed) return cfg.originalUnframedPrice;
  return cfg.originalFramedPrice + (withMat ? PASSE_PARTOUT_MAT_EXTRA : 0);
};

// WhatsApp Integration Helpers
export const STORE_WHATSAPP_NUMBER = '918278224150'; // Shop WhatsApp Number (with country code 91)
export const MINIMUM_ORDER_AMOUNT = 249;
export const HARYANA_SHIPPING_COST = 150;
export const OUTSIDE_HARYANA_SHIPPING_COST = 250;
export const FREE_SHIPPING_THRESHOLD = 0;
export const STANDARD_SHIPPING_COST = HARYANA_SHIPPING_COST;

export const isHaryanaDestination = (state?: string, pincode?: string): boolean => {
  const s = (state || '').trim().toLowerCase();
  if (s) {
    return s === 'haryana' || s.includes('haryana');
  }
  const pin = (pincode || '').replace(/\s+/g, '');
  if (/^1[23]\d{4}$/.test(pin)) {
    return true;
  }
  return false;
};

const extractPackCountFromItem = (item: CartItem): number => {
  if (item.personalizationDetails?.frameCount) {
    const n = Number(item.personalizationDetails.frameCount);
    if (Number.isFinite(n) && n > 0) return n;
  }
  const text = `${item.selectedSize} ${item.customLabel || ''} ${item.product.title}`;
  const setMatch = text.match(/Set of (\d+)/i);
  if (setMatch) return Math.max(1, Number(setMatch[1]));
  const framesMatch = text.match(/(\d+)\s*Frames/i);
  if (framesMatch) return Math.max(1, Number(framesMatch[1]));
  return 1;
};

export const estimateCartWeightKg = (
  items: CartItem[]
): { weightKg: number; large13x19Count: number; hasWeightBasedCharge: boolean } => {
  let weightKg = 0;
  let large13x19Count = 0;

  for (const item of items) {
    const text = `${item.selectedSize} ${item.customLabel || ''} ${item.product.title}`.toLowerCase();
    const qty = Math.max(1, item.quantity);
    const packCount = extractPackCountFromItem(item);

    if (item.personalizationDetails?.large13x19Count) {
      const n13 = Number(item.personalizationDetails.large13x19Count) || 0;
      const otherCount = Math.max(0, packCount - n13);
      large13x19Count += n13 * qty;
      weightKg += (n13 * 1.1 + otherCount * 0.45) * qty;
    } else if (
      text.includes('13×19') ||
      text.includes('13x19') ||
      text.includes('13 × 19') ||
      text.includes('a3')
    ) {
      large13x19Count += packCount * qty;
      weightKg += packCount * 1.1 * qty;
    } else {
      weightKg += packCount * 0.45 * qty;
    }
  }

  return {
    weightKg: Math.round(weightKg * 10) / 10,
    large13x19Count,
    hasWeightBasedCharge: large13x19Count >= 3 || weightKg > 2,
  };
};

export const calculateCartDeliveryFee = (
  items: CartItem[],
  state?: string,
  pincode?: string
): {
  fee: number;
  baseRate: number;
  weightSurcharge: number;
  weightKg: number;
  large13x19Count: number;
  hasWeightBasedCharge: boolean;
  isHaryana: boolean;
} => {
  const isHaryana = isHaryanaDestination(state, pincode);
  const baseRate = isHaryana ? HARYANA_SHIPPING_COST : OUTSIDE_HARYANA_SHIPPING_COST;
  const { weightKg, large13x19Count, hasWeightBasedCharge } = estimateCartWeightKg(items);

  if (items.length === 0) {
    return {
      fee: 0,
      baseRate,
      weightSurcharge: 0,
      weightKg: 0,
      large13x19Count: 0,
      hasWeightBasedCharge: false,
      isHaryana,
    };
  }

  const extraKgUnits = hasWeightBasedCharge ? Math.max(0, Math.ceil(weightKg - 2)) : 0;
  const perExtraKgRate = isHaryana ? 70 : 115;
  const weightSurcharge = extraKgUnits * perExtraKgRate;

  return {
    fee: baseRate + weightSurcharge,
    baseRate,
    weightSurcharge,
    weightKg,
    large13x19Count,
    hasWeightBasedCharge,
    isHaryana,
  };
};

export const calculateStateShippingFee = (state?: string, pincode?: string): number => {
  return isHaryanaDestination(state, pincode)
    ? HARYANA_SHIPPING_COST
    : OUTSIDE_HARYANA_SHIPPING_COST;
};

export const generateProductWhatsAppUrl = (
  product: Product,
  size: PosterSize,
  isFramed: boolean,
  frameColor: string = 'Matte Black',
  quantity: number = 1,
  withMat: boolean = false,
  customUnitPrice?: number,
  customSpecLabel?: string
): string => {
  const unitPrice =
    typeof customUnitPrice === 'number' && customUnitPrice > 0
      ? customUnitPrice
      : calculatePrice(size, isFramed, withMat);
  const totalPrice = unitPrice * quantity;
  const framingText = isFramed
    ? `Framed (${frameColor}${customSpecLabel ? ` • ${customSpecLabel}` : ''}${withMat ? ' + Passe-Partout Mat' : ''})`
    : 'Without Frame (Rolled Print)';

  const message = [
    `*WALLORA - Order Enquiry* 🖼️✨`,
    `_Turn Your Walls Into Art._`,
    `----------------------------------------`,
    `• *Poster:* ${product.title}`,
    `• *Category:* ${product.category}`,
    `• *Size:* ${size} (${SIZE_PRICING[size].dimensions})`,
    `• *Option:* ${framingText}`,
    `• *Quantity:* ${quantity}`,
    `• *Total Price:* ₹${totalPrice}`,
    `• *Product Link:* ${window.location.origin}/product/${product.id}`,
    `----------------------------------------`,
    `Hi WALLORA! I would like to place an order / enquire about delivery for this poster. Please confirm!`,
  ].join('\n');

  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};

export const generateCartWhatsAppUrl = (
  items: CartItem[],
  customerInfo?: {
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  },
  discountInfo?: {
    code: string;
    discountAmount: number;
    discountPercent?: number;
    orderId?: string;
  },
  shippingOverride?: number
): string => {
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const deliveryInfo = calculateCartDeliveryFee(items, customerInfo?.state, customerInfo?.pincode);
  const shipping =
    typeof shippingOverride === 'number'
      ? shippingOverride
      : customerInfo?.state || customerInfo?.pincode
      ? deliveryInfo.fee
      : HARYANA_SHIPPING_COST;
  const discountAmt = discountInfo?.discountAmount ? Math.max(0, discountInfo.discountAmount) : 0;
  const grandTotal = Math.max(0, subtotal - discountAmt) + shipping;

  const itemsList = items
    .map((item, idx) => {
      const customLines = item.personalizationDetails
        ? Object.entries(item.personalizationDetails)
          .filter(([, val]) => Boolean(val))
          .map(([k, val]) => `   ${k}: ${val}`)
          .join('\n')
        : '';
      return `${idx + 1}. *${item.product.title}*\n   Size: ${item.selectedSize} | ${item.isFramed ? `Framed (${item.selectedFrameColor || 'Black'})` : 'Without Frame'
        }${customLines ? `\n${customLines}` : ''}\n   Qty: ${item.quantity} × ₹${item.unitPrice} = ₹${item.totalPrice
        }`;
    })
    .join('\n\n');

  const customerDetails = customerInfo && customerInfo.name
    ? `\n*Customer Delivery Info:*\n• Name: ${customerInfo.name}\n• Phone: ${customerInfo.phone || 'N/A'}\n• Address: ${customerInfo.address || ''}, ${customerInfo.city || ''}${customerInfo.state ? `, ${customerInfo.state}` : ''} - ${customerInfo.pincode || ''}\n`
    : '';

  const discountLine =
    discountInfo && discountAmt > 0
      ? `• *Wall Stories Reward (${discountInfo.code}${discountInfo.discountPercent ? ` - ${discountInfo.discountPercent}% OFF` : ''}):* -₹${discountAmt}`
      : null;

  const message = [
    `*WALLORA - Cart Order Enquiry* 🛒✨`,
    `_Turn Your Walls Into Art._`,
    discountInfo?.orderId ? `• *Order Reference:* ${discountInfo.orderId}` : null,
    `----------------------------------------`,
    itemsList,
    `----------------------------------------`,
    `• *Subtotal:* ₹${subtotal}`,
    discountLine,
    `• *Delivery:* ₹${shipping} (${
      deliveryInfo.hasWeightBasedCharge
        ? `${deliveryInfo.isHaryana ? 'Haryana' : 'Outside Haryana'} • ${deliveryInfo.weightKg} kg parcel by weight`
        : deliveryInfo.isHaryana
        ? 'Haryana Standard Parcel'
        : 'Outside Haryana Parcel'
    })`,
    `• *Grand Total:* ₹${grandTotal}`,
    customerDetails,
    `----------------------------------------`,
    `Hello WALLORA team! I would like to confirm this order. Please share payment / dispatch details. Thank you!`,
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};
