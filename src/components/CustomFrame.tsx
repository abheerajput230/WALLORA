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
  { name: 'Pure White', color: '#FFFFFF', text: '#171717' },
  { name: 'Warm Cream', color: '#FAF6EE', text: '#2B2118' },
  { name: 'Soft Blush', color: '#FFF2F6', text: '#3B1D28' },
  { name: 'Jet Black', color: '#141414', text: '#FFFFFF' },
];

const SIZE_LIST: CustomFrameSize[] = ['A4', 'A3'];

const HEART_CLIP_SVG_PATH =
  'M 0.5 0.92 C 0.15 0.72 0.02 0.48 0.02 0.3 C 0.02 0.14 0.14 0.04 0.28 0.04 C 0.38 0.04 0.46 0.1 0.5 0.18 C 0.54 0.1 0.62 0.04 0.72 0.04 C 0.86 0.04 0.98 0.14 0.98 0.3 C 0.98 0.48 0.85 0.72 0.5 0.92 Z';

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
  const [studioMode, setStudioMode] = useState<StudioMode>('collage');
  const [activeTab, setActiveTab] = useState<ControlTab>('design');

  // Shared Single-Frame Specs (used in single, collage, template modes)
  const [singleSize, setSingleSize] = useState<CustomFrameSize>('A4');
  const [singleOrientation, setSingleOrientation] = useState<Orientation>('portrait');

  // Photo Pool (used by single [idx 0], collage [0..N-1], and occasion template [0..N-1])
  const [photoPool, setPhotoPool] = useState<PhotoSlotItem[]>(() => makeDefaultPhotoPool(12));
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);

  // Mode 2: Single-Frame Multi-Photo Collage State
  const [activeCollage, setActiveCollage] = useState<SingleCollageLayout>(
    SINGLE_COLLAGE_LAYOUTS[4] // 9-Photo Center Hero default
  );
  const [collageInnerBg, setCollageInnerBg] = useState(COLLAGE_INNER_BGS[0]);
  const [collageGapPx, setCollageGapPx] = useState<number>(3);
  const [collageRounded, setCollageRounded] = useState<boolean>(true);
  const [showCollageCaption, setShowCollageCaption] = useState<boolean>(true);
  const [collageCaption, setCollageCaption] = useState<string>(
    'Cherish Every Moment, Together Forever!'
  );

  // Mode 3: Occasion Templates (Birthday / Anniversary / Friends) State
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

  // Mode 4: Wall Gallery Combos (Multiple physical frames on wall)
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
    GALLERY_TEMPLATES[1] // Quad 2x2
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
  const [roomBgError, setRoomBgError] = useState<string>('');
  const [roomBrightness, setRoomBrightness] = useState<number>(100);

  // Frame styling & wall placement
  const [withMat, setWithMat] = useState<boolean>(true);
  const [showGlassSheen, setShowGlassSheen] = useState<boolean>(true);
  const [rotation, setRotation] = useState<number>(0);
  const [wallScale, setWallScale] = useState<number>(100);
  const [shadowStrength, setShadowStrength] = useState<number>(75);
  const [stagePos, setStagePos] = useState<{ x: number; y: number }>({ x: 50, y: 44 });

  // Interactive drag state
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [isDraggingRoom, setIsDraggingRoom] = useState(false);
  const [isMovingStage, setIsMovingStage] = useState(false);
  const [actionError, setActionError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null>(null);

  // Active slot index normalized for current mode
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
        a4Count,
        a3Count,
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
        ? `Single Photo • ${singleSize}`
        : studioMode === 'collage'
        ? `${activeCollage.name} • ${singleSize}`
        : `${activeTemplateSpec.name} • ${singleSize}`;

    const breakdown =
      designFee > 0
        ? `${singleSize} Frame (₹${base}) + Custom Design (₹${designFee})`
        : `${singleSize} Black Frame (₹${base})`;

    return {
      basePrice: base,
      designFee,
      totalPrice: total,
      a4Count: singleSize === 'A4' ? 1 : 0,
      a3Count: singleSize === 'A3' ? 1 : 0,
      badge,
      breakdown,
    };
  }, [
    studioMode,
    wallSlots,
    activeGalleryTpl,
    singleSize,
    activeCollage,
    activeTemplateSpec,
  ]);

  // Gallery wall layout geometry
  const galleryLayout = useMemo(
    () => computeGalleryLayout(activeGalleryTpl, wallSlots, wallGapCm),
    [activeGalleryTpl, wallSlots, wallGapCm]
  );

  // Unified stage dimensions (cm -> px)
  const effectiveSingleOrientation: Orientation =
    studioMode === 'template' ? 'portrait' : singleOrientation;
  const singleDimsCm = getSlotDimensionsCm(singleSize, effectiveSingleOrientation);

  const stageMetrics = useMemo(() => {
    const totalW = studioMode === 'gallery' ? galleryLayout.totalW : singleDimsCm.w;
    const totalH = studioMode === 'gallery' ? galleryLayout.totalH : singleDimsCm.h;
    const maxStageW = 395;
    const maxStageH = 350;
    const fitScale = Math.min(maxStageW / totalW, maxStageH / totalH);
    const clampedBase = Math.min(studioMode === 'gallery' ? 9.2 : 10.2, fitScale);
    const pxPerCm = clampedBase * (wallScale / 100);
    return {
      totalW,
      totalH,
      pxPerCm,
      widthPx: Math.round(totalW * pxPerCm),
      heightPx: Math.round(totalH * pxPerCm),
    };
  }, [studioMode, galleryLayout.totalW, galleryLayout.totalH, singleDimsCm.w, singleDimsCm.h, wallScale]);

  // Filter catalog posters
  const filteredCatalog = useMemo(() => {
    return rawPosters.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const q = catalogSearch.trim().toLowerCase();
      const searchMatch =
        !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [rawPosters, selectedCategory, catalogSearch]);

  // Switch Studio Mode cleanly
  const handleModeSwitch = (mode: StudioMode) => {
    setStudioMode(mode);
    setActivePhotoIdx(0);
    setActiveWallSlotIdx(0);
    setStagePos({ x: 50, y: 44 });
    setRotation(0);
    setActiveTab(mode === 'single' ? 'photo' : 'design');
  };

  // Switch Single Collage Layout
  const handleSelectCollageLayout = (layout: SingleCollageLayout) => {
    setActiveCollage(layout);
    setCollageCaption(layout.defaultCaption);
    setActivePhotoIdx(0);
  };

  // Switch Occasion Template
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

  // Switch Multi-Frame Wall Layout
  const handleSelectGalleryTpl = (tpl: GalleryTemplate) => {
    setActiveGalleryTpl(tpl);
    setWallSlots((prev) => buildWallSlots(tpl, prev));
    setActiveWallSlotIdx(0);
    if (tpl.count >= 6 && wallGapCm > 4) setWallGapCm(2.5);
  };

  // Update active photo slot (works for Single, Collage, Template, OR Wall Gallery)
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

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Read failed'));
      };
      reader.onerror = () => reject(new Error('Read failed'));
      reader.readAsDataURL(file);
    });

  const detectOrientation = (src: string) =>
    new Promise<Orientation>((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve(img.width > img.height * 1.1 ? 'landscape' : 'portrait');
      };
      img.onerror = () => resolve('portrait');
      img.src = src;
    });

  const handlePhotoFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      setPhotoError('Please select valid image files (JPG, PNG, WEBP).');
      return;
    }

    setPhotoError('');
    try {
      const loaded = await Promise.all(
        files.slice(0, maxPoolSlots).map(async (file) => {
          const src = await readFileAsDataUrl(file);
          const orient = await detectOrientation(src);
          return {
            src,
            title: file.name.replace(/\.[^.]+$/, '') || 'My Custom Photo',
            orient,
          };
        })
      );

      if (studioMode === 'single') {
        setSingleOrientation(loaded[0].orient);
        setPhotoPool((prev) => {
          const next = [...prev];
          next[0] = {
            imageSrc: loaded[0].src,
            title: loaded[0].title,
            source: 'upload',
            fitMode: next[0]?.fitMode || 'cover',
          };
          return next;
        });
      } else if (studioMode === 'gallery') {
        setWallSlots((prev) => {
          const next = [...prev];
          loaded.forEach((item, offset) => {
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
        // Collage or Template mode
        setPhotoPool((prev) => {
          const next = [...prev];
          loaded.forEach((item, offset) => {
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
    } catch {
      setPhotoError('Could not read one or more uploaded images.');
    }
  };

  const handlePhotoInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void handlePhotoFiles(e.target.files);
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
    } catch {
      setPhotoError('Enter a valid http:// or https:// image URL.');
    }
  };

  // Custom room / home wall photo upload
  const handleRoomFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setRoomBgError('Please upload a valid room/wall photo (JPG, PNG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomRoomBg(reader.result);
        setRoomBgName(file.name.replace(/\.[^.]+$/, '') || 'My Room Wall');
        setBgMode('custom-room');
        setRoomBgError('');
        setWallScale(85);
        setStagePos({ x: 50, y: 42 });
      }
    };
    reader.onerror = () => setRoomBgError('Could not read the room photo.');
    reader.readAsDataURL(file);
  };

  const handleRoomInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleRoomFile(file);
    e.target.value = '';
  };

  const handleRoomDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingRoom(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleRoomFile(file);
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

  // Canvas helper for HD Download Preview across ALL 4 modes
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
    ctx.bezierCurveTo(
      x + w * 0.15,
      y + h * 0.72,
      x + w * 0.02,
      y + h * 0.48,
      x + w * 0.02,
      y + h * 0.3
    );
    ctx.bezierCurveTo(
      x + w * 0.02,
      y + h * 0.14,
      x + w * 0.14,
      y + h * 0.04,
      x + w * 0.28,
      y + h * 0.04
    );
    ctx.bezierCurveTo(
      x + w * 0.38,
      y + h * 0.04,
      x + w * 0.46,
      y + h * 0.1,
      x + w * 0.5,
      y + h * 0.18
    );
    ctx.bezierCurveTo(
      x + w * 0.54,
      y + h * 0.1,
      x + w * 0.62,
      y + h * 0.04,
      x + w * 0.72,
      y + h * 0.04
    );
    ctx.bezierCurveTo(
      x + w * 0.86,
      y + h * 0.04,
      x + w * 0.98,
      y + h * 0.14,
      x + w * 0.98,
      y + h * 0.3
    );
    ctx.bezierCurveTo(
      x + w * 0.98,
      y + h * 0.48,
      x + w * 0.85,
      y + h * 0.72,
      x + w * 0.5,
      y + h * 0.92
    );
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
    setActionError('');
    setIsExporting(true);
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const W = 1500;
      const H = 1125;
      canvas.width = W;
      canvas.height = H;

      if (includeWall) {
        if (bgMode === 'custom-room' && customRoomBg) {
          const roomImg = await loadImage(customRoomBg);
          ctx.save();
          ctx.filter = `brightness(${roomBrightness}%)`;
          drawImageFit(ctx, roomImg, 0, 0, W, H, 'cover');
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
        ? Math.min(920 / stageMetrics.totalW, 740 / stageMetrics.totalH) * (wallScale / 100)
        : Math.min(1260 / stageMetrics.totalW, 920 / stageMetrics.totalH);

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
        // Single physical Black Frame containing Single, Collage, or Occasion Template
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
          // Occasion Template Canvas Export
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

          // Template Typography Overlays
          ctx.textAlign = 'center';
          if (activeTemplateSpec.styleVariant === 'calendar-heart') {
            ctx.fillStyle = tplPalette.accent;
            ctx.font = `italic bold ${Math.round(iw * 0.055)}px Georgia, serif`;
            ctx.fillText(tplSubtitle, ix + iw * 0.28, iy + ih * 0.07, iw * 0.5);

            // Wish block right middle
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

            // Mini Calendar Month + Highlighted Day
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

            // Bottom Banner
            ctx.fillStyle = tplPalette.text;
            ctx.font = `bold ${Math.round(iw * 0.065)}px Georgia, serif`;
            ctx.fillText(`♥ ${tplTitle} ♥`, ix + iw / 2, iy + ih * 0.945, iw * 0.9);
          } else if (activeTemplateSpec.styleVariant === 'center-wish') {
            ctx.fillStyle = tplPalette.accent;
            ctx.font = `italic bold ${Math.round(iw * 0.075)}px Georgia, serif`;
            ctx.fillText(tplTitle, ix + iw / 2, iy + ih * 0.065, iw * 0.9);

            // Central Wish Card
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
            drawWrappedText(
              ctx,
              tplWish,
              ix + iw / 2,
              iy + ih * 0.91,
              iw * 0.88,
              iw * 0.036
            );
          } else {
            // editorial-couple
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
      link.href = canvas.toDataURL('image/jpeg', 0.94);
      link.download = includeWall ? `wall-preview-${studioMode}.jpg` : `black-frame-${studioMode}.jpg`;
      link.click();
    } catch {
      setActionError(
        'Download blocked by external image CORS. Upload photos from your device for HD download.'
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

  const frameBorderPx = Math.max(4, Math.round(1.4 * stageMetrics.pxPerCm));
  const matBorderPx = withMat ? Math.max(3, Math.round(1.5 * stageMetrics.pxPerCm)) : 0;
  const innerWidthPx = Math.max(40, stageMetrics.widthPx - (frameBorderPx + matBorderPx) * 2);
  const innerHeightPx = Math.max(40, stageMetrics.heightPx - (frameBorderPx + matBorderPx) * 2);

  // Reusable clickable photo box inside single frame collage or template
  const renderInteractiveBox = (box: CollageBox, idx: number, containerW: number, containerH: number) => {
    const item = photoPool[idx] || photoPool[0];
    const isSelected = idx === currentSlotIdx;
    const bx = (box.x / 100) * containerW;
    const by = (box.y / 100) * containerH;
    const bw = (box.w / 100) * containerW;
    const bh = (box.h / 100) * containerH;
    const pad = studioMode === 'collage' ? collageGapPx : 2;

    return (
      <div
        key={`box-${idx}`}
        onClick={() => {
          if (!dragStartRef.current?.moved) {
            setActivePhotoIdx(idx);
          }
        }}
        title={`Photo #${idx + 1} - Click to change`}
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
            isSelected ? 'ring-2 ring-amber-500 ring-offset-1' : 'hover:ring-1 hover:ring-amber-400'
          }`}
          style={{
            borderRadius: box.isHeart ? '0px' : studioMode === 'collage' && collageRounded ? '4px' : '2px',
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
            className={`absolute top-1 left-1 px-1 py-0.2 rounded text-[8px] font-bold transition-opacity ${
              isSelected
                ? 'bg-amber-500 text-neutral-950 opacity-100'
                : 'bg-neutral-900/75 text-white opacity-0 group-hover:opacity-100'
            }`}
          >
            #{idx + 1}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-neutral-900 pb-16">
      {/* =====================================================================
          STANDALONE ISOLATED STUDIO HEADER (Zero links to other website pages)
          ===================================================================== */}
      <header className="sticky top-0 z-30 border-b border-[#E8E2D8] bg-white/95 backdrop-blur-md">
        <div className="container mx-auto px-4 lg:px-8 py-3.5 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#E8E2D8] bg-white shrink-0 shadow-2xs">
                <img
                  src="/wallora-emblem.png"
                  alt="Custom Frame Studio"
                  className="w-full h-full object-contain p-0.5"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/wallora-logo.jpg';
                  }}
                />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-neutral-900 text-amber-300 text-[9px] font-bold uppercase tracking-wider">
                  <Sparkles size={10} /> Standalone Custom Black Frame Studio
                </div>
                <h1 className="font-display text-lg sm:text-xl font-bold text-neutral-950 tracking-tight leading-tight mt-0.5">
                  Single Photo, Collage, Occasion Templates & Wall Gallery
                </h1>
              </div>
            </div>

            {/* Quick Upload Shortcuts */}
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="quick-photo-upload"
                className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold shadow-sm transition-all"
              >
                <Upload size={13} className="text-amber-300" />
                <span>{maxPoolSlots > 1 ? 'Upload Photos (Multi)' : 'Upload Your Photo'}</span>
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
                className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition-all"
              >
                <Home size={13} className="text-amber-100" />
                <span>Upload Room / Wall Photo</span>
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

          {/* 4-Mode Studio Selector Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {(
              [
                {
                  id: 'single',
                  icon: ImageIcon,
                  title: '1. Single Photo Frame',
                  sub: '1 Black Frame • ₹150 / ₹350',
                },
                {
                  id: 'collage',
                  icon: Images,
                  title: '2. Multi-Photo Collage',
                  sub: '4–12 Photos in 1 Frame • +₹50',
                },
                {
                  id: 'template',
                  icon: Gift,
                  title: '3. Birthday / Anniv / Friends',
                  sub: 'Wish & Date Templates • +₹100',
                },
                {
                  id: 'gallery',
                  icon: LayoutGrid,
                  title: '4. Wall Combos (4×4)',
                  sub: '3 to 16 Separate Frames',
                },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = studioMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeSwitch(m.id)}
                  className={`px-3 py-2 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                    active
                      ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                      : 'bg-[#FAF8F5] text-neutral-800 border-[#E8E2D8] hover:border-neutral-400'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      active ? 'bg-amber-500 text-neutral-950' : 'bg-white text-neutral-700 border border-neutral-200'
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{m.title}</p>
                    <p
                      className={`text-[10px] truncate ${
                        active ? 'text-amber-300' : 'text-neutral-500'
                      }`}
                    >
                      {m.sub}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* =====================================================================
          MAIN TWO-COLUMN STUDIO WORKSPACE
          ===================================================================== */}
      <div className="container mx-auto px-4 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* =================================================================
              LEFT: INTERACTIVE WALL STAGE
              ================================================================= */}
          <div className="lg:col-span-7 lg:sticky lg:top-36 space-y-3">
            {/* Stage Info Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 text-xs text-neutral-600">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#E8E2D8] font-semibold text-neutral-800 shadow-2xs">
                  <Move size={12} className="text-amber-700" />
                  <span>
                    {maxPoolSlots > 1
                      ? 'Drag frame on wall • Click any photo slot to edit'
                      : 'Drag frame to position on wall'}
                  </span>
                </span>
                {bgMode === 'custom-room' && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                    Room: {roomBgName || 'Active'}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setStagePos({ x: 50, y: 44 });
                  setRotation(0);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E8E2D8] hover:bg-neutral-50 text-[11px] font-semibold text-neutral-700"
              >
                <RotateCcw size={11} />
                <span>Center</span>
              </button>
            </div>

            {/* Interactive Preview Stage */}
            <div
              ref={stageRef}
              className="relative w-full h-[460px] sm:h-[540px] rounded-3xl overflow-hidden border border-[#E0D8CC] shadow-xl select-none"
              style={{
                background:
                  bgMode === 'solid-color'
                    ? bgColor
                    : bgMode === 'room-preset'
                    ? selectedRoomPreset.wallGradient
                    : '#1f2937',
              }}
            >
              {/* Background: Custom Room Photo */}
              {bgMode === 'custom-room' && customRoomBg && (
                <img
                  src={customRoomBg}
                  alt="Your Room Wall Background"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  style={{ filter: `brightness(${roomBrightness}%)` }}
                />
              )}

              {/* Background: Preset Room Scene */}
              {bgMode === 'room-preset' && (
                <>
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: selectedRoomPreset.spotlight }}
                  />
                  <div
                    className="absolute bottom-0 inset-x-0 h-14 pointer-events-none border-t border-black/10"
                    style={{ backgroundColor: selectedRoomPreset.baseboardColor }}
                  />
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[68%] max-w-[460px] pointer-events-none">
                    <div className="flex justify-center gap-1.5 px-6">
                      <div
                        className="h-12 flex-1 rounded-t-2xl shadow-inner border-t border-white/15"
                        style={{ backgroundColor: selectedRoomPreset.cushionColor }}
                      />
                      <div
                        className="h-12 flex-1 rounded-t-2xl shadow-inner border-t border-white/15"
                        style={{ backgroundColor: selectedRoomPreset.cushionColor }}
                      />
                    </div>
                    <div
                      className="h-9 w-full rounded-t-xl shadow-2xl border-t border-white/10"
                      style={{ backgroundColor: selectedRoomPreset.sofaColor }}
                    />
                  </div>
                </>
              )}

              {/* Background: Solid Color Light */}
              {bgMode === 'solid-color' && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 30%, rgba(255,255,255,0.28) 0%, rgba(0,0,0,0.08) 100%)',
                  }}
                />
              )}

              {/* Draggable Frame / Gallery Stage */}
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
                  /* MODE 4: MULTI-FRAME WALL GALLERY */
                  galleryLayout.positioned.map((item) => {
                    const isSelected = item.index === currentSlotIdx;
                    const fx = Math.round(item.x * stageMetrics.pxPerCm);
                    const fy = Math.round(item.y * stageMetrics.pxPerCm);
                    const fw = Math.max(24, Math.round(item.w * stageMetrics.pxPerCm));
                    const fh = Math.max(24, Math.round(item.h * stageMetrics.pxPerCm));

                    return (
                      <div
                        key={item.slot.id}
                        onClick={() => {
                          if (!dragStartRef.current?.moved) setActiveWallSlotIdx(item.index);
                        }}
                        className={`absolute rounded-[2px] transition-all duration-150 ${
                          isSelected
                            ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-transparent z-20'
                            : ''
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
                            14 * (shadowStrength / 100 + 0.15)
                          )}px ${Math.round(28 * (shadowStrength / 100 + 0.2))}px -4px rgba(0,0,0,${
                            0.16 + (shadowStrength / 100) * 0.42
                          })`,
                        }}
                      >
                        <div
                          className="relative w-full h-full overflow-hidden"
                          style={{
                            backgroundColor: withMat ? '#FAF7F2' : '#111111',
                            padding: `${matBorderPx}px`,
                            boxShadow: 'inset 1px 1px 3px rgba(0,0,0,0.45)',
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
                            {showGlassSheen && (
                              <div
                                className="absolute inset-0 pointer-events-none"
                                style={{
                                  background:
                                    'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 30%, rgba(255,255,255,0) 55%, transparent 100%)',
                                }}
                              />
                            )}
                          </div>
                        </div>

                        <span
                          className={`absolute -top-2 -left-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold shadow pointer-events-none ${
                            isSelected ? 'bg-amber-500 text-neutral-950' : 'bg-neutral-900/85 text-white'
                          }`}
                        >
                          #{item.index + 1} {item.slot.size}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  /* MODES 1, 2, 3: SINGLE PHYSICAL BLACK FRAME */
                  <div
                    className="relative w-full h-full rounded-[2px] transition-all duration-200"
                    style={{
                      padding: `${frameBorderPx}px`,
                      background: BLACK_FRAME_STYLE.outerBg,
                      border: `1px solid ${BLACK_FRAME_STYLE.outerBorder}`,
                      boxShadow: `${BLACK_FRAME_STYLE.innerBevel}, 0px ${Math.round(
                        18 * (shadowStrength / 100 + 0.15)
                      )}px ${Math.round(38 * (shadowStrength / 100 + 0.2))}px -6px rgba(0,0,0,${
                        0.16 + (shadowStrength / 100) * 0.45
                      }), 6px 10px 18px -4px rgba(0,0,0,${0.1 + (shadowStrength / 100) * 0.22})`,
                    }}
                  >
                    <div
                      className="relative w-full h-full overflow-hidden"
                      style={{
                        backgroundColor: withMat ? '#FAF7F2' : '#111111',
                        padding: `${matBorderPx}px`,
                        boxShadow: 'inset 2px 2px 5px rgba(0,0,0,0.48)',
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
                        {/* MODE 1: SINGLE PHOTO */}
                        {studioMode === 'single' && (
                          <img
                            src={photoPool[0].imageSrc}
                            alt={photoPool[0].title}
                            draggable={false}
                            className="w-full h-full pointer-events-none select-none"
                            style={{ objectFit: photoPool[0].fitMode, objectPosition: 'center' }}
                          />
                        )}

                        {/* MODE 2: MULTI-PHOTO COLLAGE INSIDE 1 FRAME */}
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
                                className="absolute bottom-0 inset-x-0 flex items-center justify-center px-2 text-center pointer-events-none"
                                style={{
                                  height: `${Math.round(innerHeightPx * 0.09)}px`,
                                  color: collageInnerBg.text,
                                }}
                              >
                                <p
                                  className="font-serif italic font-semibold truncate"
                                  style={{ fontSize: `${Math.max(8, Math.round(innerHeightPx * 0.036))}px` }}
                                >
                                  {collageCaption}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* MODE 3: OCCASION TEMPLATES (BIRTHDAY / ANNIVERSARY / FRIENDS) */}
                        {studioMode === 'template' && (
                          <div className="relative w-full h-full overflow-hidden">
                            {activeTemplateSpec.boxes.map((box, idx) =>
                              renderInteractiveBox(box, idx, innerWidthPx, innerHeightPx)
                            )}

                            {/* Variant 1: Birthday Wish & Calendar + Heart */}
                            {activeTemplateSpec.styleVariant === 'calendar-heart' && (
                              <>
                                <div
                                  className="absolute top-0 left-0 flex flex-col items-center justify-center px-1 pointer-events-none"
                                  style={{
                                    width: `${innerWidthPx * 0.56}px`,
                                    height: `${innerHeightPx * 0.12}px`,
                                  }}
                                >
                                  <span
                                    className="font-serif italic font-bold truncate max-w-full"
                                    style={{
                                      color: tplPalette.accent,
                                      fontSize: `${Math.max(9, Math.round(innerWidthPx * 0.055))}px`,
                                    }}
                                  >
                                    ✿ {tplSubtitle} ✿
                                  </span>
                                </div>

                                {/* Right Middle Wish */}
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
                                      fontSize: `${Math.max(6, Math.round(innerWidthPx * 0.025))}px`,
                                    }}
                                  >
                                    &ldquo;{tplWish}&rdquo;
                                  </p>
                                </div>

                                {/* Right Bottom Mini Calendar */}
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
                                      fontSize: `${Math.max(6, Math.round(innerWidthPx * 0.026))}px`,
                                    }}
                                  >
                                    {tplDate}
                                  </span>
                                  <div className="grid grid-cols-7 gap-x-0.5 gap-y-0.5 w-full text-center">
                                    {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                                      const isMarked = day === tplHighlightDay;
                                      return (
                                        <span
                                          key={day}
                                          className="flex items-center justify-center rounded-full font-bold leading-none"
                                          style={{
                                            fontSize: `${Math.max(5, Math.round(innerWidthPx * 0.018))}px`,
                                            height: `${Math.max(7, Math.round(innerWidthPx * 0.032))}px`,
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

                                {/* Bottom Banner */}
                                <div
                                  className="absolute bottom-0 inset-x-0 flex items-center justify-center pointer-events-none"
                                  style={{ height: `${innerHeightPx * 0.11}px` }}
                                >
                                  <span
                                    className="font-display font-bold tracking-wider truncate px-2"
                                    style={{
                                      color: tplPalette.text,
                                      fontSize: `${Math.max(9, Math.round(innerWidthPx * 0.06))}px`,
                                    }}
                                  >
                                    ♥ {tplTitle} ♥
                                  </span>
                                </div>
                              </>
                            )}

                            {/* Variant 2: Center Wish Card (Birthday / Anniversary / Friends) */}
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
                                      fontSize: `${Math.max(11, Math.round(innerWidthPx * 0.072))}px`,
                                    }}
                                  >
                                    {tplTitle}
                                  </span>
                                </div>

                                {/* Center Note Card */}
                                <div
                                  className="absolute flex flex-col items-center justify-center text-center p-1.5 rounded border shadow-2xs pointer-events-none"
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
                                      fontSize: `${Math.max(7, Math.round(innerWidthPx * 0.03))}px`,
                                    }}
                                  >
                                    {tplSubtitle}
                                  </p>
                                  <p
                                    className="font-serif leading-tight mt-0.5 line-clamp-5"
                                    style={{
                                      color: tplPalette.text,
                                      fontSize: `${Math.max(6, Math.round(innerWidthPx * 0.024))}px`,
                                    }}
                                  >
                                    {tplWish}
                                  </p>
                                  <span
                                    className="font-bold uppercase tracking-wider mt-1"
                                    style={{
                                      color: tplPalette.accent,
                                      fontSize: `${Math.max(5, Math.round(innerWidthPx * 0.02))}px`,
                                    }}
                                  >
                                    {tplDate}
                                  </span>
                                </div>
                              </>
                            )}

                            {/* Variant 3: Bold Banner + 6 Photos + Bottom Quote */}
                            {activeTemplateSpec.styleVariant === 'banner-grid' && (
                              <>
                                <div
                                  className="absolute top-0 inset-x-0 flex flex-col items-center justify-center text-center px-2 pointer-events-none"
                                  style={{ height: `${innerHeightPx * 0.14}px` }}
                                >
                                  <span
                                    className="font-display font-black tracking-wide truncate max-w-full leading-none"
                                    style={{
                                      color: tplPalette.text,
                                      fontSize: `${Math.max(10, Math.round(innerWidthPx * 0.06))}px`,
                                    }}
                                  >
                                    {tplTitle}
                                  </span>
                                  <span
                                    className="font-bold uppercase tracking-wider mt-0.5 truncate max-w-full"
                                    style={{
                                      color: tplPalette.accent,
                                      fontSize: `${Math.max(6, Math.round(innerWidthPx * 0.024))}px`,
                                    }}
                                  >
                                    {tplSubtitle} • {tplDate}
                                  </span>
                                </div>

                                <div
                                  className="absolute bottom-0 inset-x-0 flex items-center justify-center text-center px-2 pointer-events-none"
                                  style={{ height: `${innerHeightPx * 0.13}px` }}
                                >
                                  <p
                                    className="font-serif italic leading-tight line-clamp-2"
                                    style={{
                                      color: tplPalette.text,
                                      fontSize: `${Math.max(6, Math.round(innerWidthPx * 0.025))}px`,
                                    }}
                                  >
                                    &ldquo;{tplWish}&rdquo;
                                  </p>
                                </div>
                              </>
                            )}

                            {/* Variant 4: Editorial Couple / Wedding */}
                            {activeTemplateSpec.styleVariant === 'editorial-couple' && (
                              <div
                                className="absolute bottom-0 inset-x-0 flex flex-col items-center justify-center text-center px-2 pointer-events-none"
                                style={{ height: `${innerHeightPx * 0.16}px` }}
                              >
                                <span
                                  className="font-serif italic font-bold leading-none"
                                  style={{
                                    color: tplPalette.accent,
                                    fontSize: `${Math.max(8, Math.round(innerWidthPx * 0.044))}px`,
                                  }}
                                >
                                  {tplSubtitle}
                                </span>
                                <span
                                  className="font-display font-black tracking-widest leading-tight mt-0.5"
                                  style={{
                                    color: tplPalette.text,
                                    fontSize: `${Math.max(8, Math.round(innerWidthPx * 0.045))}px`,
                                  }}
                                >
                                  {tplTitle}
                                </span>
                                <span
                                  className="font-bold tracking-widest"
                                  style={{
                                    color: tplPalette.accent,
                                    fontSize: `${Math.max(6, Math.round(innerWidthPx * 0.024))}px`,
                                  }}
                                >
                                  {tplDate}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Glass Sheen */}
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

              {/* Live HUD Pill Bottom Left */}
              <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-1.5 pointer-events-none">
                <span className="px-2.5 py-1 rounded-full bg-neutral-950/80 backdrop-blur-md text-white text-[10px] font-semibold">
                  {pricingSummary.badge} • Black • ₹{pricingSummary.totalPrice} + Shipping
                </span>
              </div>

              {/* Wall Scale Control Bottom Right */}
              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200 shadow-md">
                <Maximize2 size={12} className="text-neutral-700 shrink-0" />
                <span className="text-[10px] font-bold text-neutral-700 whitespace-nowrap">
                  Wall Size
                </span>
                <input
                  type="range"
                  min={45}
                  max={140}
                  value={wallScale}
                  onChange={(e) => setWallScale(Number(e.target.value))}
                  aria-label="Frame size on wall"
                  className="w-20 sm:w-24 accent-neutral-900 cursor-pointer"
                />
                <span className="text-[10px] font-bold text-neutral-900 w-8 text-right">
                  {wallScale}%
                </span>
              </div>
            </div>

            {/* Quick Frame Bar: Black Only + A4/A3 Price Switch + Mat */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E8E2D8] shadow-2xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-neutral-800">Quick Frame:</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-900 text-white text-[11px] font-bold shadow-2xs">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/40 inline-block"
                      style={{ backgroundColor: BLACK_FRAME_STYLE.swatch }}
                    />
                    <span>Black Only</span>
                    <Check size={11} className="text-amber-300" />
                  </span>
                </div>

                {/* Size Switcher */}
                <div className="inline-flex items-center p-0.5 rounded-xl bg-[#FAF8F5] border border-neutral-200 gap-1">
                  {studioMode === 'gallery' && (
                    <span className="text-[10px] font-bold text-neutral-500 px-2">
                      #{currentSlotIdx + 1}:
                    </span>
                  )}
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
                              prev.map((s, idx) =>
                                idx === currentSlotIdx ? { ...s, size: sz } : s
                              )
                            );
                          } else {
                            setSingleSize(sz);
                          }
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          active
                            ? 'bg-neutral-900 text-white shadow-2xs'
                            : 'text-neutral-700 hover:text-neutral-950'
                        }`}
                      >
                        {sz} • ₹{priceForSz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setWithMat(!withMat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  withMat
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                White Mat: {withMat ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* =================================================================
              RIGHT: 4-TAB STUDIO CONTROLS + ORDER SUMMARY
              ================================================================= */}
          <div className="lg:col-span-5 space-y-5">
            {/* Sub-Tabs */}
            <div className="p-1.5 rounded-2xl bg-white border border-[#E8E2D8] shadow-2xs grid grid-cols-4 gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('design')}
                className={`py-2.5 px-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                  activeTab === 'design'
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-700 hover:bg-[#FAF8F5]'
                }`}
              >
                <LayoutGrid size={13} />
                <span>
                  {studioMode === 'template'
                    ? 'Templates'
                    : studioMode === 'gallery'
                    ? 'Wall Grid'
                    : 'Layout'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('photo')}
                className={`py-2.5 px-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                  activeTab === 'photo'
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-700 hover:bg-[#FAF8F5]'
                }`}
              >
                <ImageIcon size={13} />
                <span>Photos</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('background')}
                className={`py-2.5 px-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                  activeTab === 'background'
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-700 hover:bg-[#FAF8F5]'
                }`}
              >
                <Home size={13} />
                <span>Wall BG</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('frame')}
                className={`py-2.5 px-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                  activeTab === 'frame'
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'text-neutral-700 hover:bg-[#FAF8F5]'
                }`}
              >
                <Sliders size={13} />
                <span>Size/Fit</span>
              </button>
            </div>

            {/* ===============================================================
                TAB 1: DESIGN / TEMPLATES / LAYOUTS (DYNAMIC PER STUDIO MODE)
                =============================================================== */}
            {activeTab === 'design' && (
              <div className="p-5 rounded-2xl bg-white border border-[#E8E2D8] shadow-2xs space-y-5">
                {studioMode === 'single' && (
                  <div className="space-y-4">
                    <h2 className="text-sm font-bold text-neutral-900">
                      Single Photo Black Frame
                    </h2>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      1 crisp photo ya poster aapke Classic Black frame mein. Aap upar{' '}
                      <strong>Photos</strong> tab mein jaakar apni photo upload kar sakte hain ya{' '}
                      <strong>2. Multi-Photo Collage</strong> / <strong>3. Birthday & Anniversary</strong>{' '}
                      mode choose kar sakte hain.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('photo')}
                      className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 text-white text-xs font-bold"
                    >
                      Go to Upload Your Photo →
                    </button>
                  </div>
                )}

                {studioMode === 'collage' && (
                  <>
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <h2 className="text-sm font-bold text-neutral-900">
                          Single Frame Collage Layouts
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
                              className={`p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between ${
                                active
                                  ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                                  : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800 hover:border-neutral-400'
                              }`}
                            >
                              <div>
                                <p className="text-xs font-bold">{lay.name}</p>
                                <p
                                  className={`text-[10px] mt-0.5 ${
                                    active ? 'text-amber-300 font-semibold' : 'text-neutral-500'
                                  }`}
                                >
                                  {lay.photoCount} Photos • {lay.tag}
                                </p>
                              </div>
                              {active && <Check size={14} className="text-amber-300 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Inner Background & Caption */}
                    <div className="pt-3 border-t border-neutral-100 space-y-3">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 block mb-2">
                          Collage Background Sheet
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {COLLAGE_INNER_BGS.map((bg) => (
                            <button
                              key={bg.name}
                              type="button"
                              onClick={() => setCollageInnerBg(bg)}
                              className={`p-2 rounded-xl border-2 text-center transition-all ${
                                collageInnerBg.name === bg.name
                                  ? 'border-neutral-900 bg-[#FAF8F5]'
                                  : 'border-neutral-200'
                              }`}
                            >
                              <span
                                className="block w-full h-5 rounded border border-black/15 mb-1"
                                style={{ backgroundColor: bg.color }}
                              />
                              <span className="text-[10px] font-bold text-neutral-800">
                                {bg.name.split(' ')[1] || bg.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1">
                            <Type size={12} /> Bottom Caption Text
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
                            placeholder="e.g. Cherish Every Moment, Together Forever!"
                            className="w-full px-3 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-neutral-900"
                          />
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <div>
                          <div className="flex justify-between text-[11px] font-semibold text-neutral-700 mb-1">
                            <span>Photo Spacing</span>
                            <span>{collageGapPx}px</span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={7}
                            value={collageGapPx}
                            onChange={(e) => setCollageGapPx(Number(e.target.value))}
                            className="w-full accent-neutral-900"
                          />
                        </div>
                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={() => setCollageRounded(!collageRounded)}
                            className={`w-full py-2 rounded-xl text-xs font-bold border ${
                              collageRounded
                                ? 'bg-neutral-900 text-white border-neutral-900'
                                : 'bg-[#FAF8F5] text-neutral-700 border-neutral-200'
                            }`}
                          >
                            Rounded Corners: {collageRounded ? 'ON' : 'OFF'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {studioMode === 'template' && (
                  <>
                    {/* Occasion Category Switcher */}
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <h2 className="text-sm font-bold text-neutral-900">
                          Select Occasion Category
                        </h2>
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                          +₹{TEMPLATE_DESIGN_EXTRA} Template Fee
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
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
                              className={`py-2.5 px-2 rounded-xl border-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                                active
                                  ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                                  : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800 hover:border-neutral-400'
                              }`}
                            >
                              <Icon size={14} className={active ? 'text-amber-300' : ''} />
                              <span>{c.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Multiple Designs Inside Selected Occasion */}
                    <div className="pt-3 border-t border-neutral-100">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 block mb-2">
                        Choose Design Style
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {OCCASION_TEMPLATES.filter((t) => t.category === occasionCat).map((tpl) => {
                          const active = activeTemplateSpec.id === tpl.id;
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => handleSelectOccasionTemplate(tpl)}
                              className={`p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between ${
                                active
                                  ? 'border-neutral-900 bg-neutral-900 text-white'
                                  : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800 hover:border-neutral-400'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{tpl.name}</p>
                                <p
                                  className={`text-[10px] mt-0.5 truncate ${
                                    active ? 'text-amber-300' : 'text-neutral-500'
                                  }`}
                                >
                                  {tpl.tag}
                                </p>
                              </div>
                              {active && <Check size={14} className="text-amber-300 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Theme Colors */}
                    <div className="pt-3 border-t border-neutral-100">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 block mb-2">
                        Template Color Theme
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {OCCASION_PALETTES.map((pal) => (
                          <button
                            key={pal.id}
                            type="button"
                            onClick={() => setTplPalette(pal)}
                            className={`px-2.5 py-1.5 rounded-xl border-2 text-[11px] font-bold flex items-center gap-1.5 ${
                              tplPalette.id === pal.id
                                ? 'border-neutral-900 bg-[#FAF8F5]'
                                : 'border-neutral-200'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full"
                              style={{ backgroundColor: pal.accent }}
                            />
                            <span>{pal.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Editable Text & Wishes */}
                    <div className="pt-3 border-t border-neutral-100 space-y-3">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-bold text-neutral-700 block mb-1">
                            Main Heading
                          </label>
                          <input
                            type="text"
                            value={tplTitle}
                            onChange={(e) => setTplTitle(e.target.value)}
                            className="w-full px-3 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-neutral-700 block mb-1">
                            Name / Subtitle
                          </label>
                          <input
                            type="text"
                            value={tplSubtitle}
                            onChange={(e) => setTplSubtitle(e.target.value)}
                            className="w-full px-3 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-bold text-neutral-700 block mb-1">
                            {activeTemplateSpec.styleVariant === 'calendar-heart'
                              ? 'Calendar Month'
                              : 'Date / Milestone'}
                          </label>
                          <input
                            type="text"
                            value={tplDate}
                            onChange={(e) => setTplDate(e.target.value)}
                            className="w-full px-3 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                          />
                        </div>
                        {activeTemplateSpec.styleVariant === 'calendar-heart' && (
                          <div>
                            <label className="text-[11px] font-bold text-neutral-700 block mb-1">
                              Highlight Day (1–31)
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={31}
                              value={tplHighlightDay}
                              onChange={(e) =>
                                setTplHighlightDay(Math.min(31, Math.max(1, Number(e.target.value) || 1)))
                              }
                              className="w-full px-3 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs"
                            />
                          </div>
                        )}
                      </div>

                      {activeTemplateSpec.styleVariant !== 'editorial-couple' && (
                        <div>
                          <label className="text-[11px] font-bold text-neutral-700 block mb-1">
                            Custom Wish / Message
                          </label>
                          <textarea
                            rows={2}
                            value={tplWish}
                            onChange={(e) => setTplWish(e.target.value)}
                            className="w-full px-3 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs resize-none"
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {studioMode === 'gallery' && (
                  <>
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <h2 className="text-sm font-bold text-neutral-900">
                          Multi-Frame Wall Combinations
                        </h2>
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                          A4 & A3 Sets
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
                              className={`p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-2 ${
                                active
                                  ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                                  : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800 hover:border-neutral-400'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold truncate">{tpl.name}</p>
                                <p
                                  className={`text-[10px] mt-0.5 ${
                                    active ? 'text-amber-300 font-semibold' : 'text-neutral-500'
                                  }`}
                                >
                                  {tpl.tag}
                                </p>
                              </div>
                              {active && <Check size={14} className="text-amber-300 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Batch Controls */}
                    <div className="pt-3 border-t border-neutral-100 space-y-3">
                      <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E2D8] space-y-2">
                        <p className="text-[11px] font-bold text-neutral-700">
                          Apply to All {wallSlots.length} Frames:
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setWallSlots((prev) => prev.map((s) => ({ ...s, size: 'A4' })))
                            }
                            className="py-1.5 px-2.5 rounded-lg bg-white border border-neutral-300 hover:border-neutral-900 text-[11px] font-bold"
                          >
                            All A4 (₹150 each)
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setWallSlots((prev) => prev.map((s) => ({ ...s, size: 'A3' })))
                            }
                            className="py-1.5 px-2.5 rounded-lg bg-white border border-neutral-300 hover:border-neutral-900 text-[11px] font-bold"
                          >
                            All A3 (₹350 each)
                          </button>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-semibold text-neutral-700 mb-1">
                          <span>Gap Between Frames</span>
                          <span>{wallGapCm} cm</span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={7}
                          step={0.5}
                          value={wallGapCm}
                          onChange={(e) => setWallGapCm(Number(e.target.value))}
                          className="w-full accent-neutral-900"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ===============================================================
                TAB 2: PHOTOS (SINGLE OR MULTI-SLOT UPLOAD + CATALOG)
                =============================================================== */}
            {activeTab === 'photo' && (
              <div className="p-5 rounded-2xl bg-white border border-[#E8E2D8] shadow-2xs space-y-5">
                {maxPoolSlots > 1 && (
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-neutral-100">
                    <span className="text-xs font-bold text-neutral-700">
                      Editing Slot #{currentSlotIdx + 1}:
                    </span>
                    <div className="flex items-center gap-1 overflow-x-auto max-w-[250px] no-scrollbar">
                      {Array.from({ length: maxPoolSlots }, (_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            studioMode === 'gallery'
                              ? setActiveWallSlotIdx(idx)
                              : setActivePhotoIdx(idx)
                          }
                          className={`px-2 py-1 rounded-md text-[10px] font-bold shrink-0 ${
                            idx === currentSlotIdx
                              ? 'bg-neutral-900 text-white'
                              : 'bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          #{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-sm font-bold text-neutral-900">
                      {maxPoolSlots > 1
                        ? `Upload Photo for #${currentSlotIdx + 1} (or Multi-Select)`
                        : 'Apni Photo Upload Karein'}
                    </h2>
                    {activePhotoItem.source === 'upload' && (
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        Uploaded
                      </span>
                    )}
                  </div>

                  <label
                    htmlFor="photo-file-input"
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(true);
                    }}
                    onDragLeave={() => setIsDraggingPhoto(false)}
                    onDrop={handlePhotoDrop}
                    className={`flex flex-col items-center justify-center text-center p-5 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                      isDraggingPhoto
                        ? 'border-amber-600 bg-amber-50'
                        : 'border-neutral-300 bg-[#FAF8F5] hover:border-neutral-900 hover:bg-amber-50/40'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full bg-neutral-900 text-amber-300 flex items-center justify-center mb-2.5 shadow-sm">
                      {maxPoolSlots > 1 ? <Images size={20} /> : <Upload size={20} />}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-neutral-900">
                      {maxPoolSlots > 1
                        ? `Upload 1 Photo or Select Up to ${maxPoolSlots} Photos Together`
                        : 'Click to Upload Your Photo or Drag & Drop'}
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-1">
                      {maxPoolSlots > 1
                        ? 'Ek saath multiple photos select karne par sab slots mein automatically fill ho jayengi!'
                        : 'Family photo, couple, birthday, friends, ya custom artwork (JPG, PNG, WEBP)'}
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

                  <div className="mt-3 flex gap-2">
                    <input
                      type="url"
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyUrl()}
                      placeholder="Or paste an image URL (https://...)"
                      className="flex-1 px-3 py-2 bg-[#FAF8F5] border border-neutral-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                    <button
                      type="button"
                      onClick={handleApplyUrl}
                      className="px-3.5 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {photoError && <p className="text-xs text-red-600 mt-1.5">{photoError}</p>}
                </div>

                {/* Sample Artworks Picker */}
                <div className="pt-3 border-t border-neutral-100">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                      Sample Prints ({filteredCatalog.length})
                    </h3>
                  </div>

                  <div className="relative mb-2.5">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="text"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="Search anime, cars, bikes, gods..."
                      className="w-full pl-8 pr-8 py-2 bg-[#FAF8F5] border border-neutral-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                    {catalogSearch && (
                      <button
                        type="button"
                        onClick={() => setCatalogSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto pb-2 no-scrollbar mb-2">
                    {availableCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all ${
                          selectedCategory === cat
                            ? 'bg-neutral-900 text-white'
                            : 'bg-[#FAF8F5] text-neutral-700 border border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-4 gap-2 max-h-52 overflow-y-auto pr-1">
                    {filteredCatalog.slice(0, 48).map((poster) => {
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
                            setPhotoError('');
                          }}
                          title={poster.title}
                          className={`aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all ${
                            active
                              ? 'border-amber-600 ring-2 ring-amber-200 scale-[0.98]'
                              : 'border-transparent hover:border-neutral-300'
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

            {/* ===============================================================
                TAB 3: ROOM / HOME WALL BACKGROUND UPLOAD & PRESETS
                =============================================================== */}
            {activeTab === 'background' && (
              <div className="p-5 rounded-2xl bg-white border border-[#E8E2D8] shadow-2xs space-y-5">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-sm font-bold text-neutral-900">
                      Ghar Ya Room Ki Wall Photo Upload Karein
                    </h2>
                    {bgMode === 'custom-room' && customRoomBg && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomRoomBg('');
                          setBgMode('room-preset');
                          setWallScale(100);
                          setStagePos({ x: 50, y: 44 });
                        }}
                        className="text-[11px] font-bold text-red-600 hover:underline"
                      >
                        Remove Wall Photo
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
                    className={`flex flex-col items-center justify-center text-center p-5 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                      isDraggingRoom
                        ? 'border-amber-600 bg-amber-50'
                        : 'border-amber-400/70 bg-amber-50/40 hover:border-amber-600 hover:bg-amber-50'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full bg-amber-600 text-white flex items-center justify-center mb-2.5 shadow-sm">
                      <Home size={20} />
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-neutral-900">
                      Upload Your Room / Living Wall Photo
                    </p>
                    <p className="text-[11px] text-neutral-600 mt-1">
                      Apne ghar ki diwar ki photo daalein aur frame ko drag & resize karke check karein
                    </p>
                  </label>
                  <input
                    id="room-bg-file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleRoomInputChange}
                    className="hidden"
                  />
                  {roomBgError && <p className="text-xs text-red-600 mt-1.5">{roomBgError}</p>}

                  {bgMode === 'custom-room' && customRoomBg && (
                    <div className="mt-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2D8] space-y-3">
                      <div className="flex items-center justify-between text-xs font-semibold text-neutral-800">
                        <span className="flex items-center gap-1.5">
                          <Sun size={13} className="text-amber-700" /> Room Wall Brightness
                        </span>
                        <span>{roomBrightness}%</span>
                      </div>
                      <input
                        type="range"
                        min={55}
                        max={125}
                        value={roomBrightness}
                        onChange={(e) => setRoomBrightness(Number(e.target.value))}
                        className="w-full accent-neutral-900"
                      />

                      <div className="flex items-center justify-between text-xs font-semibold text-neutral-800">
                        <span className="flex items-center gap-1.5">
                          <Maximize2 size={13} className="text-amber-700" /> Frame Size on Wall
                        </span>
                        <span>{wallScale}%</span>
                      </div>
                      <input
                        type="range"
                        min={45}
                        max={140}
                        value={wallScale}
                        onChange={(e) => setWallScale(Number(e.target.value))}
                        className="w-full accent-neutral-900"
                      />
                    </div>
                  )}
                </div>

                {/* Preset Room Scenes */}
                <div className="pt-3 border-t border-neutral-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 mb-2.5">
                    Preset Room Backdrops
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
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
                          className={`p-2.5 rounded-xl border-2 text-left transition-all flex items-center gap-2.5 ${
                            active
                              ? 'border-neutral-900 bg-[#FAF8F5] shadow-xs'
                              : 'border-neutral-200 hover:border-neutral-300'
                          }`}
                        >
                          <div
                            className="w-9 h-9 rounded-lg border border-black/10 shrink-0"
                            style={{ background: room.wallGradient }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-neutral-900 truncate">
                              {room.name}
                            </p>
                            <p className="text-[10px] text-neutral-500 truncate">{room.subtitle}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Wall Paint Colors */}
                <div className="pt-3 border-t border-neutral-100">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 flex items-center gap-1.5">
                      <Palette size={13} /> Solid Wall Paint Colors
                    </h3>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-800 cursor-pointer">
                      <span>Custom Paint:</span>
                      <input
                        type="color"
                        value={bgColor}
                        onChange={(e) => {
                          setBgColor(e.target.value);
                          setBgMode('solid-color');
                        }}
                        className="w-6 h-6 rounded cursor-pointer border border-neutral-300 bg-transparent"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {SOLID_WALL_COLORS.map((c) => {
                      const active = bgMode === 'solid-color' && bgColor === c.color;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => {
                            setBgColor(c.color);
                            setBgMode('solid-color');
                          }}
                          title={c.name}
                          className={`p-1.5 rounded-xl border-2 flex flex-col items-center gap-1 transition-all ${
                            active
                              ? 'border-neutral-900 bg-[#FAF8F5]'
                              : 'border-neutral-200 hover:border-neutral-300'
                          }`}
                        >
                          <span
                            className="w-full h-6 rounded-md border border-black/10"
                            style={{ backgroundColor: c.color }}
                          />
                          <span className="text-[9px] font-semibold text-neutral-700 truncate w-full text-center">
                            {c.name.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                TAB 4: BLACK FRAME, SIZE (A4 / A3), FIT & ORIENTATION
                =============================================================== */}
            {activeTab === 'frame' && (
              <div className="p-5 rounded-2xl bg-white border border-[#E8E2D8] shadow-2xs space-y-5">
                {/* Classic Black Frame Only */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 mb-2.5 flex items-center gap-1.5">
                    <Layers size={13} /> Frame Color
                  </h3>
                  <div className="p-3 rounded-xl border-2 border-neutral-900 bg-[#FAF8F5] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-8 h-8 rounded-lg border border-black/20 shrink-0 shadow-xs"
                        style={{ background: BLACK_FRAME_STYLE.outerBg }}
                      />
                      <div>
                        <p className="text-xs font-bold text-neutral-950">
                          {BLACK_FRAME_STYLE.name} Moulding
                        </p>
                        <p className="text-[10px] text-neutral-500">
                          Matte Black solid frame with shatterproof acrylic front
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-neutral-900 text-amber-300 text-[10px] font-bold">
                      Black Only
                    </span>
                  </div>
                </div>

                {/* Size Selector: ONLY A4 & A3 */}
                <div className="pt-3 border-t border-neutral-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 mb-2.5">
                    {studioMode === 'gallery'
                      ? `Frame #${currentSlotIdx + 1} Size (A4 or A3)`
                      : 'Select Frame Size (A4 or A3 Only)'}
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {SIZE_LIST.map((sz) => {
                      const opt = CUSTOM_FRAME_SIZES[sz];
                      const active =
                        studioMode === 'gallery'
                          ? wallSlots[currentSlotIdx]?.size === sz
                          : singleSize === sz;
                      const designAddon =
                        studioMode === 'collage'
                          ? COLLAGE_DESIGN_EXTRA
                          : studioMode === 'template'
                          ? TEMPLATE_DESIGN_EXTRA
                          : 0;
                      const finalSzPrice = opt.basePrice + designAddon;

                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => {
                            if (studioMode === 'gallery') {
                              setWallSlots((prev) =>
                                prev.map((s, idx) =>
                                  idx === currentSlotIdx ? { ...s, size: sz } : s
                                )
                              );
                            } else {
                              setSingleSize(sz);
                            }
                          }}
                          className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                            active
                              ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                              : 'border-neutral-200 bg-[#FAF8F5] text-neutral-800 hover:border-neutral-400'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-base font-black">{opt.label}</span>
                            <span
                              className={`text-sm font-black ${
                                active ? 'text-amber-300' : 'text-emerald-700'
                              }`}
                            >
                              ₹{finalSzPrice}
                            </span>
                          </div>
                          <p
                            className={`text-[10px] font-semibold mt-0.5 ${
                              active ? 'text-amber-200/90' : 'text-amber-800'
                            }`}
                          >
                            {designAddon > 0
                              ? `₹${opt.basePrice} + ₹${designAddon} Design + Ship`
                              : opt.shippingNote}
                          </p>
                          <p
                            className={`text-[10px] mt-1 ${
                              active ? 'text-neutral-300' : 'text-neutral-500'
                            }`}
                          >
                            {opt.dimensions}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Orientation (for single/collage/gallery) & Fit */}
                <div className="pt-3 border-t border-neutral-100 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block mb-1.5">
                      {studioMode === 'template' ? 'Template Orientation' : 'Frame Orientation'}
                    </label>
                    {studioMode === 'template' ? (
                      <div className="py-2 px-2.5 rounded-lg bg-[#FAF8F5] border border-neutral-200 text-xs font-bold text-neutral-600 text-center">
                        Portrait (Fixed)
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-1.5">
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
                              className={`py-2 rounded-lg text-xs font-bold border capitalize ${
                                isAct
                                  ? 'bg-neutral-900 text-white border-neutral-900'
                                  : 'bg-[#FAF8F5] text-neutral-700 border-neutral-200'
                              }`}
                            >
                              {orient}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block mb-1.5">
                      Slot #{currentSlotIdx + 1} Fit
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateCurrentSlotPhoto({ fitMode: 'cover' })}
                        className={`py-2 rounded-lg text-xs font-bold border ${
                          activePhotoItem.fitMode === 'cover'
                            ? 'bg-neutral-900 text-white border-neutral-900'
                            : 'bg-[#FAF8F5] text-neutral-700 border-neutral-200'
                        }`}
                      >
                        Fill
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCurrentSlotPhoto({ fitMode: 'contain' })}
                        className={`py-2 rounded-lg text-xs font-bold border ${
                          activePhotoItem.fitMode === 'contain'
                            ? 'bg-neutral-900 text-white border-neutral-900'
                            : 'bg-[#FAF8F5] text-neutral-700 border-neutral-200'
                        }`}
                      >
                        Full Photo
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mat, Glass, Shadow & Tilt */}
                <div className="pt-3 border-t border-neutral-100 space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setWithMat(!withMat)}
                      className={`py-2 rounded-xl text-xs font-bold border ${
                        withMat
                          ? 'bg-amber-100 text-amber-950 border-amber-300'
                          : 'bg-[#FAF8F5] text-neutral-700 border-neutral-200'
                      }`}
                    >
                      White Mat: {withMat ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowGlassSheen(!showGlassSheen)}
                      className={`py-2 rounded-xl text-xs font-bold border ${
                        showGlassSheen
                          ? 'bg-neutral-900 text-white border-neutral-900'
                          : 'bg-[#FAF8F5] text-neutral-700 border-neutral-200'
                      }`}
                    >
                      Glass Sheen: {showGlassSheen ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-neutral-700 mb-1">
                      <span>Wall Drop Shadow</span>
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
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold text-neutral-700 mb-1">
                      <span>Tilt / Rotation</span>
                      <div className="flex items-center gap-2">
                        <span>{rotation}°</span>
                        {rotation !== 0 && (
                          <button
                            type="button"
                            onClick={() => setRotation(0)}
                            className="text-[10px] text-amber-700 underline"
                          >
                            Reset
                          </button>
                        )}
                      </div>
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
              </div>
            )}

            {/* ===============================================================
                ORDER SUMMARY, PRICE & STANDALONE ACTIONS
                =============================================================== */}
            <div className="p-5 rounded-2xl bg-white border border-[#E8E2D8] shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full">
                    {pricingSummary.badge}
                  </span>
                  <h3 className="text-sm font-bold text-neutral-950 mt-1.5">
                    Classic Black Frame • Ready to Hang
                  </h3>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    {pricingSummary.breakdown} • {withMat ? 'With Mat' : 'No Mat'}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-2xl font-black text-neutral-950 leading-none">
                    ₹{pricingSummary.totalPrice}
                  </div>
                  <span className="inline-block text-[11px] font-bold text-amber-800 mt-1">
                    + Shipping Extra
                  </span>
                </div>
              </div>

              {/* Primary WhatsApp Order CTA */}
              <button
                type="button"
                onClick={handleWhatsAppOrder}
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <MessageCircle size={16} />
                <span>Order on WhatsApp (₹{pricingSummary.totalPrice} + Shipping)</span>
              </button>

              {/* Save Wall / Save Frame / Instagram DM */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => handleDownloadPreview(true)}
                  className="py-2.5 px-2.5 rounded-xl bg-[#FAF8F5] hover:bg-neutral-100 border border-neutral-200 text-neutral-800 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Download size={13} />
                  <span>Save Wall View</span>
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => handleDownloadPreview(false)}
                  className="py-2.5 px-2.5 rounded-xl bg-[#FAF8F5] hover:bg-neutral-100 border border-neutral-200 text-neutral-800 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Download size={13} />
                  <span>Save Frame</span>
                </button>

                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-600 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity"
                >
                  <Instagram size={13} />
                  <span>DM @bywallora</span>
                </a>
              </div>

              {actionError && <p className="text-xs text-red-600">{actionError}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
