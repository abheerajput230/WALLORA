import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BeveledFrameShell } from '@/components/RealisticFrame';
import {
  GalleryWallCollection,
  GalleryFramePlacement,
  WALLORA_FRAME_SPECS,
  getPlacementDimsCm,
} from '@/data/galleryWallCollections';

interface GalleryLayoutMockupProps {
  collection: GalleryWallCollection;
  placementsOverride?: GalleryFramePlacement[];
  onSlotClick?: (slotNumber: number) => void;
  finish?: string;
  showDimensionsOverlay?: boolean;
  showRoomSofa?: boolean;
  compact?: boolean;
  className?: string;
}

const FINISH_LABEL_FROM_SLOT: Record<string, string> = {
  black: 'Matte Black',
  white: 'Studio White',
};

function resolveSlotFinish(selectedFinish: string, slotColor?: string): string {
  if (selectedFinish === 'Curated Mix') {
    return slotColor === 'white' ? 'Studio White' : 'Matte Black';
  }
  return selectedFinish === 'Studio White' ? 'Studio White' : 'Matte Black';
}

const WALL_BACKDROPS: Record<GalleryWallCollection['wallTone'], string> = {
  ivory: 'linear-gradient(180deg, #FFFFFF 0%, #F4EFE6 100%)',
  'warm-white': 'linear-gradient(180deg, #FAF8F4 0%, #EFEAE0 100%)',
  'warm-beige': 'linear-gradient(180deg, #F3ECE0 0%, #E5DAC9 100%)',
  'soft-grey': 'linear-gradient(180deg, #E3E5E7 0%, #CFD3D7 100%)',
  taupe: 'linear-gradient(180deg, #EAE1D5 0%, #DAD0C2 100%)',
  charcoal: 'linear-gradient(180deg, #322B27 0%, #221D1A 100%)',
};

