export interface RawPoster {
  id: string;
  filename: string;
  title: string;
  imageSrc: string;
  category: string;
  folder: string;
}

// Vite recursive asset glob: imports all images from raw_posters and ANY subfolder!
// (e.g. raw_posters/sports/..., raw_posters/anime/..., raw_posters/cars/..., etc.)
const rawImageModules = import.meta.glob<string>(
  [
    '../assets/Gods/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Gods/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Typography Art/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Typography Art/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Aesthetic Prints/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Aesthetic Prints/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Minimalist Collection/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/Minimalist Collection/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/raw_posters/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '../assets/raw_posters/**/*.{jfif,jpeg,jpg,png,webp,avif,svg}',
    '!../assets/raw_posters/cars/**',
    '!../assets/raw_posters/anime/**',
    '!../assets/raw_posters/marvel/**',
    '!../assets/raw_posters/dc/**',
  ],
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
);

export const RESERVED_ASSET_CATEGORY_FOLDERS = [
  'Typography Art',
  'Aesthetic Prints',
  'Minimalist Collection',
] as const;

// Format folder names into clean human-readable categories
export const formatCategoryName = (folder: string): string => {
  if (!folder) return 'General';
  const clean = folder.trim();
  const lower = clean.toLowerCase();

  // Smart friendly display names for all poster folders
  if (lower === 'gods' || lower === 'god' || lower === 'devotional') return 'Gods & Devotional';
  if (lower === 'sports' || lower === 'sport') return 'Sports & Legends';
  if (lower === 'bikes' || lower === 'bike') return 'Bikes & Superbikes';
  if (lower === 'movie poster' || lower === 'movies' || lower === 'cinema') return 'Movies & Cinema';
  if (lower === 'india graphic' || lower === 'indian' || lower === 'desi') return 'India Graphic';
  if (lower === 'gym' || lower === 'fitness') return 'Gym & Motivational';
  if (lower === 'music' || lower === 'bands') return 'Music & Pop Culture';
  if (lower === 'gaming' || lower === 'games') return 'Gaming & Cyberpunk';
  if (lower === 'quotes' || lower === 'typography') return 'Quotes & Typography';
  if (lower === 'typography art') return 'Typography Art';
  if (lower === 'aesthetic prints' || lower === 'aesthetic print') return 'Aesthetic Prints';
  if (lower === 'minimalist collection' || lower === 'minimalist') return 'Minimalist Collection';
  if (lower === 'vintage aesthetic' || lower === 'vintage' || lower === 'retro') return 'Vintage & Retro';
  if (lower === 'nature and travel' || lower === 'travel') return 'Nature & Travel';
  if (lower === 'others' || lower === 'other') return 'Aesthetic & Minimalist';

  // Capitalize every word nicely for any new folder created by user:
  // e.g. "gym motivation" -> "Gym Motivation", "aesthetic vibes" -> "Aesthetic Vibes"
  return clean
    .split(/[\s-_]+/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
};

// Unlicensed third-party IP filter (Marvel, DC, anime, and branded car posters excluded without licence)
const UNLICENSED_FOLDERS = new Set([
  'cars',
  'car',
  'anime',
  'marvel',
  'dc',
  'avengers',
  'batman',
]);

const UNLICENSED_IP_KEYWORDS = [
  'marvel',
  'avengers',
  'iron man',
  'ironman',
  'spider-man',
  'spiderman',
  'spidy',
  'venom',
  'thor',
  'loki',
  'hulk',
  'wakanda',
  'vakanda',
  'captain america',
  'deadpool',
  'wolverine',
  'batman',
  'superman',
  'joker',
  'harley quinn',
  'justice league',
  'dc comic',
  'gotham',
  'anime',
  'naruto',
  'sasuke',
  'itachi',
  'uchiha',
  'kakashi',
  'sukuna',
  'gojo',
  'jujutsu',
  'one piece',
  'luffy',
  'zoro',
  'dragon ball',
  'goku',
  'vegeta',
  'solo leveling',
  'attack on titan',
  'eren',
  'demon slayer',
  'tanjiro',
  'shinchan',
  'chainsaw man',
  'porsche',
  'bmw',
  'mercedes',
  'ferrari',
  'lamborghini',
  'mclaren',
  'rolls royce',
  'rolls-royce',
  'defender',
  'aston martin',
  'supra',
  'skyline',
  'gtr',
  'gt-r',
  'mustang',
  'corvette',
  'camaro',
  'bugatti',
  'koenigsegg',
  'pagani',
  'audi ',
  'f1 ',
  'formula 1',
];

export const isUnlicensedIpPoster = (
  folderName: string,
  filename: string,
  title: string
): boolean => {
  const folder = folderName.trim().toLowerCase();
  if (UNLICENSED_FOLDERS.has(folder)) return true;

  const combined = `${folder} ${filename.toLowerCase()} ${title.toLowerCase()}`;
  return UNLICENSED_IP_KEYWORDS.some((kw) => combined.includes(kw));
};

// Fallback keyword classification for images sitting directly in the root folder
const detectCategoryFromKeywords = (filename: string, title: string): string => {
  const fn = filename.toLowerCase();
  const t = title.toLowerCase();

  if (
    fn.includes('panigale') ||
    fn.includes('ducati') ||
    fn.includes('s1000rr') ||
    fn.includes('yamaha') ||
    fn.includes('gt 650') ||
    fn.includes('penigale') ||
    fn.includes('bike')
  ) {
    return 'Bikes & Superbikes';
  }

  if (
    fn.includes('krishna') ||
    fn.includes('mahadev') ||
    fn.includes('hanuman') ||
    fn.includes('vishnu') ||
    fn.includes('shyam') ||
    fn.includes('khatu') ||
    fn.includes('ram')
  ) {
    return 'Gods & Devotional';
  }

  if (
    fn.includes('virat') ||
    fn.includes('football') ||
    fn.includes('messi') ||
    fn.includes('cr7') ||
    fn.includes('neymar') ||
    fn.includes('sport') ||
    fn.includes('brave') ||
    fn.includes('quit')
  ) {
    return 'Sports & Legends';
  }

  if (t.includes('quote') || fn.includes('mindset') || fn.includes('hustle')) {
    return 'Gym & Motivational';
  }

  return 'Aesthetic & Minimalist';
};

// Retrieve all raw posters with dynamic folder & category detection
export const getRawPosters = (): RawPoster[] => {
  const posters: RawPoster[] = [];
  const seenIds = new Set<string>();

  for (const path in rawImageModules) {
    const imageSrc = rawImageModules[path];
    if (!imageSrc || typeof imageSrc !== 'string') continue;

    // Normalize slashes
    const normalized = path.replace(/\\/g, '/');

    // Extract folder & filename cleanly from /raw_posters/... or /assets/<Folder>/...
    let folderName = '';
    let filenameWithExt = '';

    if (normalized.includes('/raw_posters/')) {
      const markerIdx = normalized.lastIndexOf('/raw_posters/');
      const relative = normalized.slice(markerIdx + '/raw_posters/'.length);
      const segments = relative.split('/');
      filenameWithExt = segments.pop() || '';
      folderName = segments.length > 0 ? segments[0].trim() : '';
    } else {
      const assetMatch = normalized.match(/\/assets\/([^/]+)\/(.+)$/);
      if (assetMatch) {
        folderName = assetMatch[1].trim();
        const subSegments = assetMatch[2].split('/');
        filenameWithExt = subSegments.pop() || '';
      } else {
        filenameWithExt = normalized.split('/').pop() || '';
      }
    }

    // Prevent duplicate entries if caught by multiple patterns
    const uniqueId = `raw-${folderName ? `${folderName.toLowerCase()}-` : ''}${filenameWithExt}`;
    if (seenIds.has(uniqueId)) continue;
    seenIds.add(uniqueId);

    // Clean up filename to readable title
    const nameWithoutExt = filenameWithExt
      .replace(/\.(jfif|jpeg|jpg|png|webp|avif|svg)+$/i, '')
      .replace(/\.(jfif|jpeg|jpg|png|webp|avif|svg)+$/i, '');

    let cleanTitle = nameWithoutExt
      .replace(/^[#_]+/, '')
      .replace(/[_-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanTitle || cleanTitle.length < 2) {
      cleanTitle = 'Poster Art';
    } else {
      cleanTitle = cleanTitle.slice(0, 36);
    }

    if (isUnlicensedIpPoster(folderName, filenameWithExt, cleanTitle)) {
      continue;
    }

    // Dynamic category resolution:
    // Classify files in generic "all poster" root folder by keywords so no redundant "All Poster" bucket is shown
    const category =
      folderName && folderName.toLowerCase() !== 'all poster'
        ? formatCategoryName(folderName)
        : detectCategoryFromKeywords(filenameWithExt, cleanTitle);

    posters.push({
      id: uniqueId,
      filename: filenameWithExt,
      title: cleanTitle,
      imageSrc,
      category,
      folder: folderName,
    });
  }

  return posters;
};

// Dynamically extract all unique categories currently existing across folders
export const getRawCategories = (): string[] => {
  const all = getRawPosters();
  const categorySet = new Set<string>(RESERVED_ASSET_CATEGORY_FOLDERS);

  for (const p of all) {
    if (p.category) {
      categorySet.add(p.category);
    }
  }

  const sorted = Array.from(categorySet).sort();
  return ['All', ...sorted];
};

// Return randomly shuffled subset of N posters
export const getRandomRawPosters = (count: number = 24): RawPoster[] => {
  const all = getRawPosters();
  if (all.length === 0) return [];

  // Fisher-Yates shuffle
  const shuffled = [...all];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, Math.min(count, shuffled.length));
};

// Filter posters dynamically by category (folder or keyword)
export const getThemedRawPosters = (category: string, fallbackToAll: boolean = true): RawPoster[] => {
  const all = getRawPosters();
  if (!category || category === 'All') return all;

  const catLower = category.toLowerCase().trim();
  const primaryWord = catLower.split('&')[0].trim();

  // 1. Direct match or primary-word match on poster.category or poster.folder
  const matches = all.filter(p => {
    const pCat = p.category.toLowerCase();
    const pFold = p.folder.toLowerCase();

    if (pFold && (pFold === catLower || catLower.includes(pFold) || pFold.includes(catLower))) {
      return true;
    }
    if (pCat === catLower || pCat.includes(catLower) || catLower.includes(pCat)) {
      return true;
    }
    if (primaryWord.length >= 3 && pCat.includes(primaryWord)) {
      return true;
    }
    return false;
  });

  if (matches.length > 0) {
    return matches;
  }

  // 2. Fallback to keyword search across filenames and titles
  const keywordMatches = all.filter(p => {
    const fn = p.filename.toLowerCase();
    const t = p.title.toLowerCase();
    return fn.includes(catLower) || t.includes(catLower);
  });

  if (keywordMatches.length > 0) {
    return keywordMatches;
  }

  return fallbackToAll ? all : [];
};

// Find single raw poster matching keywords
export const findRawPoster = (keywords: string[]): RawPoster | undefined => {
  const all = getRawPosters();
  for (const kw of keywords) {
    const k = kw.toLowerCase();
    const found = all.find(
      p => p.filename.toLowerCase().includes(k) || p.title.toLowerCase().includes(k)
    );
    if (found) return found;
  }
  return all[0];
};

// Convert all raw posters into full Product format for store catalog
export const getRawProducts = () => {
  const rawList = getRawPosters();
  return rawList.map((rp, i) => ({
    id: rp.id,
    title: rp.title,
    slug: rp.id,
    category: rp.category,
    subcategory: rp.folder ? rp.folder.charAt(0).toUpperCase() + rp.folder.slice(1) : 'Art Print',
    tags: ['Raw Poster', rp.category, '300 GSM', 'Archival', rp.folder],
    image: rp.imageSrc,
    description: `High-definition 300 GSM Archival Velvet Print sized for 9 × 13" Frame — Poster: A4 (8 × 12 in): ${rp.title}. Printed with non-fade pigment inks. Currently available exclusively for A4 (9 × 13") frames.`,
    paperQuality: '300 GSM Heavyweight Archival Velvet Paper',
    rating: 4.8 + ((i % 3) * 0.1),
    reviews: 65 + (i % 80),
    isBestSeller: i % 4 === 0,
    isNew: i % 3 === 0,
    featured: i % 5 === 0,
  }));
};
