import React, { useState, useMemo, useRef, type ChangeEvent, type DragEvent } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Home,
  Layers,
  Sparkles,
  Check,
  RotateCcw,
  Download,
  MessageCircle,
  Instagram,
  Move,
  Maximize2,
  Sun,
  Palette,
  Search,
  X,
  Sliders,
  LayoutGrid,
  Images,
  Gift,
  Heart,
  Users,
  Type,
  Loader2,
  Camera,
} from 'lucide-react';
import { STORE_WHATSAPP_NUMBER } from '@/data/products';
import { getRawPosters, getRawCategories } from '@/data/rawPosters';
import { INSTAGRAM_URL } from '@/components/WalloraLogo';
import {
  BLACK_FRAME_STYLE,
  COLLAGE_DESIGN_EXTRA,
  CUSTOM_FRAME_SIZES,
  GALLERY_TEMPLATES,
  OCCASION_PALETTES,
  OCCASION_TEMPLATES,
  ROOM_PRESETS,
  SINGLE_COLLAGE_LAYOUTS,
  SOLID_WALL_COLORS,
  TEMPLATE_DESIGN_EXTRA,
  type CollageBox,
  type CustomFrameSize,
  type FitMode,
  type GalleryTemplate,
  type OccasionCategory,
  type OccasionTemplateSpec,
  type Orientation,
  type RoomPreset,
  type SingleCollageLayout,
  type StudioMode,
} from '@/data/customFrameTemplates';

type BgMode = 'room-preset' | 'custom-room' | 'solid-color';
type ControlTab = 'design' | 'photo' | 'background' | 'frame';

interface PhotoSlotItem {
  imageSrc: string;
  title: string;
  source: 'catalog' | 'upload' | 'url';
  fitMode: FitMode;
}

interface GalleryWallSlot {
  id: string;
  label: string;
  size: CustomFrameSize;
  orientation: Orientation;
  imageSrc: string;
  title: string;
  source: 'catalog' | 'upload' | 'url';
  fitMode: FitMode;
}

interface PositionedWallFrame {
  slot: GalleryWallSlot;
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

const COLLAGE_INNER_BGS = [
  { name: 'White', color: '#FFFFFF', text: '#171717' },
  { name: 'Cream', color: '#FAF6EE', text: '#2B2118' },
  { name: 'Blush', color: '#FFF2F6', text: '#3B1D28' },
  { name: 'Black', color: '#141414', text: '#FFFFFF' },
];

const SIZE_LIST: CustomFrameSize[] = ['A4', 'A3'];

const HEART_CLIP_SVG_PATH =
  'M 0.5 0.92 C 0.15 0.72 0.02 0.48 0.02 0.3 C 0.02 0.14 0.14 0.04 0.28 0.04 C 0.38 0.04 0.46 0.1 0.5 0.18 C 0.54 0.1 0.62 0.04 0.72 0.04 C 0.86 0.04 0.98 0.14 0.98 0.3 C 0.98 0.48 0.85 0.72 0.5 0.92 Z';

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i;

function isLikelyImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  if (!file.type && file.name && IMAGE_EXT_REGEX.test(file.name)) return true;
  if (file.type === '' && file.size > 0) return true; // Mobile document pickers often omit MIME
  return false;
}

/**
 * Mobile-safe image loader & downscaler:
 * - Handles huge 12MP-50MP phone camera photos smoothly without crashing browser memory
 * - Preserves browser EXIF auto-orientation via Canvas draw
 * - Falls back cleanly if canvas resize is unavailable
 */
async function processMobileImageFile(
  file: File,
  maxDimension = 1600
): Promise<{ dataUrl: string; orientation: Orientation }> {
  if (!isLikelyImageFile(file)) {
    throw new Error('Please choose a valid photo (JPG, PNG, WEBP).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('decode-failed'));
      el.src = objectUrl;
    });

    const orientation: Orientation = img.width > img.height * 1.1 ? 'landscape' : 'portrait';
    const scale = Math.min(maxDimension / img.width, maxDimension / img.height, 1);
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const compressed = canvas.toDataURL('image/jpeg', 0.88);
      return { dataUrl: compressed, orientation };
    }

    // Fallback to FileReader if 2D canvas unavailable
    const raw = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('read-failed'));
      reader.onerror = () => reject(new Error('read-failed'));
      reader.readAsDataURL(file);
    });
    return { dataUrl: raw, orientation };
  } catch (err) {
    // Fallback attempt with FileReader in case objectURL failed on restricted webviews
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('read-failed'));
        reader.onerror = () => reject(new Error('read-failed'));
        reader.readAsDataURL(file);
      });
      const probe = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('unsupported-format'));
        el.src = dataUrl;
      });
      const orientation: Orientation = probe.width > probe.height * 1.1 ? 'landscape' : 'portrait';
      return { dataUrl, orientation };
    } catch {
      const isHeic = /\.heic|\.heif/i.test(file.name) || file.type.includes('heic') || file.type.includes('heif');
      if (isHeic) {
        throw new Error(
          'iPhone HEIC photo detected — please upload a JPG/PNG photo or screenshot of the wall.'
        );
      }
      throw err instanceof Error && err.message !== 'decode-failed'
        ? err
        : new Error('Could not open this photo. Please try a JPG or PNG image.');
    }
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function getSlotDimensionsCm(size: CustomFrameSize, orientation: Orientation): { w: number; h: number } {
  const base = CUSTOM_FRAME_SIZES[size].cmPortrait;
  return orientation === 'landscape' ? { w: base.h, h: base.w } : { w: base.w, h: base.h };
}

function computeGalleryLayout(
  template: GalleryTemplate,
  slots: GalleryWallSlot[],
  gapCm: number
): { positioned: PositionedWallFrame[]; totalW: number; totalH: number } {
  if (template.kind === 'asymmetric' && template.blueprints) {
    const gapScale = gapCm / 3;
    const raw = slots.map((slot, index) => {
      const bp = template.blueprints![index] || template.blueprints![0];
      const dims = getSlotDimensionsCm(slot.size, slot.orientation);
      return {
        slot,
        index,
        x: bp.x * gapScale,
        y: bp.y * gapScale,
        w: dims.w,
        h: dims.h,
      };
    });

    const minX = Math.min(...raw.map((r) => r.x));
    const minY = Math.min(...raw.map((r) => r.y));
    const normalized = raw.map((r) => ({ ...r, x: r.x - minX, y: r.y - minY }));
    const totalW = Math.max(...normalized.map((r) => r.x + r.w));
    const totalH = Math.max(...normalized.map((r) => r.y + r.h));
    return { positioned: normalized, totalW, totalH };
  }

  const cols = template.cols || 1;
  const rows = template.rows || 1;
  const colWidths = Array(cols).fill(0);
  const rowHeights = Array(rows).fill(0);

  slots.forEach((slot, idx) => {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const dims = getSlotDimensionsCm(slot.size, slot.orientation);
    if (dims.w > colWidths[c]) colWidths[c] = dims.w;
    if (dims.h > rowHeights[r]) rowHeights[r] = dims.h;
  });

  const colOffsets: number[] = [];
  let accX = 0;
  for (let c = 0; c < cols; c++) {
    colOffsets.push(accX);
    accX += colWidths[c] + gapCm;
  }

  const rowOffsets: number[] = [];
  let accY = 0;
  for (let r = 0; r < rows; r++) {
    rowOffsets.push(accY);
    accY += rowHeights[r] + gapCm;
  }

  const positioned: PositionedWallFrame[] = slots.map((slot, idx) => {
    const c = idx % cols;
    const r = Math.floor(idx / cols);
    const dims = getSlotDimensionsCm(slot.size, slot.orientation);
    const x = colOffsets[c] + (colWidths[c] - dims.w) / 2;
    const y = rowOffsets[r] + (rowHeights[r] - dims.h) / 2;
    return { slot, index: idx, x, y, w: dims.w, h: dims.h };
  });

  const totalW = Math.max(1, accX - gapCm);
  const totalH = Math.max(1, accY - gapCm);
  return { positioned, totalW, totalH };
}