export const GalleryLayoutMockup: React.FC<GalleryLayoutMockupProps> = ({
  collection,
  placementsOverride,
  onSlotClick,
  finish = 'Curated Mix',
  showDimensionsOverlay = false,
  showRoomSofa = true,
  compact = false,
  className = '',
}) => {
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const [stageWidthPx, setStageWidthPx] = useState<number>(compact ? 320 : 620);
  const [readySlots, setReadySlots] = useState<Record<string, boolean>>({});

  // Reset image readiness tracking cleanly when collection changes
  useEffect(() => {
    setReadySlots({});
  }, [collection.id]);

  // Observe true stage pixel width to scale frame moulding border & mat proportionally
  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateWidth = () => {
      const w = el.clientWidth;
      if (w > 0) setStageWidthPx(w);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const activePlacements =
    placementsOverride && placementsOverride.length > 0
      ? placementsOverride
      : collection.placements;

  const bounds = useMemo(() => {
    const rects = activePlacements.map((p) => {
      const dims = getPlacementDimsCm(p);
      return {
        ...p,
        w: dims.w,
        h: dims.h,
      };
    });
    const minX = Math.min(...rects.map((r) => r.xCm));
    const minY = Math.min(...rects.map((r) => r.yCm));
    const maxX = Math.max(...rects.map((r) => r.xCm + r.w));
    const maxY = Math.max(...rects.map((r) => r.yCm + r.h));

    const totalW = Math.max(1, maxX - minX);
    const totalH = Math.max(1, maxY - minY);

    return {
      rects: rects.map((r) => ({
        ...r,
        leftPct: ((r.xCm - minX) / totalW) * 100,
        topPct: ((r.yCm - minY) / totalH) * 100,
        widthPct: (r.w / totalW) * 100,
        heightPct: (r.h / totalH) * 100,
      })),
      totalW,
      totalH,
      aspectRatio: totalW / totalH,
    };
  }, [activePlacements]);

  // Proportional bezel moulding & archival mat calculated from true cm scale
  const pxPerCm = stageWidthPx / bounds.totalW;
  const frameBorderPx = Math.max(2, Math.min(11, Math.round(pxPerCm * 1.45)));
  const matPaddingPx = Math.max(1, Math.min(6, Math.round(pxPerCm * 0.55)));

  const loadedCount = bounds.rects.reduce(
    (acc, r) =>
      acc + (readySlots[`${collection.id}-${r.slotNumber}-${r.artworkImage}`] ? 1 : 0),
    0
  );
  const allLoaded = loadedCount >= bounds.rects.length;

  const markSlotReady = (slotNumber: number, artworkImage: string) => {
    const key = `${collection.id}-${slotNumber}-${artworkImage}`;
    setReadySlots((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  return (
    <div
      className={`relative w-full overflow-hidden border border-[#E5E5E5] select-none ${
        compact ? 'aspect-[4/3]' : 'aspect-[16/11]'
      } ${className}`}
      style={{ background: WALL_BACKDROPS[collection.wallTone] }}
    >
      {/* Subtle architectural wall light & natural window/gallery spotlight */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            collection.wallTone === 'charcoal'
              ? 'radial-gradient(ellipse at 50% 18%, rgba(255,244,218,0.16) 0%, transparent 68%), linear-gradient(125deg, rgba(255,255,255,0.06) 0%, transparent 45%)'
              : 'radial-gradient(ellipse at 50% 16%, rgba(255,255,255,0.62) 0%, transparent 72%), linear-gradient(120deg, rgba(255,251,242,0.4) 0%, transparent 48%)',
        }}
      />

      {/* Exact container-query stage so bounds.aspectRatio never squashes or clips */}
      <div
        className={`absolute inset-x-0 top-0 flex items-center justify-center ${
          showRoomSofa
            ? compact
              ? 'bottom-8 pt-3 px-4'
              : 'bottom-14 pt-6 px-8'
            : 'bottom-0 p-5'
        }`}
      >
        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{ containerType: 'size' }}
        >
          <div
            ref={stageContainerRef}
            className="relative transition-opacity duration-300"
            style={{
              width: `min(100cqw, calc(100cqh * ${bounds.aspectRatio}))`,
              height: `min(100cqh, calc(100cqw / ${bounds.aspectRatio}))`,
            }}
          >
            {bounds.rects.map((item) => {
              const spec = WALLORA_FRAME_SPECS[item.tier];
              const slotFinish = resolveSlotFinish(finish, item.frameColor);
              const slotKey = `${collection.id}-${item.slotNumber}`;
              const isSlotReady = Boolean(
                readySlots[`${collection.id}-${item.slotNumber}-${item.artworkImage}`]
              );

              return (
                <BeveledFrameShell
                  key={slotKey}
                  finish={slotFinish}
                  thicknessPx={frameBorderPx}
                  showGlassReflection={true}
                  showWallShadow={true}
                  onClick={
                    onSlotClick
                      ? (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onSlotClick(item.slotNumber);
                        }
                      : undefined
                  }
                  className={`transition-transform duration-300 ${
                    onSlotClick
                      ? 'cursor-pointer hover:scale-[1.03] hover:z-20'
                      : ''
                  }`}
                  style={{
                    position: 'absolute',
                    left: `${item.leftPct}%`,
                    top: `${item.topPct}%`,
                    width: `${item.widthPct}%`,
                    height: `${item.heightPct}%`,
                    boxSizing: 'border-box',
                  }}
                  contentStyle={{
                    backgroundColor: '#FAF9F6',
                    padding: `${matPaddingPx}px`,
                    boxSizing: 'border-box',
                  }}
                >
                  {/* Separate Inner Opening Viewport strictly inside frame borders */}
                  <div
                    data-frame-inner={item.slotNumber}
                    title={
                      onSlotClick
                        ? `Click to change poster in Frame #${item.slotNumber}`
                        : item.artworkTitle
                    }
                    className="frame-inner group/slot w-full h-full overflow-hidden bg-white relative flex items-center justify-center"
                    style={{
                      boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.08)',
                    }}
                  >
                    <img
                      key={item.artworkImage}
                      src={item.artworkImage}
                      alt={
                        item.artworkTitle
                          ? `${item.artworkTitle} — ${collection.name} frame ${item.slotNumber}`
                          : `${collection.name} frame ${item.slotNumber}`
                      }
                      loading={compact ? 'lazy' : 'eager'}
                      decoding="async"
                      ref={(node) => {
                        if (node && node.complete && node.naturalWidth > 0 && !isSlotReady) {
                          markSlotReady(item.slotNumber, item.artworkImage);
                        }
                      }}
                      onLoad={() => markSlotReady(item.slotNumber, item.artworkImage)}
                      onError={() => markSlotReady(item.slotNumber, item.artworkImage)}
                      className={`poster-image w-full h-full object-contain block transition-opacity duration-300 ${
                        allLoaded || isSlotReady ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    {onSlotClick && !showDimensionsOverlay && (
                      <div className="pointer-events-none opacity-0 group-hover/slot:opacity-100 transition-opacity absolute inset-x-0 bottom-0 bg-[#171717]/80 text-white text-[9px] font-semibold uppercase tracking-wider text-center py-1">
                        Change Poster
                      </div>
                    )}

                    {!allLoaded && !isSlotReady && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[#EFECE6] animate-pulse"
                      />
                    )}

                    {showDimensionsOverlay && (
                      <div className="absolute inset-0 bg-[#0A0A0A]/85 text-[#FFFFFF] flex flex-col items-center justify-center text-center p-1">
                        <span className="text-[9px] sm:text-[10px] font-bold tracking-wider uppercase text-white leading-tight">
                          #{item.slotNumber} · {spec.name}
                        </span>
                        <span className="text-[8px] sm:text-[9px] font-medium mt-0.5">
                          {spec.outerDimensions}
                        </span>
                      </div>
                    )}
                  </div>
                </BeveledFrameShell>
              );
            })}
          </div>
        </div>
      </div>

      {/* Subtle architectural baseboard & room furniture silhouette */}
      {showRoomSofa && collection.furnitureMood !== 'none' && (
        <div className="absolute bottom-0 inset-x-0 pointer-events-none">
          <div
            className={`w-full border-t ${
              collection.wallTone === 'charcoal'
                ? 'h-2.5 bg-[#191411] border-white/10'
                : 'h-2.5 bg-[#E3D8C8] border-black/10'
            }`}
          />
          {collection.furnitureMood === 'sofa' ? (
            <div
              className={`mx-auto rounded-t-md ${
                compact ? 'w-3/4 h-4' : 'w-2/3 h-6'
              } ${
                collection.wallTone === 'charcoal' ? 'bg-[#3B3835]' : 'bg-[#D8CFC3]'
              } shadow-inner border-t border-black/10`}
            />
          ) : collection.furnitureMood === 'desk' ? (
            <div
              className={`mx-auto ${compact ? 'w-3/5 h-3.5' : 'w-1/2 h-5'} ${
                collection.wallTone === 'charcoal' ? 'bg-[#2C2018]' : 'bg-[#5E4534]'
              } shadow-inner border-t border-white/15`}
            />
          ) : collection.furnitureMood === 'bench' ? (
            <div
              className={`mx-auto rounded-t-sm ${
                compact ? 'w-3/5 h-3.5' : 'w-1/2 h-5'
              } bg-[#8C4D27] shadow-inner border-t border-white/20`}
            />
          ) : (
            <div
              className={`mx-auto ${compact ? 'w-3/5 h-3.5' : 'w-1/2 h-5'} ${
                collection.wallTone === 'charcoal' ? 'bg-[#3A281D]' : 'bg-[#6F5340]'
              } shadow-inner border-t border-white/15`}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default GalleryLayoutMockup;
