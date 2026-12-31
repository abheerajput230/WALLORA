import React, { useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BeveledFrameShell } from '@/components/RealisticFrame';
import {
  Upload,
  Undo2,
  Redo2,
  RotateCcw,
  Plus,
  Copy,
  Trash2,
  Download,
  Layers,
  ZoomIn,
  ZoomOut,
  Grid,
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyCenter,
  ArrowUp,
  ArrowDown,
  MessageCircle,
  Instagram,
  ShoppingBag,
  Image as ImageIcon,
  Check,
  Search,
  X,
  Palette,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { STORE_WHATSAPP_NUMBER, openInstagramOrderDM } from '@/data/products';
import { getRawProducts, getRawCategories } from '@/data/rawPosters';
import {
  GALLERY_WALL_COLLECTIONS,
  getPlacementDimsCm,
  shuffleCollectionPlacements,
  type GalleryWallCollection,
  type WalloraFrameTier,
} from '@/data/galleryWallCollections';
import type { FrontSheetOption } from '@/types/pricingStudio';
import type {
  SavedWallDesignEnquiry,
  WallBackgroundState,
  WallCanvasFrameItem,
  WallLayoutTemplatePreset,
} from '@/types/makeYourWall';
import {
  computeWallFrameUnitPrice,
  evaluateWallDesignPricing,
  getRelativeCanvasWidthPct,
  parseFrameAspectRatio,
  upsertWallEnquiry,
  useMakeYourWallStore,
  loadWallEnquiries,
} from '@/utils/makeYourWallStore';
import { exportWallDesignImage } from '@/utils/wallCanvasExporter';

const FALLBACK_ARTWORK =
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&auto=format&fit=crop&q=80';

const WALL_PAINT_COLORS: { name: string; hex: string }[] = [
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Warm Ivory', hex: '#F5F3EF' },
  { name: 'Soft Cream', hex: '#F9F6EE' },
  { name: 'Linen Beige', hex: '#EAE4DA' },
  { name: 'Warm Taupe', hex: '#D6CCC2' },
  { name: 'Blush Plaster', hex: '#EED9D4' },
  { name: 'Terracotta', hex: '#C97A63' },
  { name: 'Warm Mustard', hex: '#DFBA74' },
  { name: 'Sage Mist', hex: '#DDE3DC' },
  { name: 'Olive Plaster', hex: '#C4CCB8' },
  { name: 'Forest Green', hex: '#264236' },
  { name: 'Powder Blue', hex: '#DCE5EC' },
  { name: 'Steel Slate', hex: '#5D7082' },
  { name: 'Deep Navy', hex: '#23303E' },
  { name: 'Ash Grey', hex: '#B8BDC2' },
  { name: 'Gallery Charcoal', hex: '#242424' },
];

function buildInitialFrames(
  products: ReturnType<typeof useMakeYourWallStore>['products'],
  artList: ReturnType<typeof getRawProducts>
): WallCanvasFrameItem[] {
  const med =
    products.find((p) => p.frameSize === '9×13' || p.frameSize === 'A4') || products[0];
  if (!med) return [];

  return [0, 1, 2].map((i) => {
    const art = artList[i];
    return {
      id: `wf-${Date.now()}-${i}`,
      productId: med.id,
      sizeLabel: med.frameSize,
      dimensionsLabel: med.dimensions,
      aspectRatio: parseFrameAspectRatio(med.frameSize),
      colorId: 'matte-black',
      sheet: 'glass',
      withPoster: true,
      artworkImage: art?.image || med.thumbnail || FALLBACK_ARTWORK,
      artworkTitle: art?.title || med.name,
      xPct: 26 + i * 24,
      yPct: 48,
      scaleMultiplier: 1,
      rotationDeg: 0,
      zIndex: i + 1,
    };
  });
}

const WALL_TONE_HEX: Record<GalleryWallCollection['wallTone'], string> = {
  ivory: '#FFFFFF',
  'warm-white': '#F9F6EE',
  'warm-beige': '#EAE4DA',
  'soft-grey': '#B8BDC2',
  taupe: '#D6CCC2',
  charcoal: '#242424',
};

const TIER_TO_FRAME_SIZE: Record<WalloraFrameTier, string[]> = {
  large: ['13×19', 'A3'],
  medium: ['9×13', '9×11', 'A4'],
  baby: ['7×9', '9×11'],
  small: ['6×8', '7×9'],
};

function buildFramesFromCollection(
  collection: GalleryWallCollection,
  products: ReturnType<typeof useMakeYourWallStore>['products'],
  seed: number = 0
): WallCanvasFrameItem[] {
  const activePlacements = shuffleCollectionPlacements(collection, seed);
  const rects = activePlacements.map((p) => {
    const dims = getPlacementDimsCm(p);
    return { ...p, w: dims.w, h: dims.h };
  });
  const minX = Math.min(...rects.map((r) => r.xCm));
  const minY = Math.min(...rects.map((r) => r.yCm));
  const maxX = Math.max(...rects.map((r) => r.xCm + r.w));
  const maxY = Math.max(...rects.map((r) => r.yCm + r.h));
  const totalW = Math.max(1, maxX - minX);
  const totalH = Math.max(1, maxY - minY);

  return rects.map((p, idx) => {
    const candidates = TIER_TO_FRAME_SIZE[p.tier] || ['9×13'];
    const matchedProduct =
      products.find((prod) => candidates.includes(prod.frameSize)) || products[0];
    const centerX = p.xCm + p.w / 2 - minX;
    const centerY = p.yCm + p.h / 2 - minY;
    const xPct = Math.round((16 + (centerX / totalW) * 68) * 10) / 10;
    const yPct = Math.round((20 + (centerY / totalH) * 58) * 10) / 10;

    const rawAspect = parseFrameAspectRatio(matchedProduct?.frameSize || candidates[0]);
    const aspectRatio =
      p.orientation === 'landscape' && rawAspect < 1
        ? Number((1 / rawAspect).toFixed(3))
        : rawAspect;

    return {
      id: `wf-col-${p.slotNumber}-${Date.now()}-${idx}`,
      productId: matchedProduct?.id || 'prod-9x13',
      sizeLabel: matchedProduct?.frameSize || candidates[0],
      dimensionsLabel: matchedProduct?.dimensions || '',
      aspectRatio,
      colorId: p.frameColor === 'white' ? 'studio-white' : 'matte-black',
      sheet: 'glass',
      withPoster: true,
      artworkImage: p.artworkImage,
      artworkTitle: p.artworkTitle || `${collection.name} #${p.slotNumber}`,
      xPct,
      yPct,
      scaleMultiplier: 1,
      rotationDeg: 0,
      zIndex: idx + 1,
    };
  });
}

const MakeYourWallPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { addItem } = useCart();
  const { rules, products, settings } = useMakeYourWallStore();

  const artworkLibrary = useMemo(() => getRawProducts(), []);
  const artworkCategories = useMemo(() => getRawCategories(), []);

  // Load saved design if ?design=WLR-WALL-XXXX provided
  const initialSaved = useMemo(() => {
    const qId = searchParams.get('design');
    if (!qId) return null;
    return loadWallEnquiries().find((e) => e.designId === qId) || null;
  }, [searchParams]);

  // Load curated gallery wall collection if ?collection=<slug> provided
  const initialCollection = useMemo(() => {
    const colSlug = searchParams.get('collection');
    if (!colSlug || initialSaved) return null;
    return GALLERY_WALL_COLLECTIONS.find((c) => c.slug === colSlug) || null;
  }, [searchParams, initialSaved]);

  const [background, setBackground] = useState<WallBackgroundState>(
    () =>
      initialSaved?.background || {
        templateId: initialCollection ? `col-${initialCollection.wallTone}` : 'solid-white',
        imageUrl: '',
        solidColorHex: initialCollection
          ? WALL_TONE_HEX[initialCollection.wallTone]
          : '#FFFFFF',
        zoomPct: 100,
        panXPct: 50,
        panYPct: 50,
      }
  );

  const initialCollectionSeed = useMemo(() => {
    const raw = Number(searchParams.get('seed') || '0');
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  }, [searchParams]);

  const [frames, setFrames] = useState<WallCanvasFrameItem[]>(
    () =>
      initialSaved?.frames ||
      (initialCollection
        ? buildFramesFromCollection(initialCollection, products, initialCollectionSeed)
        : buildInitialFrames(products, artworkLibrary))
  );
  const [history, setHistory] = useState<WallCanvasFrameItem[][]>([]);
  const [future, setFuture] = useState<WallCanvasFrameItem[][]>([]);

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    frames[0] ? [frames[0].id] : []
  );
  const [canvasZoom, setCanvasZoom] = useState<number>(100);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [spacingPx, setSpacingPx] = useState<number>(4);

  // Resume Design ID Lookup
  const [resumeInput, setResumeInput] = useState<string>('');
  const [resumeStatus, setResumeStatus] = useState<string>('');

  // Artwork Library & Layout Presets Modals
  const [showArtModal, setShowArtModal] = useState<boolean>(false);
  const [showLayoutModal, setShowLayoutModal] = useState<boolean>(false);
  const [artCategoryFilter, setArtCategoryFilter] = useState<string>('All');
  const [artSearch, setArtSearch] = useState<string>('');

  // Enquiry / Order Form
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [lastDesignId, setLastDesignId] = useState<string>(initialSaved?.designId || '');
  const [statusBanner, setStatusBanner] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [addedToBag, setAddedToBag] = useState<boolean>(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    moved: boolean;
    snapshot: WallCanvasFrameItem[];
  } | null>(null);

  const pricing = evaluateWallDesignPricing(frames, products, settings, rules);
  const primarySelectedId = selectedIds[selectedIds.length - 1] || frames[0]?.id;
  const activeFrame = frames.find((f) => f.id === primarySelectedId) || frames[0];

  const commitFrames = (next: WallCanvasFrameItem[], recordUndo = true) => {
    if (recordUndo) {
      setHistory((prev) => [...prev.slice(-24), frames]);
      setFuture([]);
    }
    setFrames(next);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setFuture((f) => [frames, ...f]);
    setFrames(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const [next, ...rest] = future;
    setHistory((h) => [...h, frames]);
    setFuture(rest);
    setFrames(next);
  };

  const handlePointerDown = (e: React.PointerEvent, frame: WallCanvasFrameItem) => {
    e.preventDefault();
    e.stopPropagation();

    const multi = e.shiftKey;
    if (multi) {
      setSelectedIds((prev) =>
        prev.includes(frame.id) ? prev.filter((id) => id !== frame.id) : [...prev, frame.id]
      );
    } else if (!selectedIds.includes(frame.id)) {
      setSelectedIds([frame.id]);
    }

    dragRef.current = {
      id: frame.id,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      snapshot: frames.map((f) => ({ ...f })),
    };
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events without active pointerId
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dxPx = e.clientX - drag.startX;
    const dyPx = e.clientY - drag.startY;
    if (Math.abs(dxPx) > 2 || Math.abs(dyPx) > 2) {
      drag.moved = true;
    }

    const dxPct = (dxPx / rect.width) * 100;
    const dyPct = (dyPx / rect.height) * 100;

    const moveTargets = selectedIds.includes(drag.id) ? selectedIds : [drag.id];

    setFrames(
      drag.snapshot.map((orig) => {
        if (!moveTargets.includes(orig.id)) return orig;
        return {
          ...orig,
          xPct: Math.min(94, Math.max(6, Number((orig.xPct + dxPct).toFixed(1)))),
          yPct: Math.min(92, Math.max(8, Number((orig.yPct + dyPct).toFixed(1)))),
        };
      })
    );
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || !drag.moved) return;
    const snapshotToCommit = drag.snapshot;
    setHistory((prev) => [...prev.slice(-24), snapshotToCommit]);
    setFuture([]);
  };

  const updateSelectedFrames = (patch: Partial<WallCanvasFrameItem>) => {
    const targetSet = selectedIds.length > 0 ? selectedIds : activeFrame ? [activeFrame.id] : [];
    commitFrames(
      frames.map((f) => (targetSet.includes(f.id) ? { ...f, ...patch } : f))
    );
  };

  const handleAddFrame = () => {
    if (frames.length >= rules.maxFrames) {
      setStatusBanner(`Maximum ${rules.maxFrames} frames allowed.`);
      setTimeout(() => setStatusBanner(''), 2500);
      return;
    }
    const baseProd =
      products.find((p) => p.id === activeFrame?.productId) || products[0];
    if (!baseProd) return;
    const id = `wf-${Date.now()}`;
    const randArt = artworkLibrary[frames.length % Math.max(1, artworkLibrary.length)];
    const created: WallCanvasFrameItem = {
      id,
      productId: baseProd.id,
      sizeLabel: baseProd.frameSize,
      dimensionsLabel: baseProd.dimensions,
      aspectRatio: parseFrameAspectRatio(baseProd.frameSize),
      colorId: activeFrame?.colorId || rules.frameColors[0]?.id || 'matte-black',
      sheet: activeFrame?.sheet || 'acrylic',
      withPoster: true,
      artworkImage: randArt?.image || baseProd.thumbnail || FALLBACK_ARTWORK,
      artworkTitle: randArt?.title || baseProd.name,
      xPct: Math.min(82, 22 + (frames.length % 5) * 14),
      yPct: Math.min(78, 30 + Math.floor(frames.length / 5) * 28),
      scaleMultiplier: 1,
      rotationDeg: 0,
      zIndex: frames.length + 1,
    };
    commitFrames([...frames, created]);
    setSelectedIds([id]);
  };

  const handleDuplicateSelected = () => {
    if (!activeFrame || frames.length >= rules.maxFrames) return;
    const id = `wf-${Date.now()}`;
    const dup: WallCanvasFrameItem = {
      ...activeFrame,
      id,
      xPct: Math.min(88, activeFrame.xPct + 5),
      yPct: Math.min(86, activeFrame.yPct + 5),
      zIndex: Math.max(...frames.map((f) => f.zIndex), 0) + 1,
    };
    commitFrames([...frames, dup]);
    setSelectedIds([id]);
  };

  const handleDeleteSelected = () => {
    if (frames.length <= rules.minFrames || !activeFrame) return;
    const removeSet = selectedIds.length > 0 ? selectedIds : [activeFrame.id];
    const remaining = frames.filter((f) => !removeSet.includes(f.id));
    if (remaining.length < rules.minFrames) return;
    commitFrames(remaining);
    setSelectedIds(remaining[0] ? [remaining[0].id] : []);
  };

  const handleLayerMove = (dir: 1 | -1) => {
    if (!activeFrame) return;
    const nextZ = Math.max(1, activeFrame.zIndex + dir);
    updateSelectedFrames({ zIndex: nextZ });
  };

  const handleAlignFrames = (axis: 'x' | 'y' | 'distribute') => {
    if (frames.length < 2) return;
    if (axis === 'x') {
      const avgX = frames.reduce((s, f) => s + f.xPct, 0) / frames.length;
      commitFrames(frames.map((f) => ({ ...f, xPct: Math.round(avgX) })));
    } else if (axis === 'y') {
      const avgY = frames.reduce((s, f) => s + f.yPct, 0) / frames.length;
      commitFrames(frames.map((f) => ({ ...f, yPct: Math.round(avgY) })));
    } else {
      const sorted = [...frames].sort((a, b) => a.xPct - b.xPct);
      const count = sorted.length;
      const gapPct = 14 + spacingPx * 0.4;
      const totalSpan = Math.min(84, (count - 1) * gapPct);
      const startX = 50 - totalSpan / 2;
      const updated = frames.map((f) => {
        const rank = sorted.findIndex((s) => s.id === f.id);
        return {
          ...f,
          xPct: Math.round(startX + (count > 1 ? (rank * totalSpan) / (count - 1) : 0)),
        };
      });
      commitFrames(updated);
    }
  };

  const handleApplyLayoutPreset = (preset: WallLayoutTemplatePreset) => {
    const built: WallCanvasFrameItem[] = preset.slots.slice(0, rules.maxFrames).map((slot, idx) => {
      const matchedProd =
        products.find((p) =>
          p.frameSize.toLowerCase().includes(slot.productSizeKey.toLowerCase())
        ) || products[0];
      const art = artworkLibrary[(idx + 2) % Math.max(1, artworkLibrary.length)];
      return {
        id: `wf-${Date.now()}-${idx}`,
        productId: matchedProd.id,
        sizeLabel: matchedProd.frameSize,
        dimensionsLabel: matchedProd.dimensions,
        aspectRatio: parseFrameAspectRatio(matchedProd.frameSize),
        colorId: activeFrame?.colorId || 'matte-black',
        sheet: activeFrame?.sheet || 'acrylic',
        withPoster: true,
        artworkImage: art?.image || matchedProd.thumbnail || FALLBACK_ARTWORK,
        artworkTitle: art?.title || matchedProd.name,
        xPct: slot.xPct,
        yPct: slot.yPct,
        scaleMultiplier: slot.scaleMultiplier || 1,
        rotationDeg: slot.rotationDeg || 0,
        zIndex: idx + 1,
      };
    });
    commitFrames(built);
    setSelectedIds(built[0] ? [built[0].id] : []);
  };

  const handleUploadImageFile = (
    e: ChangeEvent<HTMLInputElement>,
    target: 'background' | 'frame'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      setStatusBanner('Image exceeds 12 MB limit.');
      return;
    }
    if (!file.type.startsWith('image/') && !/\.heic|\.heif/i.test(file.name)) {
      setStatusBanner('Please upload a JPG, PNG, or WebP photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (target === 'background') {
          setBackground((prev) => ({
            ...prev,
            templateId: undefined,
            imageUrl: reader.result as string,
            zoomPct: 100,
            panXPct: 50,
            panYPct: 50,
          }));
        } else {
          updateSelectedFrames({
            artworkImage: reader.result as string,
            artworkTitle: file.name.replace(/\.[^.]+$/, ''),
            withPoster: true,
          });
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResumeDesign = (e: React.FormEvent) => {
    e.preventDefault();
    const q = resumeInput.trim().toUpperCase();
    if (!q) return;
    const found = loadWallEnquiries().find((d) => d.designId.toUpperCase() === q);
    if (!found) {
      setResumeStatus(`Design ID "${q}" not found in saved designs.`);
      return;
    }
    setBackground(found.background);
    commitFrames(found.frames);
    setSelectedIds(found.frames[0] ? [found.frames[0].id] : []);
    setLastDesignId(found.designId);
    setResumeStatus(`Loaded design ${found.designId}.`);
    setTimeout(() => setResumeStatus(''), 3000);
  };

  const buildDesignSummaryText = (designId: string) => {
    const linesText = pricing.groupedSummary
      .map((g) => `• ${g.qty} × ${g.label} = ₹${g.total.toLocaleString('en-IN')}`)
      .join('\n');
    return [
      `WALLORA — Make Your Wall Design`,
      `Design ID: ${designId}`,
      customerName ? `Customer: ${customerName} (${customerPhone || 'N/A'})` : '',
      `Total Frames: ${pricing.frameCount}`,
      linesText,
      `Estimated Wall Set Total: ₹${pricing.estimatedTotal.toLocaleString('en-IN')}`,
      `Delivery: ₹150 Haryana / ₹250 Other States (13×19 sets by weight)`,
      customerNotes ? `Notes: ${customerNotes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleDownloadPreview = async (fmt: 'png' | 'jpeg') => {
    setIsExporting(true);
    try {
      const dataUrl = await exportWallDesignImage(background, frames, rules, fmt);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${lastDesignId || 'wallora-wall-design'}.${fmt === 'jpeg' ? 'jpg' : 'png'}`;
      a.click();
    } catch {
      setStatusBanner('Could not export image. Try removing external CORS image or upload local photo.');
    } finally {
      setIsExporting(false);
    }
  };

  const saveAndCreateEnquiry = async (
    channel: SavedWallDesignEnquiry['channel']
  ): Promise<string> => {
    const id = lastDesignId || `WLR-WALL-${Math.floor(1000 + Math.random() * 9000)}`;
    let previewThumb = '';
    try {
      previewThumb = await exportWallDesignImage(background, frames, rules, 'jpeg');
    } catch {
      previewThumb = '';
    }

    const now = new Date().toISOString();
    const record: SavedWallDesignEnquiry = {
      designId: id,
      customerName: customerName.trim() || 'Guest Designer',
      customerPhone: customerPhone.trim() || 'Pending',
      notes: customerNotes.trim() || undefined,
      background,
      frames,
      pricing,
      exportedPreviewDataUrl: previewThumb,
      channel,
      status: 'new_enquiry',
      createdAt: now,
      updatedAt: now,
    };
    upsertWallEnquiry(record);
    setLastDesignId(id);
    return id;
  };

  const handleWhatsAppEnquiry = async () => {
    if (!pricing.isValid) return;
    const id = await saveAndCreateEnquiry('whatsapp');
    const summary = buildDesignSummaryText(id);
    const fullMsg = `${summary}\n\n(Note: I will manually attach the exported wall preview PNG in this chat.)`;
    const popup = window.open(
      `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(fullMsg)}`,
      '_blank',
      'noopener,noreferrer'
    );
    if (!popup) {
      await openInstagramOrderDM(summary);
      setStatusBanner(
        `WhatsApp didn't open — Design ID ${id} & summary copied! Paste directly in @bywallora Instagram DM.`
      );
      return;
    }
    setStatusBanner(
      `Saved Design ${id}. Please attach your downloaded PNG manually inside WhatsApp.`
    );
  };

  const handleInstagramEnquiry = async () => {
    if (!pricing.isValid) return;
    const id = await saveAndCreateEnquiry('instagram');
    const summary = buildDesignSummaryText(id);
    await openInstagramOrderDM(summary);
    setStatusBanner(
      `Design ID ${id} & summary copied! Paste into @bywallora Instagram DM and attach your downloaded preview.`
    );
  };

  const handleAddWallToCart = async () => {
    if (!pricing.isValid) return;
    const id = await saveAndCreateEnquiry('cart');
    const breakdown: Record<string, string> = {
      'Design ID': id,
      frameCount: String(pricing.frameCount),
      large13x19Count: String(
        frames.filter((f) => f.sizeLabel.includes('13×19') || f.sizeLabel.includes('13x19')).length
      ),
    };
    pricing.groupedSummary.forEach((g, idx) => {
      breakdown[`Group ${idx + 1}`] = `${g.qty}× ${g.label}`;
    });

    addItem(
      {
        id,
        title: `Make Your Wall Custom Set (${pricing.frameCount} Frames)`,
        slug: `make-your-wall?design=${id}`,
        category: 'Make Your Wall Studio',
        subcategory: `${pricing.frameCount} Frames Custom Arrangement`,
        tags: ['Make Your Wall', id],
        image: frames[0]?.artworkImage || FALLBACK_ARTWORK,
        description: buildDesignSummaryText(id),
        paperQuality: '300 GSM Prints • Custom Framed Wall Set',
        rating: 5.0,
        reviews: 42,
      },
      `${pricing.frameCount} Frames Wall Design`,
      true,
      'Custom Multi-Finish',
      1,
      pricing.estimatedTotal,
      `Design ${id}`,
      breakdown
    );
    setAddedToBag(true);
    setTimeout(() => setAddedToBag(false), 2400);
  };

  const filteredLibrary = useMemo(() => {
    const q = artSearch.trim().toLowerCase();
    return artworkLibrary
      .filter((a) => {
        if (artCategoryFilter !== 'All' && a.category !== artCategoryFilter) return false;
        if (q && !a.title.toLowerCase().includes(q) && !a.category.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .slice(0, 60);
  }, [artworkLibrary, artCategoryFilter, artSearch]);

  return (
    <div className="bg-[#FFFFFF] text-[#171717] min-h-screen">
      {/* Top Studio Bar */}
      <div className="bg-[#F5F3EF] border-b border-[#E9E5DF] py-5">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B69A78]">
              Interactive Wall Design Studio
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#171717]">
              Make Your Wall
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form onSubmit={handleResumeDesign} className="flex items-center gap-1.5">
              <input
                type="text"
                value={resumeInput}
                onChange={(e) => setResumeInput(e.target.value)}
                placeholder="Design ID (WLR-WALL-...)"
                className="px-3 py-1.5 bg-white border border-[#E9E5DF] rounded-[2px] text-xs w-44 focus:outline-none focus:border-[#171717]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-white border border-[#E9E5DF] hover:border-[#171717] text-xs font-medium rounded-[2px]"
              >
                Load
              </button>
            </form>

            <div className="px-4 py-1.5 bg-[#171717] text-white rounded-[2px] text-xs flex items-center gap-2">
              <span className="text-[#D4D4D4]">{pricing.frameCount} Frames</span>
              <span className="font-semibold text-sm tabular-nums">
                ₹{pricing.estimatedTotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
        {(resumeStatus || statusBanner) && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mt-3">
            <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-[2px]">
              {resumeStatus || statusBanner}
            </p>
          </div>
        )}
      </div>

      {/* Main Studio Grid */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
          {/* LEFT 8 COLS: Interactive Wall Canvas + Background & Layout Controls */}
          <div className="xl:col-span-8 space-y-5">
            {/* Canvas Quick Toolbar */}
            <div className="bg-[#FAF9F6] border border-[#E9E5DF] rounded-[2px] p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleAddFrame}
                  className="px-3 py-1.5 bg-[#171717] text-white font-medium rounded-[2px] inline-flex items-center gap-1"
                >
                  <Plus size={13} /> Add Frame
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={history.length === 0}
                  className="p-1.5 bg-white border border-[#E9E5DF] rounded-[2px] disabled:opacity-40"
                  title="Undo"
                >
                  <Undo2 size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={future.length === 0}
                  className="p-1.5 bg-white border border-[#E9E5DF] rounded-[2px] disabled:opacity-40"
                  title="Redo"
                >
                  <Redo2 size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleAlignFrames('x')}
                  className="p-1.5 bg-white border border-[#E9E5DF] rounded-[2px]"
                  title="Align Vertically Center"
                >
                  <AlignHorizontalJustifyCenter size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleAlignFrames('y')}
                  className="p-1.5 bg-white border border-[#E9E5DF] rounded-[2px]"
                  title="Align Horizontally Row"
                >
                  <AlignVerticalJustifyCenter size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleAlignFrames('distribute')}
                  className="px-2.5 py-1.5 bg-white border border-[#E9E5DF] rounded-[2px] text-[11px]"
                >
                  Even Space
                </button>
                <button
                  type="button"
                  onClick={() => setShowGrid(!showGrid)}
                  className={`p-1.5 border rounded-[2px] ${showGrid ? 'bg-[#171717] text-white border-[#171717]' : 'bg-white border-[#E9E5DF]'
                    }`}
                  title="Toggle Guide Grid"
                >
                  <Grid size={14} />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIds(
                      selectedIds.length === frames.length ? [] : frames.map((f) => f.id)
                    )
                  }
                  className="px-2.5 py-1 bg-white border border-[#E9E5DF] rounded-[2px] text-[11px]"
                >
                  {selectedIds.length === frames.length ? 'Unselect All' : 'Select All'}
                </button>
                <button
                  type="button"
                  onClick={() => setCanvasZoom((z) => Math.max(75, z - 10))}
                  className="p-1.5 bg-white border border-[#E9E5DF] rounded-[2px]"
                >
                  <ZoomOut size={13} />
                </button>
                <span className="text-[11px] font-medium w-10 text-center tabular-nums">
                  {canvasZoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setCanvasZoom((z) => Math.min(130, z + 10))}
                  className="p-1.5 bg-white border border-[#E9E5DF] rounded-[2px]"
                >
                  <ZoomIn size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => commitFrames(buildInitialFrames(products, artworkLibrary))}
                  className="p-1.5 bg-white border border-[#E9E5DF] rounded-[2px] text-rose-600"
                  title="Reset Layout"
                >
                  <RotateCcw size={13} />
                </button>
              </div>
            </div>

            {/* Interactive Room Wall Canvas */}
            <div className="border border-[#E9E5DF] rounded-[2px] bg-[#EAE6DF] overflow-hidden flex items-center justify-center p-2 sm:p-4">
              <div
                ref={canvasRef}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onClick={() => setSelectedIds([])}
                style={{
                  transform: `scale(${canvasZoom / 100})`,
                  backgroundColor: background.solidColorHex,
                }}
                className="relative w-full aspect-[16/10] overflow-hidden select-none touch-none shadow-inner transition-transform duration-150"
              >
                {/* Room Background Layer */}
                {background.imageUrl && (
                  <img
                    src={background.imageUrl}
                    alt="Room Wall"
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{
                      transform: `scale(${(background.zoomPct || 100) / 100})`,
                      objectPosition: `${background.panXPct}% ${background.panYPct}%`,
                    }}
                  />
                )}

                {showGrid && (
                  <div
                    className="absolute inset-0 pointer-events-none opacity-25"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, #171717 1px, transparent 1px), linear-gradient(to bottom, #171717 1px, transparent 1px)',
                      backgroundSize: '8% 10%',
                    }}
                  />
                )}

                {/* Interactive Attached Frames */}
                {[...frames]
                  .sort((a, b) => a.zIndex - b.zIndex)
                  .map((frame) => {
                    const isSelected = selectedIds.includes(frame.id);
                    const frameNumber = frames.findIndex((f) => f.id === frame.id) + 1;
                    const widthPct =
                      getRelativeCanvasWidthPct(frame.sizeLabel) * frame.scaleMultiplier;
                    const colorObj =
                      rules.frameColors.find((c) => c.id === frame.colorId) ||
                      rules.frameColors[0];

                    return (
                      <BeveledFrameShell
                        key={frame.id}
                        finish={colorObj?.name || colorObj?.id || 'black'}
                        thicknessPx={frame.sizeLabel === '13×19' ? 10 : 7}
                        showGlassReflection={true}
                        showWallShadow={false}
                        onPointerDown={(e) => handlePointerDown(e, frame)}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          position: 'absolute',
                          left: `${frame.xPct}%`,
                          top: `${frame.yPct}%`,
                          width: `${widthPct}%`,
                          aspectRatio: String(frame.aspectRatio),
                          transform: `translate(-50%, -50%) rotate(${frame.rotationDeg}deg)`,
                          zIndex: isSelected ? frame.zIndex + 20 : frame.zIndex,
                          boxShadow: isSelected
                            ? '0 20px 38px -8px rgba(37,99,235,0.32), 0 0 0 3px #2563EB'
                            : '0 16px 32px -10px rgba(23,23,23,0.42), 0 4px 10px rgba(23,23,23,0.2)',
                        }}
                        className={`cursor-grab active:cursor-grabbing transition-all ${isSelected ? 'ring-4 ring-blue-500/25' : 'hover:ring-2 hover:ring-[#171717]/30'
                          }`}
                        contentClassName="bg-[#ECE7DF] flex items-center justify-center"
                        overlayExtras={
                          isSelected ? (
                            <>
                              {/* Studio Selection Tag + 4 Corner Handles */}
                              <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-blue-600 text-white text-[9px] font-bold uppercase tracking-wider rounded-[2px] shadow-md whitespace-nowrap pointer-events-none z-20">
                                Selected • Frame #{frameNumber}
                              </span>
                              <span className="absolute -top-1.5 -left-1.5 w-2.5 h-2.5 bg-white border-2 border-blue-600 rounded-[1px] pointer-events-none z-20" />
                              <span className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 bg-white border-2 border-blue-600 rounded-[1px] pointer-events-none z-20" />
                              <span className="absolute -bottom-1.5 -left-1.5 w-2.5 h-2.5 bg-white border-2 border-blue-600 rounded-[1px] pointer-events-none z-20" />
                              <span className="absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 bg-white border-2 border-blue-600 rounded-[1px] pointer-events-none z-20" />
                            </>
                          ) : undefined
                        }
                      >
                        {frame.withPoster && frame.artworkImage ? (
                          <img
                            src={frame.artworkImage}
                            alt={frame.artworkTitle}
                            draggable={false}
                            className="w-full h-full object-cover pointer-events-none"
                          />
                        ) : (
                          <span className="text-[9px] uppercase tracking-wider text-[#777777] text-center px-1">
                            {frame.sizeLabel}
                          </span>
                        )}
                      </BeveledFrameShell>
                    );
                  })}
              </div>
            </div>

            {/* Wall Backgrounds & Auto-Layout Presets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Background Picker & Photo Upload */}
              <div className="bg-[#FAF9F6] border border-[#E9E5DF] rounded-[2px] p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                    Wall Background (Color &amp; Images)
                  </span>
                  <label className="px-2.5 py-1 bg-[#171717] text-white text-[11px] font-medium rounded-[2px] cursor-pointer inline-flex items-center gap-1">
                    <Upload size={11} /> Upload Room
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadImageFile(e, 'background')}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Full Paint Color Swatches + Unlimited Custom Color Picker */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#555555]">
                    <span className="font-medium text-[#171717] inline-flex items-center gap-1">
                      <Palette size={12} /> Wall Paint Colors
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#171717] cursor-pointer bg-white border border-[#E9E5DF] hover:border-[#171717] px-2 py-0.5 rounded-[2px]">
                      <span>Custom Color</span>
                      <input
                        type="color"
                        value={background.solidColorHex || '#FFFFFF'}
                        onChange={(e) =>
                          setBackground({
                            ...background,
                            templateId: 'custom-color',
                            imageUrl: '',
                            solidColorHex: e.target.value,
                            zoomPct: 100,
                          })
                        }
                        className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                        title="Pick any custom wall color"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-8 gap-1.5">
                    {WALL_PAINT_COLORS.map((col) => {
                      const active =
                        !background.imageUrl &&
                        background.solidColorHex?.toUpperCase() === col.hex.toUpperCase();
                      return (
                        <button
                          key={col.hex}
                          type="button"
                          title={col.name}
                          onClick={() =>
                            setBackground({
                              ...background,
                              templateId: col.hex === '#FFFFFF' ? 'solid-white' : `color-${col.hex}`,
                              imageUrl: '',
                              solidColorHex: col.hex,
                              zoomPct: 100,
                            })
                          }
                          style={{ backgroundColor: col.hex }}
                          className={`h-6 w-full rounded-[2px] border transition-transform ${active
                            ? 'border-[#171717] ring-2 ring-[#171717] ring-offset-1 scale-105'
                            : 'border-[#D8D3CA] hover:scale-105'
                            }`}
                          aria-label={col.name}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Room Mockup Images + Clean White Wall Reset */}
                <div className="space-y-1.5 pt-1 border-t border-[#E9E5DF]">
                  <span className="text-[11px] font-medium text-[#171717] block">
                    Room &amp; Wall Images
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setBackground({
                          ...background,
                          templateId: 'solid-white',
                          imageUrl: '',
                          solidColorHex: '#FFFFFF',
                          zoomPct: 100,
                        })
                      }
                      className={`aspect-[16/10] border rounded-[2px] overflow-hidden relative bg-white ${!background.imageUrl && background.solidColorHex === '#FFFFFF'
                        ? 'border-[#171717] ring-1 ring-[#171717]'
                        : 'border-[#E9E5DF]'
                        }`}
                      title="Clean White Wall"
                    >
                      <div className="w-full h-full bg-white flex items-center justify-center text-[9px] font-semibold text-[#171717]">
                        White Wall
                      </div>
                    </button>

                    {rules.roomTemplates
                      .filter((r) => r.active && Boolean(r.imageUrl))
                      .map((room) => (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() =>
                            setBackground({
                              ...background,
                              templateId: room.id,
                              imageUrl: room.imageUrl,
                              zoomPct: 100,
                            })
                          }
                          className={`aspect-[16/10] border rounded-[2px] overflow-hidden relative ${background.imageUrl === room.imageUrl
                            ? 'border-[#171717] ring-1 ring-[#171717]'
                            : 'border-[#E9E5DF]'
                            }`}
                          title={room.name}
                        >
                          <img
                            src={room.imageUrl}
                            alt={room.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                  </div>
                </div>

                {background.imageUrl && (
                  <div className="grid grid-cols-3 gap-2 pt-1 text-[10px] text-[#777777]">
                    <div>
                      Crop Zoom ({background.zoomPct}%)
                      <input
                        type="range"
                        min={100}
                        max={160}
                        value={background.zoomPct}
                        onChange={(e) =>
                          setBackground({ ...background, zoomPct: Number(e.target.value) })
                        }
                        className="w-full accent-[#171717]"
                      />
                    </div>
                    <div>
                      Pan X
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={background.panXPct}
                        onChange={(e) =>
                          setBackground({ ...background, panXPct: Number(e.target.value) })
                        }
                        className="w-full accent-[#171717]"
                      />
                    </div>
                    <div>
                      Pan Y
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={background.panYPct}
                        onChange={(e) =>
                          setBackground({ ...background, panYPct: Number(e.target.value) })
                        }
                        className="w-full accent-[#171717]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Automatic Layout Presets & Spacing */}
              <div className="bg-[#FAF9F6] border border-[#E9E5DF] rounded-[2px] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                    Auto Layout Templates
                  </span>
                  <div className="flex items-center gap-2 text-[10px] text-[#777777]">
                    <span>Spacing</span>
                    <input
                      type="range"
                      min={0}
                      max={12}
                      value={spacingPx}
                      onChange={(e) => setSpacingPx(Number(e.target.value))}
                      className="w-16 accent-[#171717]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {rules.layoutTemplates.slice(0, 4).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleApplyLayoutPreset(tpl)}
                      className="p-2 bg-white border border-[#E9E5DF] hover:border-[#171717] rounded-[2px] text-left transition-colors"
                    >
                      <p className="text-xs font-medium text-[#171717] truncate">{tpl.name}</p>
                      <p className="text-[10px] text-[#777777] truncate">{tpl.slots.length} Frames</p>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowLayoutModal(true)}
                  className="w-full py-2.5 px-3 bg-[#171717] hover:bg-black text-white text-xs font-medium uppercase tracking-[0.14em] rounded-[2px] flex items-center justify-center gap-2 transition-colors"
                >
                  <Grid size={13} />
                  <span>Choose from {rules.layoutTemplates.length} Wall Layouts</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLS: Active Frame Controls + Live Dynamic Pricing + Export & Enquiry */}
          <div className="xl:col-span-4 space-y-5">
            {/* Selected Frame Configurator */}
            {activeFrame && (
              <div className="bg-white border border-[#E9E5DF] rounded-[2px] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-600">
                      Selected: Frame #{frames.findIndex((f) => f.id === activeFrame.id) + 1}
                      {selectedIds.length > 1 ? ` (+${selectedIds.length - 1} more)` : ''}
                    </span>
                    <h2 className="text-sm font-semibold text-[#171717] truncate max-w-[210px]">
                      {activeFrame.sizeLabel} •{' '}
                      {
                        computeWallFrameUnitPrice(activeFrame, products, settings, rules)
                          .colorName
                      }
                    </h2>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleLayerMove(1)}
                      className="p-1.5 border border-[#E9E5DF] rounded-[2px]"
                      title="Bring Forward"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLayerMove(-1)}
                      className="p-1.5 border border-[#E9E5DF] rounded-[2px]"
                      title="Send Backward"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={handleDuplicateSelected}
                      className="p-1.5 border border-[#E9E5DF] rounded-[2px]"
                      title="Duplicate Frame"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteSelected}
                      disabled={frames.length <= rules.minFrames}
                      className="p-1.5 border border-[#E9E5DF] rounded-[2px] text-rose-600 disabled:opacity-40"
                      title="Delete Frame"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Frame Selector Pills (Quick Highlight Switch) */}
                {frames.length > 1 && (
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {frames.map((f, idx) => {
                      const active = selectedIds.includes(f.id);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setSelectedIds([f.id])}
                          className={`px-2.5 py-1 text-[10px] font-semibold rounded-[2px] border transition-colors ${active
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-[#F5F3EF] text-[#555555] border-[#E9E5DF] hover:border-[#171717]'
                            }`}
                        >
                          Frame #{idx + 1}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Size from Central Products */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium uppercase tracking-wider text-[#777777]">
                    Frame Size (Proportional)
                  </label>
                  <select
                    value={activeFrame.productId}
                    onChange={(e) => {
                      const prod = products.find((p) => p.id === e.target.value);
                      if (prod) {
                        updateSelectedFrames({
                          productId: prod.id,
                          sizeLabel: prod.frameSize,
                          dimensionsLabel: prod.dimensions,
                          aspectRatio: parseFrameAspectRatio(prod.frameSize),
                        });
                      }
                    }}
                    className="w-full px-3 py-2 border border-[#E9E5DF] rounded-[2px] text-xs bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.frameSize} ({p.dimensions})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Color Swatches */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium uppercase tracking-wider text-[#777777] block">
                    Frame Colour
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {rules.frameColors
                      .filter((c) => c.active)
                      .map((col) => (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => updateSelectedFrames({ colorId: col.id })}
                          title={`${col.name}${col.surcharge ? ` (+₹${col.surcharge})` : ''}`}
                          className={`w-7 h-7 rounded-full border ${activeFrame.colorId === col.id
                            ? 'ring-2 ring-[#171717] ring-offset-2 border-[#171717]'
                            : 'border-[#D5CFC6]'
                            }`}
                          style={{ backgroundColor: col.hex }}
                        />
                      ))}
                  </div>
                </div>

                {/* Clear Glass & 300 GSM Poster Included */}
                <div className="p-2.5 bg-white border border-[#E9E5DF] rounded-[2px] text-[11px] text-[#555555]">
                  Front Sheet: <strong className="text-[#171717]">Clear Glass</strong> • <strong className="text-[#171717]">300 GSM Poster Included</strong>
                </div>

                {/* Proportional Resize & Rotate */}
                <div className="grid grid-cols-2 gap-3 text-[11px] text-[#777777]">
                  <div>
                    Scale ({Math.round(activeFrame.scaleMultiplier * 100)}%)
                    <input
                      type="range"
                      min={75}
                      max={135}
                      value={Math.round(activeFrame.scaleMultiplier * 100)}
                      onChange={(e) =>
                        updateSelectedFrames({ scaleMultiplier: Number(e.target.value) / 100 })
                      }
                      className="w-full accent-[#171717]"
                    />
                  </div>
                  <div>
                    Rotate ({activeFrame.rotationDeg}°)
                    <input
                      type="range"
                      min={-45}
                      max={45}
                      value={activeFrame.rotationDeg}
                      onChange={(e) =>
                        updateSelectedFrames({ rotationDeg: Number(e.target.value) })
                      }
                      className="w-full accent-[#171717]"
                    />
                  </div>
                </div>

                {/* Upload Photo / Select from Artwork Library */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="py-2.5 px-3 bg-[#F5F3EF] hover:bg-[#EAE4DA] border border-[#E9E5DF] rounded-[2px] cursor-pointer flex items-center justify-center gap-1.5 font-medium">
                    <Upload size={13} />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUploadImageFile(e, 'frame')}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowArtModal(true)}
                    className="py-2.5 px-3 bg-white border border-[#E9E5DF] hover:border-[#171717] rounded-[2px] flex items-center justify-center gap-1.5 font-medium"
                  >
                    <ImageIcon size={13} />
                    <span>Art Library</span>
                  </button>
                </div>
              </div>
            )}

            {/* Live Dynamic Pricing & Order Enquiry Card */}
            <div className="bg-[#FAF9F6] border border-[#171717] rounded-[2px] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E9E5DF] pb-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#171717] flex items-center gap-1.5">
                  <Layers size={14} className="text-[#B69A78]" /> Your Wall Design Price
                </h3>
                {lastDesignId && (
                  <span className="text-[10px] font-semibold bg-[#171717] text-white px-2 py-0.5 rounded-[2px]">
                    {lastDesignId}
                  </span>
                )}
              </div>

              {/* Grouped Live Summary */}
              <div className="space-y-2 text-xs">
                {pricing.groupedSummary.map((g) => (
                  <div key={g.label} className="flex justify-between text-[#171717]">
                    <span>
                      {g.qty} × {g.label}
                    </span>
                    <span className="font-medium tabular-nums">₹{g.total.toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-[#E9E5DF] text-[11px] text-[#777777] bg-white border border-[#E9E5DF] px-2.5 py-1.5 rounded-[2px]">
                  Priced per official WALLORA Set of 3–6 table (300 GSM poster + Clear Glass included).
                </div>
                <div className="pt-1 flex justify-between text-[#777777]">
                  <span>Delivery</span>
                  <span className="font-medium text-[#171717]">
                    ₹150 Haryana / ₹250 Other States
                  </span>
                </div>
                <div className="pt-2 border-t border-[#171717] flex justify-between items-baseline">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Estimated Total
                  </span>
                  <span className="text-2xl font-bold text-[#171717] tabular-nums">
                    ₹{pricing.estimatedTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {!pricing.isValid && pricing.validationReason && (
                <p className="text-xs text-rose-600 font-medium">{pricing.validationReason}</p>
              )}

              {/* Export Preview Buttons */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => handleDownloadPreview('png')}
                  className="py-2 bg-white border border-[#E9E5DF] hover:border-[#171717] rounded-[2px] font-medium inline-flex items-center justify-center gap-1.5"
                >
                  <Download size={13} />
                  <span>{isExporting ? 'Exporting...' : 'Download PNG'}</span>
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => handleDownloadPreview('jpeg')}
                  className="py-2 bg-white border border-[#E9E5DF] hover:border-[#171717] rounded-[2px] font-medium inline-flex items-center justify-center gap-1.5"
                >
                  <Download size={13} />
                  <span>Download JPG</span>
                </button>
              </div>

              {/* Enquiry Contact Details */}
              <div className="space-y-2 pt-2 border-t border-[#E9E5DF] text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Name"
                    className="px-2.5 py-2 bg-white border border-[#E9E5DF] rounded-[2px] focus:outline-none focus:border-[#171717]"
                  />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="WhatsApp Phone"
                    className="px-2.5 py-2 bg-white border border-[#E9E5DF] rounded-[2px] focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <input
                  type="text"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Optional room notes / hanging request"
                  className="w-full px-2.5 py-2 bg-white border border-[#E9E5DF] rounded-[2px] focus:outline-none focus:border-[#171717]"
                />
              </div>

              {/* Actions: Add to Cart, WhatsApp Enquiry, Instagram Enquiry */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={!pricing.isValid}
                  onClick={handleAddWallToCart}
                  className="w-full py-3 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px] inline-flex items-center justify-center gap-2 disabled:opacity-40"
                >
                  {addedToBag ? <Check size={14} /> : <ShoppingBag size={14} />}
                  <span>
                    {addedToBag
                      ? 'Wall Set Added to Bag'
                      : `Order Complete Wall • ₹${pricing.estimatedTotal.toLocaleString('en-IN')}`}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    disabled={!pricing.isValid}
                    onClick={handleWhatsAppEnquiry}
                    className="py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-[2px] inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <MessageCircle size={13} />
                    <span>WhatsApp Enquiry</span>
                  </button>
                  <button
                    type="button"
                    disabled={!pricing.isValid}
                    onClick={handleInstagramEnquiry}
                    className="py-2.5 bg-white border border-[#171717] text-[#171717] hover:bg-[#F5F3EF] font-medium rounded-[2px] inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
                  >
                    <Instagram size={13} />
                    <span>Instagram DM</span>
                  </button>
                </div>
                <p className="text-[10px] text-[#777777] leading-snug">
                  Note: Download PNG above first if you wish to attach the preview image inside WhatsApp or Instagram chat.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wall Layout Presets Modal (12 Architectural Layouts with Miniature Previews) */}
      {showLayoutModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setShowLayoutModal(false)}
        >
          <div
            className="bg-white border border-[#E9E5DF] rounded-[4px] max-w-5xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-[#E9E5DF] flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B69A78]">
                  WALLORA Curated Gallery Templates
                </p>
                <h3 className="text-base sm:text-lg font-semibold text-[#171717]">
                  Choose a Wall Layout ({rules.layoutTemplates.length} Options)
                </h3>
                <p className="text-xs text-[#777777]">
                  Click any layout arrangement below to apply it directly onto your wall.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLayoutModal(false)}
                className="p-1.5 hover:bg-[#F5F3EF] rounded-[2px]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rules.layoutTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    handleApplyLayoutPreset(tpl);
                    setShowLayoutModal(false);
                  }}
                  className="group bg-[#FAF9F6] border border-[#E9E5DF] hover:border-[#171717] rounded-[3px] p-3 text-left transition-all hover:shadow-md flex flex-col gap-3"
                >
                  {/* Miniature Wall Diagram Preview */}
                  <div className="relative w-full aspect-[16/10] bg-white border border-[#E9E5DF] rounded-[2px] overflow-hidden">
                    {tpl.slots.map((slot, idx) => {
                      const wPct = getRelativeCanvasWidthPct(slot.productSizeKey) * (slot.scaleMultiplier || 1);
                      const ar = parseFrameAspectRatio(slot.productSizeKey);
                      return (
                        <BeveledFrameShell
                          key={idx}
                          finish="black"
                          thicknessPx={3}
                          showGlassReflection={false}
                          showWallShadow={false}
                          style={{
                            position: 'absolute',
                            left: `${slot.xPct}%`,
                            top: `${slot.yPct}%`,
                            width: `${wPct}%`,
                            aspectRatio: String(ar),
                            transform: `translate(-50%, -50%) rotate(${slot.rotationDeg || 0}deg)`,
                          }}
                          className="shadow-xs transition-transform group-hover:scale-[1.02]"
                          contentClassName="bg-[#EFECE6] flex items-center justify-center"
                        >
                          <span className="text-[7px] font-semibold text-[#777777]">
                            {slot.productSizeKey}
                          </span>
                        </BeveledFrameShell>
                      );
                    })}
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-semibold text-[#171717] truncate">
                        {tpl.name}
                      </h4>
                      <p className="text-[11px] text-[#777777] line-clamp-1 mt-0.5">
                        {tpl.description}
                      </p>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 bg-white border border-[#E9E5DF] group-hover:bg-[#171717] group-hover:text-white group-hover:border-[#171717] text-[10px] font-semibold rounded-[2px] transition-colors">
                      {tpl.slots.length} Frames
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* WALLORA Artwork Library Modal */}
      {showArtModal && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E9E5DF] rounded-[4px] max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-[#E9E5DF] flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-[#171717]">
                  Select Artwork from WALLORA Library
                </h3>
                <p className="text-xs text-[#777777]">
                  Click any print to place it inside your selected frame.
                </p>
              </div>
              <button type="button" onClick={() => setShowArtModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="p-4 border-b border-[#E9E5DF] flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777]"
                />
                <input
                  type="text"
                  value={artSearch}
                  onChange={(e) => setArtSearch(e.target.value)}
                  placeholder="Search posters..."
                  className="w-full pl-9 pr-3 py-2 border border-[#E9E5DF] rounded-[2px] text-xs"
                />
              </div>
              <select
                value={artCategoryFilter}
                onChange={(e) => setArtCategoryFilter(e.target.value)}
                className="px-3 py-2 border border-[#E9E5DF] rounded-[2px] text-xs bg-white"
              >
                {artworkCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-3 sm:grid-cols-5 gap-3">
              {filteredLibrary.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => {
                    updateSelectedFrames({
                      artworkImage: art.image,
                      artworkTitle: art.title,
                      withPoster: true,
                    });
                    setShowArtModal(false);
                  }}
                  className="group text-left space-y-1"
                >
                  <div className="aspect-[3/4] bg-[#F5F3EF] border border-[#E9E5DF] group-hover:border-[#171717] overflow-hidden rounded-[2px]">
                    <img
                      src={art.image}
                      alt={art.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] font-medium text-[#171717] truncate">{art.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MakeYourWallPage;