export default function FramePreview() {
  const rawPosters = useMemo(() => getRawPosters(), []);
  const availableCategories = useMemo(() => getRawCategories(), []);

  const makeDefaultPhotoPool = (count: number, existing?: PhotoSlotItem[]): PhotoSlotItem[] =>
    Array.from({ length: count }, (_, idx) => {
      const prev = existing?.[idx];
      if (prev) return prev;
      const p = rawPosters[idx % Math.max(1, rawPosters.length)];
      return {
        imageSrc: p?.imageSrc || '/wallora-logo.jpg',
        title: p?.title || `Photo ${idx + 1}`,
        source: 'catalog',
        fitMode: 'cover',
      };
    });

  // Top-level Studio Mode
  const [studioMode, setStudioMode] = useState<StudioMode>('single');
  const [activeTab, setActiveTab] = useState<ControlTab>('photo');

  // Shared Single-Frame Specs
  const [singleSize, setSingleSize] = useState<CustomFrameSize>('A4');
  const [singleOrientation, setSingleOrientation] = useState<Orientation>('portrait');

  // Photo Pool
  const [photoPool, setPhotoPool] = useState<PhotoSlotItem[]>(() => makeDefaultPhotoPool(12));
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);

  // Mode 2: Single-Frame Multi-Photo Collage State
  const [activeCollage, setActiveCollage] = useState<SingleCollageLayout>(
    SINGLE_COLLAGE_LAYOUTS[4]
  );
  const [collageInnerBg, setCollageInnerBg] = useState(COLLAGE_INNER_BGS[0]);
  const [collageGapPx, setCollageGapPx] = useState<number>(2);
  const [collageRounded, setCollageRounded] = useState<boolean>(true);
  const [showCollageCaption, setShowCollageCaption] = useState<boolean>(true);
  const [collageCaption, setCollageCaption] = useState<string>(
    'Cherish Every Moment, Together Forever!'
  );

  // Mode 3: Occasion Templates State
  const [occasionCat, setOccasionCat] = useState<OccasionCategory>('birthday');
  const [activeTemplateSpec, setActiveTemplateSpec] = useState<OccasionTemplateSpec>(
    OCCASION_TEMPLATES[0]
  );
  const [tplTitle, setTplTitle] = useState<string>(OCCASION_TEMPLATES[0].defaultTitle);
  const [tplSubtitle, setTplSubtitle] = useState<string>(OCCASION_TEMPLATES[0].defaultSubtitle);
  const [tplDate, setTplDate] = useState<string>(OCCASION_TEMPLATES[0].defaultDate);
  const [tplHighlightDay, setTplHighlightDay] = useState<number>(
    OCCASION_TEMPLATES[0].defaultHighlightDay
  );
  const [tplWish, setTplWish] = useState<string>(OCCASION_TEMPLATES[0].defaultWish);
  const [tplPalette, setTplPalette] = useState(OCCASION_PALETTES[0]);

  // Mode 4: Wall Gallery Combos
  const buildWallSlots = (tpl: GalleryTemplate, existing?: GalleryWallSlot[]): GalleryWallSlot[] =>
    Array.from({ length: tpl.count }, (_, idx) => {
      const bp = tpl.blueprints?.[idx];
      const prev = existing?.[idx];
      const fallbackPoster = rawPosters[idx % Math.max(1, rawPosters.length)];
      return {
        id: `wall-slot-${idx + 1}`,
        label: `Frame ${idx + 1}`,
        size: bp ? bp.size : prev?.size || tpl.defaultSize || 'A4',
        orientation: bp ? bp.orientation : prev?.orientation || 'portrait',
        imageSrc: prev?.imageSrc || fallbackPoster?.imageSrc || '/wallora-logo.jpg',
        title: prev?.title || fallbackPoster?.title || `Poster ${idx + 1}`,
        source: prev?.source || 'catalog',
        fitMode: prev?.fitMode || 'cover',
      };
    });

  const [activeGalleryTpl, setActiveGalleryTpl] = useState<GalleryTemplate>(
    GALLERY_TEMPLATES[1]
  );
  const [wallSlots, setWallSlots] = useState<GalleryWallSlot[]>(() =>
    buildWallSlots(GALLERY_TEMPLATES[1])
  );
  const [activeWallSlotIdx, setActiveWallSlotIdx] = useState<number>(0);
  const [wallGapCm, setWallGapCm] = useState<number>(3);

  // Catalog & Upload Helper States
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [catalogSearch, setCatalogSearch] = useState<string>('');

  // Room / Wall Background States
  const [bgMode, setBgMode] = useState<BgMode>('room-preset');
  const [selectedRoomPreset, setSelectedRoomPreset] = useState<RoomPreset>(ROOM_PRESETS[0]);
  const [bgColor, setBgColor] = useState<string>('#FAF8F5');
  const [customRoomBg, setCustomRoomBg] = useState<string>('');
  const [roomBgName, setRoomBgName] = useState<string>('');
  const [roomBgFit, setRoomBgFit] = useState<'cover' | 'contain'>('cover');
  const [roomBrightness, setRoomBrightness] = useState<number>(100);

  // Frame styling & wall placement
  const [withMat, setWithMat] = useState<boolean>(true);
  const [showGlassSheen, setShowGlassSheen] = useState<boolean>(true);
  const [rotation, setRotation] = useState<number>(0);
  const [wallScale, setWallScale] = useState<number>(100);
  const [shadowStrength, setShadowStrength] = useState<number>(75);
  const [stagePos, setStagePos] = useState<{ x: number; y: number }>({ x: 50, y: 45 });

  // Processing & UI feedback states
  const [isProcessingUpload, setIsProcessingUpload] = useState(false);
  const [stageNotice, setStageNotice] = useState<string>('');
  const [stageError, setStageError] = useState<string>('');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [isDraggingRoom, setIsDraggingRoom] = useState(false);
  const [isMovingStage, setIsMovingStage] = useState(false);
  const [showSaveSheet, setShowSaveSheet] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const stageSectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  const maxPoolSlots =
    studioMode === 'single'
      ? 1
      : studioMode === 'collage'
      ? activeCollage.photoCount
      : studioMode === 'template'
      ? activeTemplateSpec.photoCount
      : wallSlots.length;

  const currentSlotIdx =
    studioMode === 'gallery'
      ? Math.min(activeWallSlotIdx, wallSlots.length - 1)
      : Math.min(activePhotoIdx, maxPoolSlots - 1);

  const activePhotoItem: PhotoSlotItem =
    studioMode === 'gallery'
      ? wallSlots[currentSlotIdx] || wallSlots[0]
      : photoPool[currentSlotIdx] || photoPool[0];

  // Computed Pricing Breakdown across all 4 modes
  const pricingSummary = useMemo(() => {
    if (studioMode === 'gallery') {
      const a4Count = wallSlots.filter((s) => s.size === 'A4').length;
      const a3Count = wallSlots.filter((s) => s.size === 'A3').length;
      const total =
        a4Count * CUSTOM_FRAME_SIZES.A4.basePrice + a3Count * CUSTOM_FRAME_SIZES.A3.basePrice;
      return {
        basePrice: total,
        designFee: 0,
        totalPrice: total,
        badge: `${activeGalleryTpl.name} (${wallSlots.length} Frames)`,
        breakdown: [
          a4Count > 0 ? `${a4Count}× A4 (₹${a4Count * CUSTOM_FRAME_SIZES.A4.basePrice})` : '',
          a3Count > 0 ? `${a3Count}× A3 (₹${a3Count * CUSTOM_FRAME_SIZES.A3.basePrice})` : '',
        ]
          .filter(Boolean)
          .join(' + '),
      };
    }

    const base = CUSTOM_FRAME_SIZES[singleSize].basePrice;
    const designFee =
      studioMode === 'collage'
        ? COLLAGE_DESIGN_EXTRA
        : studioMode === 'template'
        ? TEMPLATE_DESIGN_EXTRA
        : 0;
    const total = base + designFee;

    const badge =
      studioMode === 'single'
        ? `Single • ${singleSize}`
        : studioMode === 'collage'
        ? `${activeCollage.name} • ${singleSize}`
        : `${activeTemplateSpec.name} • ${singleSize}`;

    const breakdown =
      designFee > 0
        ? `${singleSize} ₹${base} + ₹${designFee} Design`
        : `${singleSize} Black Frame`;

    return {
      basePrice: base,
      designFee,
      totalPrice: total,
      badge,
      breakdown,
    };
  }, [studioMode, wallSlots, activeGalleryTpl, singleSize, activeCollage, activeTemplateSpec]);

  const galleryLayout = useMemo(
    () => computeGalleryLayout(activeGalleryTpl, wallSlots, wallGapCm),
    [activeGalleryTpl, wallSlots, wallGapCm]
  );

  const effectiveSingleOrientation: Orientation =
    studioMode === 'template' ? 'portrait' : singleOrientation;
  const singleDimsCm = getSlotDimensionsCm(singleSize, effectiveSingleOrientation);

  // Mobile-first compact stage dimensions (fits cleanly in a 460px mobile app shell)
  const stageMetrics = useMemo(() => {
    const totalW = studioMode === 'gallery' ? galleryLayout.totalW : singleDimsCm.w;
    const totalH = studioMode === 'gallery' ? galleryLayout.totalH : singleDimsCm.h;
    const maxStageW = 280;
    const maxStageH = 240;
    const fitScale = Math.min(maxStageW / totalW, maxStageH / totalH);
    const clampedBase = Math.min(studioMode === 'gallery' ? 7.2 : 7.8, fitScale);
    const pxPerCm = clampedBase * (wallScale / 100);
    return {
      totalW,
      totalH,
      pxPerCm,
      widthPx: Math.round(totalW * pxPerCm),
      heightPx: Math.round(totalH * pxPerCm),
    };
  }, [studioMode, galleryLayout.totalW, galleryLayout.totalH, singleDimsCm.w, singleDimsCm.h, wallScale]);

  const filteredCatalog = useMemo(() => {
    return rawPosters.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const q = catalogSearch.trim().toLowerCase();
      const searchMatch =
        !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [rawPosters, selectedCategory, catalogSearch]);

  const scrollToStage = () => {
    stageSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleModeSwitch = (mode: StudioMode) => {
    setStudioMode(mode);
    setActivePhotoIdx(0);
    setActiveWallSlotIdx(0);
    setStagePos({ x: 50, y: 45 });
    setRotation(0);
    setActiveTab(mode === 'single' ? 'photo' : 'design');
  };

  const handleSelectCollageLayout = (layout: SingleCollageLayout) => {
    setActiveCollage(layout);
    setCollageCaption(layout.defaultCaption);
    setActivePhotoIdx(0);
  };

  const handleSelectOccasionCategory = (cat: OccasionCategory) => {
    setOccasionCat(cat);
    const first = OCCASION_TEMPLATES.find((t) => t.category === cat) || OCCASION_TEMPLATES[0];
    handleSelectOccasionTemplate(first);
  };

  const handleSelectOccasionTemplate = (tpl: OccasionTemplateSpec) => {
    setActiveTemplateSpec(tpl);
    setTplTitle(tpl.defaultTitle);
    setTplSubtitle(tpl.defaultSubtitle);
    setTplDate(tpl.defaultDate);
    setTplHighlightDay(tpl.defaultHighlightDay);
    setTplWish(tpl.defaultWish);
    const palette =
      OCCASION_PALETTES.find((p) => p.id === tpl.defaultPaletteId) || OCCASION_PALETTES[0];
    setTplPalette(palette);
    setActivePhotoIdx(0);
  };

  const handleSelectGalleryTpl = (tpl: GalleryTemplate) => {
    setActiveGalleryTpl(tpl);
    setWallSlots((prev) => buildWallSlots(tpl, prev));
    setActiveWallSlotIdx(0);
    if (tpl.count >= 6 && wallGapCm > 4) setWallGapCm(2.5);
  };

  const updateCurrentSlotPhoto = (patch: Partial<PhotoSlotItem>) => {
    if (studioMode === 'gallery') {
      setWallSlots((prev) =>
        prev.map((s, idx) => (idx === currentSlotIdx ? { ...s, ...patch } : s))
      );
    } else {
      setPhotoPool((prev) =>
        prev.map((item, idx) => (idx === currentSlotIdx ? { ...item, ...patch } : item))
      );
    }
  };

  // Mobile-safe Photo Upload Handler
  const handlePhotoFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setPhotoError('');
    setStageError('');
    setIsProcessingUpload(true);

    try {
      const processed = await Promise.all(
        files.slice(0, maxPoolSlots).map(async (file) => {
          const result = await processMobileImageFile(file, 1400);
          return {
            src: result.dataUrl,
            orient: result.orientation,
            title: file.name ? file.name.replace(/\.[^.]+$/, '') : 'My Photo',
          };
        })
      );

      if (studioMode === 'single') {
        setSingleOrientation(processed[0].orient);
        setPhotoPool((prev) => {
          const next = [...prev];
          next[0] = {
            imageSrc: processed[0].src,
            title: processed[0].title,
            source: 'upload',
            fitMode: next[0]?.fitMode || 'cover',
          };
          return next;
        });
      } else if (studioMode === 'gallery') {
        setWallSlots((prev) => {
          const next = [...prev];
          processed.forEach((item, offset) => {
            const targetIdx = (currentSlotIdx + offset) % next.length;
            next[targetIdx] = {
              ...next[targetIdx],
              imageSrc: item.src,
              title: item.title,
              source: 'upload',
              orientation:
                activeGalleryTpl.kind === 'asymmetric'
                  ? next[targetIdx].orientation
                  : item.orient,
            };
          });
          return next;
        });
      } else {
        setPhotoPool((prev) => {
          const next = [...prev];
          processed.forEach((item, offset) => {
            const targetIdx = (currentSlotIdx + offset) % maxPoolSlots;
            next[targetIdx] = {
              ...next[targetIdx],
              imageSrc: item.src,
              title: item.title,
              source: 'upload',
            };
          });
          return next;
        });
      }

      setStageNotice(`${processed.length} photo added!`);
      setTimeout(() => setStageNotice(''), 2500);
      scrollToStage();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not load uploaded photo.';
      setPhotoError(msg);
      setStageError(msg);
    } finally {
      setIsProcessingUpload(false);
    }
  };

  const handlePhotoInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      await handlePhotoFiles(files);
    }
    e.target.value = '';
  };

  const handlePhotoDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void handlePhotoFiles(e.dataTransfer.files);
    }
  };

  const handleApplyUrl = () => {
    const url = customImageUrl.trim();
    if (!url) {
      setPhotoError('Please enter an image URL.');
      return;
    }
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Invalid protocol');
      }
      updateCurrentSlotPhoto({
        imageSrc: url,
        title: 'Custom Web Image',
        source: 'url',
      });
      setPhotoError('');
      scrollToStage();
    } catch {
      setPhotoError('Enter a valid http:// or https:// image URL.');
    }
  };

  // Mobile-safe Room / Home Wall Upload Handler
  const handleRoomFile = async (file: File) => {
    setStageError('');
    setIsProcessingUpload(true);
    try {
      const result = await processMobileImageFile(file, 1600);
      setCustomRoomBg(result.dataUrl);
      setRoomBgName(file.name ? file.name.replace(/\.[^.]+$/, '') : 'My Room Wall');
      setBgMode('custom-room');
      setWallScale(82);
      setStagePos({ x: 50, y: 44 });
      setStageNotice('Room wall updated! Drag frame to place.');
      setTimeout(() => setStageNotice(''), 3000);
      scrollToStage();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not open your room wall photo.';
      setStageError(msg);
    } finally {
      setIsProcessingUpload(false);
    }
  };

  const handleRoomInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleRoomFile(file);
    }
    e.target.value = '';
  };

  const handleRoomDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingRoom(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleRoomFile(file);
  };

  // Drag frame/collage on wall stage
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsMovingStage(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: stagePos.x,
      startY: stagePos.y,
      moved: false,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMovingStage || !dragStartRef.current || !stageRef.current) return;
    const dxPx = e.clientX - dragStartRef.current.pointerX;
    const dyPx = e.clientY - dragStartRef.current.pointerY;
    if (Math.abs(dxPx) > 4 || Math.abs(dyPx) > 4) {
      dragStartRef.current.moved = true;
    }
    const rect = stageRef.current.getBoundingClientRect();
    const dxPercent = (dxPx / rect.width) * 100;
    const dyPercent = (dyPx / rect.height) * 100;
    setStagePos({
      x: Math.min(92, Math.max(8, dragStartRef.current.startX + dxPercent)),
      y: Math.min(88, Math.max(12, dragStartRef.current.startY + dyPercent)),
    });
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMovingStage) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if already released
      }
      setIsMovingStage(false);
      dragStartRef.current = null;
    }
  };

  // Canvas helper for HD Download Preview
  const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = src;
    });

  const drawImageFit = (
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    mode: FitMode
  ) => {
    const imgRatio = image.width / image.height;
    const boxRatio = w / h;
    if (mode === 'cover') {
      let dw = w;
      let dh = h;
      let dx = x;
      let dy = y;
      if (imgRatio > boxRatio) {
        dh = h;
        dw = h * imgRatio;
        dx = x - (dw - w) / 2;
      } else {
        dw = w;
        dh = w / imgRatio;
        dy = y - (dh - h) / 2;
      }
      ctx.drawImage(image, dx, dy, dw, dh);
    } else {
      const ratio = Math.min(w / image.width, h / image.height);
      const cw = image.width * ratio;
      const ch = image.height * ratio;
      ctx.drawImage(image, x + (w - cw) / 2, y + (h - ch) / 2, cw, ch);
    }
  };

  const drawRoundedRectPath = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  const drawHeartPath = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h * 0.92);
    ctx.bezierCurveTo(x + w * 0.15, y + h * 0.72, x + w * 0.02, y + h * 0.48, x + w * 0.02, y + h * 0.3);
    ctx.bezierCurveTo(x + w * 0.02, y + h * 0.14, x + w * 0.14, y + h * 0.04, x + w * 0.28, y + h * 0.04);
    ctx.bezierCurveTo(x + w * 0.38, y + h * 0.04, x + w * 0.46, y + h * 0.1, x + w * 0.5, y + h * 0.18);
    ctx.bezierCurveTo(x + w * 0.54, y + h * 0.1, x + w * 0.62, y + h * 0.04, x + w * 0.72, y + h * 0.04);
    ctx.bezierCurveTo(x + w * 0.86, y + h * 0.04, x + w * 0.98, y + h * 0.14, x + w * 0.98, y + h * 0.3);
    ctx.bezierCurveTo(x + w * 0.98, y + h * 0.48, x + w * 0.85, y + h * 0.72, x + w * 0.5, y + h * 0.92);
    ctx.closePath();
  };

  const drawWrappedText = (
    ctx: CanvasRenderingContext2D,
    text: string,
    cx: number,
    startY: number,
    maxWidth: number,
    lineHeight: number
  ) => {
    const words = text.split(' ');
    let line = '';
    let y = startY;
    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, cx, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) ctx.fillText(line, cx, y);
  };

  const handleDownloadPreview = async (includeWall: boolean) => {
    setStageError('');
    setIsExporting(true);
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const W = 1400;
      const H = 1050;
      canvas.width = W;
      canvas.height = H;

      if (includeWall) {
        if (bgMode === 'custom-room' && customRoomBg) {
          const roomImg = await loadImage(customRoomBg);
          ctx.save();
          ctx.filter = `brightness(${roomBrightness}%)`;
          if (roomBgFit === 'contain') {
            ctx.fillStyle = '#171717';
            ctx.fillRect(0, 0, W, H);
          }
          drawImageFit(ctx, roomImg, 0, 0, W, H, roomBgFit);
          ctx.restore();
        } else if (bgMode === 'solid-color') {
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, W, H);
        } else {
          ctx.fillStyle = selectedRoomPreset.id === 'dark-gallery' ? '#1b1d22' : '#EFE8DC';
          ctx.fillRect(0, 0, W, H);
        }
      } else {
        ctx.fillStyle = '#FAF8F5';
        ctx.fillRect(0, 0, W, H);
      }

      const exportPxPerCm = includeWall
        ? Math.min(860 / stageMetrics.totalW, 680 / stageMetrics.totalH) * (wallScale / 100)
        : Math.min(1180 / stageMetrics.totalW, 860 / stageMetrics.totalH);

      const groupW = stageMetrics.totalW * exportPxPerCm;
      const groupH = stageMetrics.totalH * exportPxPerCm;
      const cx = includeWall ? (stagePos.x / 100) * W : W / 2;
      const cy = includeWall ? (stagePos.y / 100) * H : H / 2;

      if (studioMode === 'gallery') {
        const imgs = await Promise.all(
          galleryLayout.positioned.map((p) => loadImage(p.slot.imageSrc))
        );
        ctx.save();
        ctx.translate(cx, cy);
        if (includeWall) ctx.rotate((rotation * Math.PI) / 180);
        ctx.translate(-groupW / 2, -groupH / 2);

        galleryLayout.positioned.forEach((item, idx) => {
          const fx = item.x * exportPxPerCm;
          const fy = item.y * exportPxPerCm;
          const fw = item.w * exportPxPerCm;
          const fh = item.h * exportPxPerCm;
          const border = Math.max(4, Math.round(1.6 * exportPxPerCm));
          const matPad = withMat ? Math.max(4, Math.round(1.8 * exportPxPerCm)) : 0;

          ctx.save();
          ctx.shadowColor = `rgba(0, 0, 0, ${0.15 + (shadowStrength / 100) * 0.4})`;
          ctx.shadowBlur = Math.max(8, 22 * (shadowStrength / 100 + 0.2));
          ctx.shadowOffsetX = 6;
          ctx.shadowOffsetY = 12;

          ctx.fillStyle = BLACK_FRAME_STYLE.swatch;
          ctx.fillRect(fx, fy, fw, fh);
          ctx.shadowColor = 'transparent';

          if (withMat) {
            ctx.fillStyle = '#FAF7F2';
            ctx.fillRect(fx + border, fy + border, fw - border * 2, fh - border * 2);
          }

          const ix = fx + border + matPad;
          const iy = fy + border + matPad;
          const iw = Math.max(4, fw - (border + matPad) * 2);
          const ih = Math.max(4, fh - (border + matPad) * 2);

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ix, iy, iw, ih);

          ctx.save();
          ctx.beginPath();
          ctx.rect(ix, iy, iw, ih);
          ctx.clip();
          drawImageFit(ctx, imgs[idx], ix, iy, iw, ih, item.slot.fitMode);
          ctx.restore();
          ctx.restore();
        });
        ctx.restore();
      } else {
        const neededCount =
          studioMode === 'single'
            ? 1
            : studioMode === 'collage'
            ? activeCollage.photoCount
            : activeTemplateSpec.photoCount;
        const imgs = await Promise.all(
          photoPool.slice(0, neededCount).map((item) => loadImage(item.imageSrc))
        );

        const border = Math.max(8, Math.round(1.6 * exportPxPerCm));
        const matPad = withMat ? Math.max(6, Math.round(1.6 * exportPxPerCm)) : 0;

        ctx.save();
        ctx.translate(cx, cy);
        if (includeWall) ctx.rotate((rotation * Math.PI) / 180);

        ctx.shadowColor = `rgba(0, 0, 0, ${0.15 + (shadowStrength / 100) * 0.42})`;
        ctx.shadowBlur = Math.max(10, 28 * (shadowStrength / 100 + 0.2));
        ctx.shadowOffsetX = 8;
        ctx.shadowOffsetY = 16;

        ctx.fillStyle = BLACK_FRAME_STYLE.swatch;
        ctx.fillRect(-groupW / 2, -groupH / 2, groupW, groupH);
        ctx.shadowColor = 'transparent';

        if (withMat) {
          ctx.fillStyle = '#FAF7F2';
          ctx.fillRect(
            -groupW / 2 + border,
            -groupH / 2 + border,
            groupW - border * 2,
            groupH - border * 2
          );
        }

        const ix = -groupW / 2 + border + matPad;
        const iy = -groupH / 2 + border + matPad;
        const iw = groupW - (border + matPad) * 2;
        const ih = groupH - (border + matPad) * 2;

        if (studioMode === 'single') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ix, iy, iw, ih);
          ctx.save();
          ctx.beginPath();
          ctx.rect(ix, iy, iw, ih);
          ctx.clip();
          drawImageFit(ctx, imgs[0], ix, iy, iw, ih, photoPool[0].fitMode);
          ctx.restore();
        } else if (studioMode === 'collage') {
          ctx.fillStyle = collageInnerBg.color;
          ctx.fillRect(ix, iy, iw, ih);

          const hasCaption = showCollageCaption && collageCaption.trim().length > 0;
          const gridH = hasCaption ? ih * 0.91 : ih;
          const pad = Math.max(4, collageGapPx * (exportPxPerCm / 5));

          activeCollage.boxes.forEach((box, idx) => {
            const bx = ix + (box.x / 100) * iw + pad;
            const by = iy + (box.y / 100) * gridH + pad;
            const bw = Math.max(6, (box.w / 100) * iw - pad * 2);
            const bh = Math.max(6, (box.h / 100) * gridH - pad * 2);

            ctx.save();
            drawRoundedRectPath(ctx, bx, by, bw, bh, collageRounded ? 8 : 0);
            ctx.clip();
            drawImageFit(ctx, imgs[idx], bx, by, bw, bh, photoPool[idx]?.fitMode || 'cover');
            ctx.restore();
          });

          if (hasCaption) {
            ctx.fillStyle = collageInnerBg.text;
            ctx.font = `italic bold ${Math.round(ih * 0.036)}px Georgia, serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(collageCaption, ix + iw / 2, iy + ih * 0.955, iw * 0.9);
          }
        } else {
          ctx.fillStyle = tplPalette.bg;
          ctx.fillRect(ix, iy, iw, ih);

          const pad = Math.max(3, Math.round(iw * 0.01));
          activeTemplateSpec.boxes.forEach((box, idx) => {
            const bx = ix + (box.x / 100) * iw + pad;
            const by = iy + (box.y / 100) * ih + pad;
            const bw = Math.max(6, (box.w / 100) * iw - pad * 2);
            const bh = Math.max(6, (box.h / 100) * ih - pad * 2);

            ctx.save();
            if (box.isHeart) {
              drawHeartPath(ctx, bx, by, bw, bh);
            } else {
              drawRoundedRectPath(ctx, bx, by, bw, bh, 6);
            }
            ctx.clip();
            drawImageFit(ctx, imgs[idx], bx, by, bw, bh, photoPool[idx]?.fitMode || 'cover');
            ctx.restore();
          });

          ctx.textAlign = 'center';
          if (activeTemplateSpec.styleVariant === 'calendar-heart') {
            ctx.fillStyle = tplPalette.accent;
            ctx.font = `italic bold ${Math.round(iw * 0.055)}px Georgia, serif`;
            ctx.fillText(tplSubtitle, ix + iw * 0.28, iy + ih * 0.07, iw * 0.5);

            ctx.fillStyle = tplPalette.text;
            ctx.font = `italic ${Math.round(iw * 0.025)}px Georgia, serif`;
            drawWrappedText(
              ctx,
              `"${tplWish}"`,
              ix + iw * 0.79,
              iy + ih * 0.36,
              iw * 0.34,
              iw * 0.035
            );

            ctx.fillStyle = tplPalette.accent;
            ctx.font = `bold ${Math.round(iw * 0.028)}px sans-serif`;
            ctx.fillText(tplDate.toUpperCase(), ix + iw * 0.79, iy + ih * 0.65);

            const calStartX = ix + iw * 0.63;
            const calStartY = iy + ih * 0.69;
            const cellW = (iw * 0.32) / 7;
            const cellH = (ih * 0.16) / 5;
            for (let d = 1; d <= 31; d++) {
              const col = (d - 1) % 7;
              const row = Math.floor((d - 1) / 7);
              const dx = calStartX + col * cellW + cellW / 2;
              const dy = calStartY + row * cellH + cellH / 2;
              if (d === tplHighlightDay) {
                ctx.fillStyle = tplPalette.accent;
                ctx.beginPath();
                ctx.arc(dx, dy, Math.min(cellW, cellH) * 0.45, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
              } else {
                ctx.fillStyle = tplPalette.text;
              }
              ctx.font = `bold ${Math.round(iw * 0.02)}px sans-serif`;
              ctx.textBaseline = 'middle';
              ctx.fillText(String(d), dx, dy);
            }

            ctx.fillStyle = tplPalette.text;
            ctx.font = `bold ${Math.round(iw * 0.065)}px Georgia, serif`;
            ctx.fillText(`♥ ${tplTitle} ♥`, ix + iw / 2, iy + ih * 0.945, iw * 0.9);
          } else if (activeTemplateSpec.styleVariant === 'center-wish') {
            ctx.fillStyle = tplPalette.accent;
            ctx.font = `italic bold ${Math.round(iw * 0.075)}px Georgia, serif`;
            ctx.fillText(tplTitle, ix + iw / 2, iy + ih * 0.065, iw * 0.9);

            const cxCard = ix + iw * 0.265;
            const cyCard = iy + ih * 0.325;
            const cwCard = iw * 0.47;
            const chCard = ih * 0.4;
            ctx.fillStyle = tplPalette.cardBg;
            ctx.fillRect(cxCard, cyCard, cwCard, chCard);
            ctx.strokeStyle = tplPalette.accent;
            ctx.lineWidth = 2;
            ctx.strokeRect(cxCard, cyCard, cwCard, chCard);

            ctx.fillStyle = tplPalette.accent;
            ctx.font = `bold ${Math.round(iw * 0.032)}px Georgia, serif`;
            ctx.fillText(tplSubtitle, ix + iw / 2, cyCard + chCard * 0.18, cwCard * 0.88);

            ctx.fillStyle = tplPalette.text;
            ctx.font = `${Math.round(iw * 0.025)}px Georgia, serif`;
            drawWrappedText(
              ctx,
              tplWish,
              ix + iw / 2,
              cyCard + chCard * 0.34,
              cwCard * 0.86,
              iw * 0.036
            );

            ctx.fillStyle = tplPalette.accent;
            ctx.font = `bold ${Math.round(iw * 0.022)}px sans-serif`;
            ctx.fillText(tplDate, ix + iw / 2, cyCard + chCard * 0.88);
          } else if (activeTemplateSpec.styleVariant === 'banner-grid') {
            ctx.fillStyle = tplPalette.text;
            ctx.font = `bold ${Math.round(iw * 0.062)}px Georgia, serif`;
            ctx.fillText(tplTitle, ix + iw / 2, iy + ih * 0.055, iw * 0.9);

            ctx.fillStyle = tplPalette.accent;
            ctx.font = `bold ${Math.round(iw * 0.026)}px sans-serif`;
            ctx.fillText(`${tplSubtitle} • ${tplDate}`, ix + iw / 2, iy + ih * 0.105, iw * 0.9);

            ctx.fillStyle = tplPalette.text;
            ctx.font = `italic ${Math.round(iw * 0.026)}px Georgia, serif`;
            drawWrappedText(ctx, tplWish, ix + iw / 2, iy + ih * 0.91, iw * 0.88, iw * 0.036);
          } else {
            ctx.fillStyle = tplPalette.accent;
            ctx.font = `italic bold ${Math.round(iw * 0.044)}px Georgia, serif`;
            ctx.fillText(tplSubtitle, ix + iw / 2, iy + ih * 0.88, iw * 0.9);

            ctx.fillStyle = tplPalette.text;
            ctx.font = `bold ${Math.round(iw * 0.048)}px Georgia, serif`;
            ctx.fillText(tplTitle, ix + iw / 2, iy + ih * 0.935, iw * 0.9);

            ctx.fillStyle = tplPalette.accent;
            ctx.font = `bold ${Math.round(iw * 0.024)}px sans-serif`;
            ctx.fillText(tplDate, ix + iw / 2, iy + ih * 0.975, iw * 0.9);
          }
        }

        ctx.restore();
      }

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/jpeg', 0.92);
      link.download = includeWall ? `wall-preview-${studioMode}.jpg` : `black-frame-${studioMode}.jpg`;
      link.click();
      setShowSaveSheet(false);
    } catch {
      setStageError(
        'Save blocked by external image CORS. Upload photos from your phone/device to save HD.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleWhatsAppOrder = () => {
    const customUploadsCount =
      studioMode === 'gallery'
        ? wallSlots.filter((s) => s.source === 'upload').length
        : photoPool.slice(0, maxPoolSlots).filter((p) => p.source === 'upload').length;

    const lines = [
      `Hi! I want to order a Custom Black Frame:`,
      ``,
      `• *Mode*: ${pricingSummary.badge}`,
      `• *Details*: ${pricingSummary.breakdown}`,
      `• *Frame Color*: ${BLACK_FRAME_STYLE.name}`,
      `• *White Mat Border*: ${withMat ? 'Yes (Passe-Partout)' : 'No'}`,
    ];

    if (studioMode === 'collage' && showCollageCaption && collageCaption.trim()) {
      lines.push(`• *Collage Caption*: "${collageCaption.trim()}"`);
    }
    if (studioMode === 'template') {
      lines.push(`• *Template Text*: ${tplTitle} | ${tplSubtitle} (${tplDate})`);
      lines.push(`• *Wish*: "${tplWish}"`);
    }
    lines.push(
      `• *Photos*: ${
        customUploadsCount > 0
          ? `${customUploadsCount} uploaded photo(s) (will share in chat)`
          : 'Selected from sample prints'
      }`
    );
    lines.push(`• *Total Price*: ₹${pricingSummary.totalPrice} (+ Shipping Extra)`);
    lines.push(``, `Please share shipping charges & confirm my order!`);

    window.open(
      `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const frameBorderPx = Math.max(4, Math.round(1.35 * stageMetrics.pxPerCm));
  const matBorderPx = withMat ? Math.max(3, Math.round(1.4 * stageMetrics.pxPerCm)) : 0;
  const innerWidthPx = Math.max(40, stageMetrics.widthPx - (frameBorderPx + matBorderPx) * 2);
  const innerHeightPx = Math.max(40, stageMetrics.heightPx - (frameBorderPx + matBorderPx) * 2);

  const renderInteractiveBox = (box: CollageBox, idx: number, containerW: number, containerH: number) => {
    const item = photoPool[idx] || photoPool[0];
    const isSelected = idx === currentSlotIdx;
    const bx = (box.x / 100) * containerW;
    const by = (box.y / 100) * containerH;
    const bw = (box.w / 100) * containerW;
    const bh = (box.h / 100) * containerH;
    const pad = studioMode === 'collage' ? collageGapPx : 1.5;

    return (
      <div
        key={`box-${idx}`}
        onClick={() => {
          if (!dragStartRef.current?.moved) setActivePhotoIdx(idx);
        }}
        className="absolute cursor-pointer group"
        style={{
          left: `${bx}px`,
          top: `${by}px`,
          width: `${bw}px`,
          height: `${bh}px`,
          padding: `${pad}px`,
        }}
      >
        <div
          className={`relative w-full h-full overflow-hidden transition-all ${
            isSelected ? 'ring-2 ring-amber-500 ring-offset-1' : ''
          }`}
          style={{
            borderRadius: box.isHeart ? '0px' : studioMode === 'collage' && collageRounded ? '3px' : '1px',
            clipPath: box.isHeart ? `path('${HEART_CLIP_SVG_PATH}')` : undefined,
          }}
        >
          {box.isHeart ? (
            <svg viewBox="0 0 1 1" className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <clipPath id={`heart-clip-${idx}`} clipPathUnits="objectBoundingBox">
                  <path d={HEART_CLIP_SVG_PATH} />
                </clipPath>
              </defs>
              <image
                href={item.imageSrc}
                width="1"
                height="1"
                preserveAspectRatio={item.fitMode === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice'}
                clipPath={`url(#heart-clip-${idx})`}
              />
            </svg>
          ) : (
            <img
              src={item.imageSrc}
              alt={item.title}
              draggable={false}
              className="w-full h-full pointer-events-none select-none"
              style={{ objectFit: item.fitMode, objectPosition: 'center' }}
            />
          )}

          <span
            className={`absolute top-0.5 left-0.5 px-1 rounded text-[8px] font-bold ${
              isSelected
                ? 'bg-amber-500 text-neutral-950'
                : 'bg-neutral-900/70 text-white'
            }`}
          >
            #{idx + 1}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#E9E4DB] flex justify-center">
      {/* =====================================================================
          MOBILE-FIRST NATIVE APP SHELL (Edge-to-edge on mobile, Phone Shell on desktop)
          ===================================================================== */}
      <div className="w-full max-w-[460px] min-h-screen bg-[#FAF8F5] text-neutral-900 shadow-2xl flex flex-col relative">
        {/* -------------------------------------------------------------------
            1. COMPACT NATIVE TOP APP BAR (~54px)
            ------------------------------------------------------------------- */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8E2D8] px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#E8E2D8] bg-white shrink-0">
                <img
                  src="/wallora-emblem.png"
                  alt="Frame Studio"
                  className="w-full h-full object-contain p-0.5"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/wallora-logo.jpg';
                  }}
                />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-sm font-bold text-neutral-950 truncate leading-tight">
                  Frame Studio
                </h1>
                <p className="text-[10px] font-semibold text-neutral-500 truncate">
                  Black Frame • A4 ₹150 / A3 ₹350
                </p>
              </div>
            </div>

            {/* Direct Camera / Upload Quick Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <label
                htmlFor="quick-photo-upload"
                className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-neutral-900 active:scale-95 text-white text-[11px] font-bold shadow-xs transition-transform"
              >
                <Camera size={12} className="text-amber-300" />
                <span>+ Photo</span>
              </label>
              <input
                id="quick-photo-upload"
                type="file"
                accept="image/*"
                multiple={maxPoolSlots > 1}
                onChange={handlePhotoInputChange}
                className="hidden"
              />

              <label
                htmlFor="quick-room-upload"
                className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-amber-600 active:scale-95 text-white text-[11px] font-bold shadow-xs transition-transform"
              >
                <Home size={12} className="text-amber-100" />
                <span>+ Wall</span>
              </label>
              <input
                id="quick-room-upload"
                type="file"
                accept="image/*"
                onChange={handleRoomInputChange}
                className="hidden"
              />
            </div>
          </div>

          {/* 4-Mode App Pill Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 pb-0.5">
            {(
              [
                { id: 'single', icon: ImageIcon, label: 'Single Photo' },
                { id: 'collage', icon: Images, label: 'Collage (+₹50)' },
                { id: 'template', icon: Gift, label: 'Birthday / Wish' },
                { id: 'gallery', icon: LayoutGrid, label: '4×4 Wall' },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = studioMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeSwitch(m.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'bg-[#FAF8F5] text-neutral-700 border border-[#E5DDD1]'
                  }`}
                >
                  <Icon size={12} className={active ? 'text-amber-300' : 'text-neutral-500'} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* -------------------------------------------------------------------
            2. LIVE INTERACTIVE WALL PREVIEW STAGE
            ------------------------------------------------------------------- */}
        <div ref={stageSectionRef} className="px-3 pt-3 space-y-2">
          {/* Visible Error / Notice Alerts right above Stage */}
          {stageError && (
            <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-2">
              <span>{stageError}</span>
              <button type="button" onClick={() => setStageError('')}>
                <X size={14} />
              </button>
            </div>
          )}

          {stageNotice && (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
              <Check size={14} />
              <span>{stageNotice}</span>
            </div>
          )}

          {/* Stage Canvas */}
          <div
            ref={stageRef}
            className="relative w-full h-[335px] rounded-2xl overflow-hidden border border-[#DCD3C4] shadow-lg select-none"
            style={{
              background:
                bgMode === 'solid-color'
                  ? bgColor
                  : bgMode === 'room-preset'
                  ? selectedRoomPreset.wallGradient
                  : '#171717',
            }}
          >
            {/* Custom Room Wall Image */}
            {bgMode === 'custom-room' && customRoomBg && (
              <img
                src={customRoomBg}
                alt="Your Room Wall"
                onError={() => setStageError('Could not render this room image.')}
                className={`absolute inset-0 w-full h-full pointer-events-none ${
                  roomBgFit === 'cover' ? 'object-cover' : 'object-contain'
                }`}
                style={{ filter: `brightness(${roomBrightness}%)` }}
              />
            )}

            {/* Preset Room Architecture */}
            {bgMode === 'room-preset' && (
              <>
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: selectedRoomPreset.spotlight }}
                />
                <div
                  className="absolute bottom-0 inset-x-0 h-10 pointer-events-none border-t border-black/10"
                  style={{ backgroundColor: selectedRoomPreset.baseboardColor }}
                />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[72%] pointer-events-none">
                  <div className="flex justify-center gap-1 px-4">
                    <div
                      className="h-9 flex-1 rounded-t-xl shadow-inner border-t border-white/15"
                      style={{ backgroundColor: selectedRoomPreset.cushionColor }}
                    />
                    <div
                      className="h-9 flex-1 rounded-t-xl shadow-inner border-t border-white/15"
                      style={{ backgroundColor: selectedRoomPreset.cushionColor }}
                    />
                  </div>
                  <div
                    className="h-6 w-full rounded-t-lg shadow-xl border-t border-white/10"
                    style={{ backgroundColor: selectedRoomPreset.sofaColor }}
                  />
                </div>
              </>
            )}

            {/* Solid Paint Lighting */}
            {bgMode === 'solid-color' && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 30%, rgba(255,255,255,0.28) 0%, rgba(0,0,0,0.08) 100%)',
                }}
              />
            )}

            {/* Processing Overlay */}
            {isProcessingUpload && (
              <div className="absolute inset-0 z-30 bg-black/55 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-2">
                <Loader2 size={26} className="animate-spin text-amber-300" />
                <span className="text-xs font-bold">Loading photo...</span>
              </div>
            )}

            {/* Top Stage Hints & Quick Center Button */}
            <div className="absolute top-2.5 inset-x-2.5 z-20 flex items-center justify-between pointer-events-none">
              <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm text-white text-[10px] font-semibold inline-flex items-center gap-1">
                <Move size={10} className="text-amber-300" />
                <span>Drag on wall</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  setStagePos({ x: 50, y: 45 });
                  setRotation(0);
                }}
                className="pointer-events-auto px-2 py-0.5 rounded-full bg-white/85 backdrop-blur-sm text-neutral-900 text-[10px] font-bold inline-flex items-center gap-1 shadow-xs"
              >
                <RotateCcw size={10} />
                <span>Center</span>
              </button>
            </div>

            {/* Draggable Frame / Gallery Group */}
            <div
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              className={`absolute touch-none ${
                isMovingStage ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              style={{
                left: `${stagePos.x}%`,
                top: `${stagePos.y}%`,
                width: `${stageMetrics.widthPx}px`,
                height: `${stageMetrics.heightPx}px`,
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                zIndex: 10,
              }}
            >
              {studioMode === 'gallery' ? (
                galleryLayout.positioned.map((item) => {
                  const isSelected = item.index === currentSlotIdx;
                  const fx = Math.round(item.x * stageMetrics.pxPerCm);
                  const fy = Math.round(item.y * stageMetrics.pxPerCm);
                  const fw = Math.max(20, Math.round(item.w * stageMetrics.pxPerCm));
                  const fh = Math.max(20, Math.round(item.h * stageMetrics.pxPerCm));

                  return (
                    <div
                      key={item.slot.id}
                      onClick={() => {
                        if (!dragStartRef.current?.moved) setActiveWallSlotIdx(item.index);
                      }}
                      className={`absolute rounded-[2px] ${
                        isSelected ? 'ring-2 ring-amber-400 ring-offset-1 z-20' : ''
                      }`}
                      style={{
                        left: `${fx}px`,
                        top: `${fy}px`,
                        width: `${fw}px`,
                        height: `${fh}px`,
                        padding: `${frameBorderPx}px`,
                        background: BLACK_FRAME_STYLE.outerBg,
                        border: `1px solid ${BLACK_FRAME_STYLE.outerBorder}`,
                        boxShadow: `${BLACK_FRAME_STYLE.innerBevel}, 0px ${Math.round(
                          12 * (shadowStrength / 100 + 0.15)
                        )}px ${Math.round(24 * (shadowStrength / 100 + 0.2))}px -4px rgba(0,0,0,${
                          0.16 + (shadowStrength / 100) * 0.42
                        })`,
                      }}
                    >
                      <div
                        className="relative w-full h-full overflow-hidden"
                        style={{
                          backgroundColor: withMat ? '#FAF7F2' : '#111111',
                          padding: `${matBorderPx}px`,
                        }}
                      >
                        <div className="relative w-full h-full overflow-hidden bg-neutral-100">
                          <img
                            src={item.slot.imageSrc}
                            alt={item.slot.title}
                            draggable={false}
                            className="w-full h-full pointer-events-none select-none"
                            style={{ objectFit: item.slot.fitMode, objectPosition: 'center' }}
                          />
                        </div>
                      </div>
                      <span
                        className={`absolute -top-1.5 -left-1.5 px-1 rounded-full text-[8px] font-bold shadow pointer-events-none ${
                          isSelected ? 'bg-amber-500 text-neutral-950' : 'bg-neutral-900 text-white'
                        }`}
                      >
                        #{item.index + 1}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div
                  className="relative w-full h-full rounded-[2px] transition-all duration-150"
                  style={{
                    padding: `${frameBorderPx}px`,
                    background: BLACK_FRAME_STYLE.outerBg,
                    border: `1px solid ${BLACK_FRAME_STYLE.outerBorder}`,
                    boxShadow: `${BLACK_FRAME_STYLE.innerBevel}, 0px ${Math.round(
                      16 * (shadowStrength / 100 + 0.15)
                    )}px ${Math.round(32 * (shadowStrength / 100 + 0.2))}px -5px rgba(0,0,0,${
                      0.18 + (shadowStrength / 100) * 0.42
                    })`,
                  }}
                >
                  <div
                    className="relative w-full h-full overflow-hidden"
                    style={{
                      backgroundColor: withMat ? '#FAF7F2' : '#111111',
                      padding: `${matBorderPx}px`,
                      boxShadow: 'inset 1px 1px 4px rgba(0,0,0,0.45)',
                    }}
                  >
                    <div
                      className="relative w-full h-full overflow-hidden"
                      style={{
                        backgroundColor:
                          studioMode === 'collage'
                            ? collageInnerBg.color
                            : studioMode === 'template'
                            ? tplPalette.bg
                            : '#FFFFFF',
                      }}
                    >
                      {studioMode === 'single' && (
                        <img
                          src={photoPool[0].imageSrc}
                          alt={photoPool[0].title}
                          draggable={false}
                          className="w-full h-full pointer-events-none select-none"
                          style={{ objectFit: photoPool[0].fitMode, objectPosition: 'center' }}
                        />
                      )}

                      {studioMode === 'collage' && (
                        <div className="relative w-full h-full">
                          {activeCollage.boxes.map((box, idx) =>
                            renderInteractiveBox(
                              box,
                              idx,
                              innerWidthPx,
                              showCollageCaption && collageCaption.trim()
                                ? innerHeightPx * 0.91
                                : innerHeightPx
                            )
                          )}
                          {showCollageCaption && collageCaption.trim() && (
                            <div
                              className="absolute bottom-0 inset-x-0 flex items-center justify-center px-1.5 text-center pointer-events-none"
                              style={{
                                height: `${Math.round(innerHeightPx * 0.09)}px`,
                                color: collageInnerBg.text,
                              }}
                            >
                              <p
                                className="font-serif italic font-semibold truncate"
                                style={{
                                  fontSize: `${Math.max(7, Math.round(innerHeightPx * 0.036))}px`,
                                }}
                              >
                                {collageCaption}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {studioMode === 'template' && (
                        <div className="relative w-full h-full overflow-hidden">
                          {activeTemplateSpec.boxes.map((box, idx) =>
                            renderInteractiveBox(box, idx, innerWidthPx, innerHeightPx)
                          )}

                          {activeTemplateSpec.styleVariant === 'calendar-heart' && (
                            <>
                              <div
                                className="absolute top-0 left-0 flex items-center justify-center px-1 pointer-events-none"
                                style={{
                                  width: `${innerWidthPx * 0.56}px`,
                                  height: `${innerHeightPx * 0.12}px`,
                                }}
                              >
                                <span
                                  className="font-serif italic font-bold truncate max-w-full"
                                  style={{
                                    color: tplPalette.accent,
                                    fontSize: `${Math.max(7, Math.round(innerWidthPx * 0.052))}px`,
                                  }}
                                >
                                  ✿ {tplSubtitle} ✿
                                </span>
                              </div>

                              <div
                                className="absolute flex items-center justify-center text-center px-1 pointer-events-none"
                                style={{
                                  left: `${innerWidthPx * 0.58}px`,
                                  top: `${innerHeightPx * 0.31}px`,
                                  width: `${innerWidthPx * 0.4}px`,
                                  height: `${innerHeightPx * 0.29}px`,
                                }}
                              >
                                <p
                                  className="font-serif italic leading-tight line-clamp-5"
                                  style={{
                                    color: tplPalette.text,
                                    fontSize: `${Math.max(5, Math.round(innerWidthPx * 0.025))}px`,
                                  }}
                                >
                                  &ldquo;{tplWish}&rdquo;
                                </p>
                              </div>

                              <div
                                className="absolute flex flex-col items-center justify-center px-1 pointer-events-none"
                                style={{
                                  left: `${innerWidthPx * 0.58}px`,
                                  top: `${innerHeightPx * 0.61}px`,
                                  width: `${innerWidthPx * 0.4}px`,
                                  height: `${innerHeightPx * 0.26}px`,
                                }}
                              >
                                <span
                                  className="font-bold uppercase tracking-wider mb-0.5"
                                  style={{
                                    color: tplPalette.accent,
                                    fontSize: `${Math.max(5, Math.round(innerWidthPx * 0.026))}px`,
                                  }}
                                >
                                  {tplDate}
                                </span>
                                <div className="grid grid-cols-7 gap-0 w-full text-center">
                                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                                    const isMarked = day === tplHighlightDay;
                                    return (
                                      <span
                                        key={day}
                                        className="flex items-center justify-center rounded-full font-bold leading-none"
                                        style={{
                                          fontSize: `${Math.max(4, Math.round(innerWidthPx * 0.018))}px`,
                                          height: `${Math.max(6, Math.round(innerWidthPx * 0.03))}px`,
                                          backgroundColor: isMarked ? tplPalette.accent : 'transparent',
                                          color: isMarked ? '#FFFFFF' : tplPalette.text,
                                        }}
                                      >
                                        {day}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>

                              <div
                                className="absolute bottom-0 inset-x-0 flex items-center justify-center pointer-events-none"
                                style={{ height: `${innerHeightPx * 0.11}px` }}
                              >
                                <span
                                  className="font-display font-bold tracking-wider truncate px-1"
                                  style={{
                                    color: tplPalette.text,
                                    fontSize: `${Math.max(7, Math.round(innerWidthPx * 0.058))}px`,
                                  }}
                                >
                                  ♥ {tplTitle} ♥
                                </span>
                              </div>
                            </>
                          )}

                          {activeTemplateSpec.styleVariant === 'center-wish' && (
                            <>
                              <div
                                className="absolute top-0 inset-x-0 flex items-center justify-center pointer-events-none"
                                style={{ height: `${innerHeightPx * 0.11}px` }}
                              >
                                <span
                                  className="font-serif italic font-bold truncate px-2"
                                  style={{
                                    color: tplPalette.accent,
                                    fontSize: `${Math.max(8, Math.round(innerWidthPx * 0.07))}px`,
                                  }}
                                >
                                  {tplTitle}
                                </span>
                              </div>

                              <div
                                className="absolute flex flex-col items-center justify-center text-center p-1 rounded border pointer-events-none"
                                style={{
                                  left: `${innerWidthPx * 0.265}px`,
                                  top: `${innerHeightPx * 0.325}px`,
                                  width: `${innerWidthPx * 0.47}px`,
                                  height: `${innerHeightPx * 0.4}px`,
                                  backgroundColor: tplPalette.cardBg,
                                  borderColor: tplPalette.accent,
                                }}
                              >
                                <p
                                  className="font-bold truncate max-w-full"
                                  style={{
                                    color: tplPalette.accent,
                                    fontSize: `${Math.max(6, Math.round(innerWidthPx * 0.03))}px`,
                                  }}
                                >
                                  {tplSubtitle}
                                </p>
                                <p
                                  className="font-serif leading-tight mt-0.5 line-clamp-4"
                                  style={{
                                    color: tplPalette.text,
                                    fontSize: `${Math.max(5, Math.round(innerWidthPx * 0.023))}px`,
                                  }}
                                >
                                  {tplWish}
                                </p>
                                <span
                                  className="font-bold uppercase tracking-wider mt-0.5"
                                  style={{
                                    color: tplPalette.accent,
                                    fontSize: `${Math.max(4, Math.round(innerWidthPx * 0.019))}px`,
                                  }}
                                >
                                  {tplDate}
                                </span>
                              </div>
                            </>
                          )}

                          {activeTemplateSpec.styleVariant === 'banner-grid' && (
                            <>
                              <div
                                className="absolute top-0 inset-x-0 flex flex-col items-center justify-center text-center px-1 pointer-events-none"
                                style={{ height: `${innerHeightPx * 0.14}px` }}
                              >
                                <span
                                  className="font-display font-black tracking-wide truncate max-w-full leading-none"
                                  style={{
                                    color: tplPalette.text,
                                    fontSize: `${Math.max(8, Math.round(innerWidthPx * 0.058))}px`,
                                  }}
                                >
                                  {tplTitle}
                                </span>
                                <span
                                  className="font-bold uppercase tracking-wider mt-0.5 truncate max-w-full"
                                  style={{
                                    color: tplPalette.accent,
                                    fontSize: `${Math.max(5, Math.round(innerWidthPx * 0.023))}px`,
                                  }}
                                >
                                  {tplSubtitle} • {tplDate}
                                </span>
                              </div>

                              <div
                                className="absolute bottom-0 inset-x-0 flex items-center justify-center text-center px-1.5 pointer-events-none"
                                style={{ height: `${innerHeightPx * 0.13}px` }}
                              >
                                <p
                                  className="font-serif italic leading-tight line-clamp-2"
                                  style={{
                                    color: tplPalette.text,
                                    fontSize: `${Math.max(5, Math.round(innerWidthPx * 0.024))}px`,
                                  }}
                                >
                                  &ldquo;{tplWish}&rdquo;
                                </p>
                              </div>
                            </>
                          )}

                          {activeTemplateSpec.styleVariant === 'editorial-couple' && (
                            <div
                              className="absolute bottom-0 inset-x-0 flex flex-col items-center justify-center text-center px-1 pointer-events-none"
                              style={{ height: `${innerHeightPx * 0.16}px` }}
                            >
                              <span
                                className="font-serif italic font-bold leading-none"
                                style={{
                                  color: tplPalette.accent,
                                  fontSize: `${Math.max(6, Math.round(innerWidthPx * 0.042))}px`,
                                }}
                              >
                                {tplSubtitle}
                              </span>
                              <span
                                className="font-display font-black tracking-widest leading-tight mt-0.5"
                                style={{
                                  color: tplPalette.text,
                                  fontSize: `${Math.max(6, Math.round(innerWidthPx * 0.044))}px`,
                                }}
                              >
                                {tplTitle}
                              </span>
                              <span
                                className="font-bold tracking-widest"
                                style={{
                                  color: tplPalette.accent,
                                  fontSize: `${Math.max(5, Math.round(innerWidthPx * 0.023))}px`,
                                }}
                              >
                                {tplDate}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {showGlassSheen && (
                        <div
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            background:
                              'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 30%, rgba(255,255,255,0) 52%, transparent 100%)',
                          }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Stage Controls Overlay (HUD + Wall Scale Slider) */}
            <div className="absolute bottom-2.5 inset-x-2.5 z-20 flex items-center justify-between gap-2">
              <span className="px-2 py-1 rounded-full bg-neutral-950/80 backdrop-blur-md text-white text-[9.5px] font-semibold truncate max-w-[52%]">
                {pricingSummary.badge}
              </span>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200 shadow-sm shrink-0">
                <Maximize2 size={11} className="text-neutral-700" />
                <input
                  type="range"
                  min={45}
                  max={140}
                  value={wallScale}
                  onChange={(e) => setWallScale(Number(e.target.value))}
                  aria-label="Frame size on wall"
                  className="w-16 accent-neutral-900 cursor-pointer"
                />
                <span className="text-[10px] font-bold text-neutral-900 w-7 text-right">
                  {wallScale}%
                </span>
              </div>
            </div>
          </div>

          {/* Quick Action Strip: Black Frame Only + A4/A3 Toggle + Mat Toggle */}
          <div className="p-2.5 rounded-2xl bg-white border border-[#E8E2D8] shadow-2xs flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-neutral-900 text-white text-[10px] font-bold">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white/40"
                  style={{ backgroundColor: BLACK_FRAME_STYLE.swatch }}
                />
                <span>Black</span>
              </span>

              <div className="inline-flex p-0.5 rounded-xl bg-[#FAF8F5] border border-neutral-200 gap-0.5">
                {SIZE_LIST.map((sz) => {
                  const spec = CUSTOM_FRAME_SIZES[sz];
                  const active =
                    studioMode === 'gallery'
                      ? wallSlots[currentSlotIdx]?.size === sz
                      : singleSize === sz;
                  const priceForSz =
                    studioMode === 'collage'
                      ? spec.basePrice + COLLAGE_DESIGN_EXTRA
                      : studioMode === 'template'
                      ? spec.basePrice + TEMPLATE_DESIGN_EXTRA
                      : spec.basePrice;

                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        if (studioMode === 'gallery') {
                          setWallSlots((prev) =>
                            prev.map((s, idx) => (idx === currentSlotIdx ? { ...s, size: sz } : s))
                          );
                        } else {
                          setSingleSize(sz);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        active ? 'bg-neutral-900 text-white shadow-2xs' : 'text-neutral-700'
                      }`}
                    >
                      {sz} ₹{priceForSz}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setWithMat(!withMat)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border ${
                withMat
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-700'
              }`}
            >
              Mat: {withMat ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* -------------------------------------------------------------------
            3. MOBILE APP CONTROL TABS & PANEL BODY
            ------------------------------------------------------------------- */}
        <div className="px-3 pt-3 pb-28 flex-1 space-y-3">
          {/* 4 Thumb Tabs */}
          <div className="p-1 rounded-2xl bg-white border border-[#E8E2D8] grid grid-cols-4 gap-1 shadow-2xs">
            {(
              [
                {
                  id: 'design',
                  icon: LayoutGrid,
                  label:
                    studioMode === 'template'
                      ? 'Templates'
                      : studioMode === 'gallery'
                      ? 'Wall Grid'
                      : 'Layout',
                },
                { id: 'photo', icon: ImageIcon, label: 'Photos' },
                { id: 'background', icon: Home, label: 'Wall BG' },
                { id: 'frame', icon: Sliders, label: 'Size/Fit' },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`py-2 px-1 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all ${
                    active ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600'
                  }`}
                >
                  <Icon size={14} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: DESIGN / TEMPLATES / LAYOUTS */}
          {activeTab === 'design' && (
            <div className="p-4 rounded-2xl bg-white border border-[#E8E2D8] space-y-4">
              {studioMode === 'single' && (
                <div className="space-y-3">
                  <h2 className="text-sm font-bold text-neutral-900">Single Photo Black Frame</h2>
                  <p className="text-xs text-neutral-600">
                    1 photo ya poster Classic Black frame mein. A4 (₹150) aur A3 (₹350) + Shipping
                    Extra.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('photo')}
                    className="w-full py-2.5 rounded-xl bg-neutral-900 text-white text-xs font-bold"
                  >
                    Upload Your Photo →
                  </button>
                </div>
              )}

              {studioMode === 'collage' && (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                      Collage Grids (1 Frame)
                    </h2>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                      +₹{COLLAGE_DESIGN_EXTRA} Design
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {SINGLE_COLLAGE_LAYOUTS.map((lay) => {
                      const active = activeCollage.id === lay.id;
                      return (
                        <button
                          key={lay.id}
                          type="button"
                          onClick={() => handleSelectCollageLayout(lay)}
                          className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                            active
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{lay.name}</p>
                            <p
                              className={`text-[10px] ${
                                active ? 'text-amber-300' : 'text-neutral-500'
                              }`}
                            >
                              {lay.photoCount} Photos
                            </p>
                          </div>
                          {active && <Check size={13} className="text-amber-300 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-neutral-100 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-neutral-700">Sheet Color:</span>
                      <div className="flex gap-1.5">
                        {COLLAGE_INNER_BGS.map((bg) => (
                          <button
                            key={bg.name}
                            type="button"
                            onClick={() => setCollageInnerBg(bg)}
                            className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 ${
                              collageInnerBg.name === bg.name
                                ? 'border-neutral-900 bg-[#FAF8F5]'
                                : 'border-neutral-200'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/20"
                              style={{ backgroundColor: bg.color }}
                            />
                            <span>{bg.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-neutral-700 flex items-center gap-1">
                          <Type size={12} /> Bottom Quote
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowCollageCaption(!showCollageCaption)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            showCollageCaption
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-neutral-100 text-neutral-500'
                          }`}
                        >
                          {showCollageCaption ? 'ON' : 'OFF'}
                        </button>
                      </div>
                      {showCollageCaption && (
                        <input
                          type="text"
                          value={collageCaption}
                          onChange={(e) => setCollageCaption(e.target.value)}
                          maxLength={65}
                          className="w-full px-3 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                        />
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <div className="flex justify-between text-[11px] font-semibold text-neutral-700 mb-1">
                          <span>Gap</span>
                          <span>{collageGapPx}px</span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={6}
                          value={collageGapPx}
                          onChange={(e) => setCollageGapPx(Number(e.target.value))}
                          className="w-full accent-neutral-900"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setCollageRounded(!collageRounded)}
                        className={`py-2 rounded-xl text-xs font-bold border ${
                          collageRounded
                            ? 'bg-neutral-900 text-white border-neutral-900'
                            : 'bg-[#FAF8F5] text-neutral-700 border-neutral-200'
                        }`}
                      >
                        Rounded: {collageRounded ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {studioMode === 'template' && (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                      Occasion Templates
                    </h2>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                      +₹{TEMPLATE_DESIGN_EXTRA} Design
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'birthday', label: 'Birthday', icon: Gift },
                        { id: 'anniversary', label: 'Anniversary', icon: Heart },
                        { id: 'friends', label: 'Friends', icon: Users },
                      ] as const
                    ).map((c) => {
                      const Icon = c.icon;
                      const active = occasionCat === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectOccasionCategory(c.id)}
                          className={`py-2 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 ${
                            active
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800'
                          }`}
                        >
                          <Icon size={13} className={active ? 'text-amber-300' : ''} />
                          <span>{c.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {OCCASION_TEMPLATES.filter((t) => t.category === occasionCat).map((tpl) => {
                      const active = activeTemplateSpec.id === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleSelectOccasionTemplate(tpl)}
                          className={`p-2.5 rounded-xl border text-left ${
                            active
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800'
                          }`}
                        >
                          <p className="text-xs font-bold truncate">{tpl.name}</p>
                          <p className={`text-[10px] truncate ${active ? 'text-amber-300' : 'text-neutral-500'}`}>
                            {tpl.tag}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-neutral-100">
                    {OCCASION_PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => setTplPalette(pal)}
                        className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 ${
                          tplPalette.id === pal.id ? 'border-neutral-900 bg-[#FAF8F5]' : 'border-neutral-200'
                        }`}
                      >
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: pal.accent }} />
                        <span>{pal.name}</span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-neutral-100">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={tplTitle}
                        onChange={(e) => setTplTitle(e.target.value)}
                        placeholder="Heading"
                        className="px-2.5 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                      />
                      <input
                        type="text"
                        value={tplSubtitle}
                        onChange={(e) => setTplSubtitle(e.target.value)}
                        placeholder="Name / Subtitle"
                        className="px-2.5 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={tplDate}
                        onChange={(e) => setTplDate(e.target.value)}
                        placeholder="Date / Month"
                        className="px-2.5 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                      />
                      {activeTemplateSpec.styleVariant === 'calendar-heart' && (
                        <input
                          type="number"
                          min={1}
                          max={31}
                          value={tplHighlightDay}
                          onChange={(e) =>
                            setTplHighlightDay(Math.min(31, Math.max(1, Number(e.target.value) || 1)))
                          }
                          placeholder="Day (1-31)"
                          className="px-2.5 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                        />
                      )}
                    </div>
                    {activeTemplateSpec.styleVariant !== 'editorial-couple' && (
                      <textarea
                        rows={2}
                        value={tplWish}
                        onChange={(e) => setTplWish(e.target.value)}
                        placeholder="Custom birthday / anniversary wish..."
                        className="w-full px-2.5 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs resize-none"
                      />
                    )}
                  </div>
                </>
              )}

              {studioMode === 'gallery' && (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                      Multi-Frame Wall Combos
                    </h2>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                      Up to 16 Frames
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {GALLERY_TEMPLATES.map((tpl) => {
                      const active = activeGalleryTpl.id === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleSelectGalleryTpl(tpl)}
                          className={`p-2.5 rounded-xl border text-left flex items-center justify-between ${
                            active
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{tpl.name}</p>
                            <p className={`text-[10px] ${active ? 'text-amber-300' : 'text-neutral-500'}`}>
                              {tpl.tag}
                            </p>
                          </div>
                          {active && <Check size={13} className="text-amber-300 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={() =>
                        setWallSlots((prev) => prev.map((s) => ({ ...s, size: 'A4' })))
                      }
                      className="py-2 rounded-xl bg-[#FAF8F5] border border-neutral-300 text-xs font-bold"
                    >
                      Set All A4 (₹150)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setWallSlots((prev) => prev.map((s) => ({ ...s, size: 'A3' })))
                      }
                      className="py-2 rounded-xl bg-[#FAF8F5] border border-neutral-300 text-xs font-bold"
                    >
                      Set All A3 (₹350)
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: PHOTOS */}
          {activeTab === 'photo' && (
            <div className="p-4 rounded-2xl bg-white border border-[#E8E2D8] space-y-4">
              {maxPoolSlots > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {Array.from({ length: maxPoolSlots }, (_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        studioMode === 'gallery' ? setActiveWallSlotIdx(idx) : setActivePhotoIdx(idx)
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                        idx === currentSlotIdx
                          ? 'bg-neutral-900 text-white'
                          : 'bg-[#FAF8F5] border border-neutral-200 text-neutral-700'
                      }`}
                    >
                      #{idx + 1}
                    </button>
                  ))}
                </div>
              )}

              <label
                htmlFor="photo-file-input"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingPhoto(true);
                }}
                onDragLeave={() => setIsDraggingPhoto(false)}
                onDrop={handlePhotoDrop}
                className={`flex flex-col items-center justify-center text-center p-4 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                  isDraggingPhoto
                    ? 'border-amber-600 bg-amber-50'
                    : 'border-neutral-300 bg-[#FAF8F5]'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-neutral-900 text-amber-300 flex items-center justify-center mb-2">
                  {maxPoolSlots > 1 ? <Images size={18} /> : <Upload size={18} />}
                </div>
                <p className="text-xs font-bold text-neutral-900">
                  {maxPoolSlots > 1
                    ? `Upload Photo #${currentSlotIdx + 1} (or Multi-Select ${maxPoolSlots})`
                    : 'Tap to Choose Your Photo'}
                </p>
                <p className="text-[10px] text-neutral-500 mt-0.5">
                  Gallery ya Camera se photo select karein
                </p>
              </label>
              <input
                id="photo-file-input"
                type="file"
                accept="image/*"
                multiple={maxPoolSlots > 1}
                onChange={handlePhotoInputChange}
                className="hidden"
              />

              <div className="flex gap-2">
                <input
                  type="url"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleApplyUrl()}
                  placeholder="Or paste image URL (https://...)"
                  className="flex-1 px-3 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                />
                <button
                  type="button"
                  onClick={handleApplyUrl}
                  className="px-3 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold"
                >
                  Apply
                </button>
              </div>
              {photoError && <p className="text-xs text-red-600">{photoError}</p>}

              {/* Quick Catalog */}
              <div className="pt-2 border-t border-neutral-100 space-y-2">
                <div className="relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search sample posters..."
                    className="w-full pl-8 pr-7 py-2 bg-[#FAF8F5] border border-neutral-200 rounded-xl text-xs"
                  />
                  {catalogSearch && (
                    <button
                      type="button"
                      onClick={() => setCatalogSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {availableCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                        selectedCategory === cat
                          ? 'bg-neutral-900 text-white'
                          : 'bg-[#FAF8F5] text-neutral-700 border border-neutral-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-1.5 max-h-48 overflow-y-auto">
                  {filteredCatalog.slice(0, 36).map((poster) => {
                    const active = activePhotoItem.imageSrc === poster.imageSrc;
                    return (
                      <button
                        key={poster.id}
                        type="button"
                        onClick={() => {
                          updateCurrentSlotPhoto({
                            imageSrc: poster.imageSrc,
                            title: poster.title,
                            source: 'catalog',
                          });
                        }}
                        className={`aspect-[3/4] rounded-lg overflow-hidden border-2 ${
                          active ? 'border-amber-600' : 'border-transparent'
                        }`}
                      >
                        <img
                          src={poster.imageSrc}
                          alt={poster.title}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ROOM / WALL BACKGROUND */}
          {activeTab === 'background' && (
            <div className="p-4 rounded-2xl bg-white border border-[#E8E2D8] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                  Apne Ghar Ki Wall Photo Daalein
                </h2>
                {bgMode === 'custom-room' && customRoomBg && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomRoomBg('');
                      setBgMode('room-preset');
                      setWallScale(100);
                    }}
                    className="text-[11px] font-bold text-red-600"
                  >
                    Remove
                  </button>
                )}
              </div>

              <label
                htmlFor="room-bg-file-input"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingRoom(true);
                }}
                onDragLeave={() => setIsDraggingRoom(false)}
                onDrop={handleRoomDrop}
                className={`flex flex-col items-center justify-center text-center p-4 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                  isDraggingRoom
                    ? 'border-amber-600 bg-amber-50'
                    : 'border-amber-400/80 bg-amber-50/40'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center mb-2">
                  <Home size={18} />
                </div>
                <p className="text-xs font-bold text-neutral-900">
                  Tap to Upload Room / Wall Photo
                </p>
                <p className="text-[10px] text-neutral-600 mt-0.5">
                  Phone se abhi photo click karke ya gallery se upload karein
                </p>
              </label>
              <input
                id="room-bg-file-input"
                type="file"
                accept="image/*"
                onChange={handleRoomInputChange}
                className="hidden"
              />

              {bgMode === 'custom-room' && customRoomBg && (
                <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E2D8] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-800 truncate max-w-[170px]">
                      Active: {roomBgName}
                    </span>
                    <div className="inline-flex rounded-lg border border-neutral-300 overflow-hidden text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setRoomBgFit('cover')}
                        className={`px-2 py-1 ${
                          roomBgFit === 'cover' ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-700'
                        }`}
                      >
                        Fill
                      </button>
                      <button
                        type="button"
                        onClick={() => setRoomBgFit('contain')}
                        className={`px-2 py-1 ${
                          roomBgFit === 'contain' ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-700'
                        }`}
                      >
                        Full Wall
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Sun size={13} className="text-amber-700 shrink-0" />
                    <input
                      type="range"
                      min={55}
                      max={125}
                      value={roomBrightness}
                      onChange={(e) => setRoomBrightness(Number(e.target.value))}
                      className="flex-1 accent-neutral-900"
                    />
                    <span className="text-[10px] font-bold w-8 text-right">{roomBrightness}%</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-100">
                {ROOM_PRESETS.map((room) => {
                  const active = bgMode === 'room-preset' && selectedRoomPreset.id === room.id;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => {
                        setSelectedRoomPreset(room);
                        setBgMode('room-preset');
                      }}
                      className={`p-2 rounded-xl border text-left flex items-center gap-2 ${
                        active ? 'border-neutral-900 bg-[#FAF8F5]' : 'border-neutral-200'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-md border border-black/10 shrink-0"
                        style={{ background: room.wallGradient }}
                      />
                      <span className="text-[11px] font-bold text-neutral-900 truncate">
                        {room.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-neutral-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-neutral-600 flex items-center gap-1">
                    <Palette size={12} /> Wall Paint
                  </span>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => {
                      setBgColor(e.target.value);
                      setBgMode('solid-color');
                    }}
                    className="w-6 h-6 rounded cursor-pointer border border-neutral-300"
                  />
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {SOLID_WALL_COLORS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        setBgColor(c.color);
                        setBgMode('solid-color');
                      }}
                      className={`h-7 rounded-lg border-2 ${
                        bgMode === 'solid-color' && bgColor === c.color
                          ? 'border-neutral-900 scale-105'
                          : 'border-black/10'
                      }`}
                      style={{ backgroundColor: c.color }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: FRAME & FIT */}
          {activeTab === 'frame' && (
            <div className="p-4 rounded-2xl bg-white border border-[#E8E2D8] space-y-4">
              <div className="p-2.5 rounded-xl border border-neutral-900 bg-[#FAF8F5] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-7 h-7 rounded-md border border-black/20"
                    style={{ background: BLACK_FRAME_STYLE.outerBg }}
                  />
                  <div>
                    <p className="text-xs font-bold text-neutral-950">Classic Black Frame</p>
                    <p className="text-[10px] text-neutral-500">Black moulding + Acrylic front</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-neutral-900 text-amber-300 text-[10px] font-bold">
                  Black Only
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {SIZE_LIST.map((sz) => {
                  const opt = CUSTOM_FRAME_SIZES[sz];
                  const active =
                    studioMode === 'gallery'
                      ? wallSlots[currentSlotIdx]?.size === sz
                      : singleSize === sz;
                  const addon =
                    studioMode === 'collage'
                      ? COLLAGE_DESIGN_EXTRA
                      : studioMode === 'template'
                      ? TEMPLATE_DESIGN_EXTRA
                      : 0;

                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        if (studioMode === 'gallery') {
                          setWallSlots((prev) =>
                            prev.map((s, idx) => (idx === currentSlotIdx ? { ...s, size: sz } : s))
                          );
                        } else {
                          setSingleSize(sz);
                        }
                      }}
                      className={`p-3 rounded-xl border-2 text-left ${
                        active
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-black">{opt.label}</span>
                        <span className={`text-sm font-black ${active ? 'text-amber-300' : 'text-emerald-700'}`}>
                          ₹{opt.basePrice + addon}
                        </span>
                      </div>
                      <p className={`text-[10px] mt-0.5 ${active ? 'text-amber-200' : 'text-amber-800'}`}>
                        + Shipping Extra
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {studioMode !== 'template' && (
                  <div className="grid grid-cols-2 gap-1">
                    {(['portrait', 'landscape'] as const).map((orient) => {
                      const isAct =
                        studioMode === 'gallery'
                          ? wallSlots[currentSlotIdx]?.orientation === orient
                          : singleOrientation === orient;
                      return (
                        <button
                          key={orient}
                          type="button"
                          onClick={() => {
                            if (studioMode === 'gallery') {
                              setWallSlots((prev) =>
                                prev.map((s, idx) =>
                                  idx === currentSlotIdx ? { ...s, orientation: orient } : s
                                )
                              );
                            } else {
                              setSingleOrientation(orient);
                            }
                          }}
                          className={`py-2 rounded-lg text-[11px] font-bold border capitalize ${
                            isAct ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-[#FAF8F5]'
                          }`}
                        >
                          {orient === 'portrait' ? 'Vertical' : 'Wide'}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => updateCurrentSlotPhoto({ fitMode: 'cover' })}
                    className={`py-2 rounded-lg text-[11px] font-bold border ${
                      activePhotoItem.fitMode === 'cover'
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-[#FAF8F5]'
                    }`}
                  >
                    Fill
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCurrentSlotPhoto({ fitMode: 'contain' })}
                    className={`py-2 rounded-lg text-[11px] font-bold border ${
                      activePhotoItem.fitMode === 'contain'
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-[#FAF8F5]'
                    }`}
                  >
                    Full Photo
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWithMat(!withMat)}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    withMat ? 'bg-amber-100 border-amber-300 text-amber-950' : 'bg-[#FAF8F5]'
                  }`}
                >
                  Mat: {withMat ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGlassSheen(!showGlassSheen)}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    showGlassSheen ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-[#FAF8F5]'
                  }`}
                >
                  Glass: {showGlassSheen ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-neutral-700">
                  <span>Wall Shadow</span>
                  <span>{shadowStrength}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={shadowStrength}
                  onChange={(e) => setShadowStrength(Number(e.target.value))}
                  className="w-full accent-neutral-900"
                />

                <div className="flex justify-between text-xs font-semibold text-neutral-700">
                  <span>Tilt</span>
                  <span>{rotation}°</span>
                </div>
                <input
                  type="range"
                  min={-25}
                  max={25}
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="w-full accent-neutral-900"
                />
              </div>
            </div>
          )}
        </div>

        {/* -------------------------------------------------------------------
            4. STICKY BOTTOM APP ORDER DOCK (Thumb Zone)
            ------------------------------------------------------------------- */}
        <div className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8E2D8] px-3.5 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-black text-neutral-950 leading-none">
                  ₹{pricingSummary.totalPrice}
                </span>
                <span className="text-[10px] font-bold text-amber-800">+ Shipping</span>
              </div>
              <p className="text-[10px] text-neutral-500 truncate">{pricingSummary.breakdown}</p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowSaveSheet(!showSaveSheet)}
                aria-label="Save Preview"
                className="p-2.5 rounded-xl bg-[#FAF8F5] border border-neutral-200 text-neutral-800"
              >
                <Download size={16} />
              </button>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DM Instagram"
                className="p-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-600 text-white"
              >
                <Instagram size={16} />
              </a>

              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 active:scale-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-transform"
              >
                <MessageCircle size={15} />
                <span>Order Now</span>
              </button>
            </div>
          </div>

          {showSaveSheet && (
            <div className="mt-2 pt-2 border-t border-neutral-100 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleDownloadPreview(true)}
                className="py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Download size={13} />
                <span>Save Wall View</span>
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleDownloadPreview(false)}
                className="py-2 rounded-xl bg-[#FAF8F5] border border-neutral-300 text-neutral-900 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Download size={13} />
                <span>Save Frame Only</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
