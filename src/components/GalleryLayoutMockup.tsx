import React, { useMemo } from 'react';
import {
  GalleryWallCollection,
  WALLORA_FRAME_SPECS,
  getPlacementDimsCm,
} from '@/data/galleryWallCollections';

interface GalleryLayoutMockupProps {
  collection: GalleryWallCollection;
  finish?: string;
  showDimensionsOverlay?: boolean;
  showRoomSofa?: boolean;
  compact?: boolean;
  className?: string;
}

const FINISH_STYLES: Record<
  string,
  { bg: string; border: string; bevel: string }
> = {
  'Matte Black': {
    bg: 'linear-gradient(135deg, #282828 0%, #141414 100%)',
    border: '#0E0E0E',
    bevel: 'inset 1px 1px 2px rgba(255,255,255,0.16)',
  },
  'Dark Chocolate Walnut': {
    bg: 'linear-gradient(135deg, #4E3121 0%, #2D1B12 100%)',
    border: '#21130C',
    bevel: 'inset 1px 1px 2px rgba(255,255,255,0.2)',
  },
  'Warm Oak': {
    bg: 'linear-gradient(135deg, #B5885B 0%, #8B6037 100%)',
    border: '#6E4A28',
    bevel: 'inset 1px 1px 2px rgba(255,255,255,0.32)',
  },
  'Champagne Gold': {
    bg: 'linear-gradient(135deg, #DEC07D 0%, #B38A3E 100%)',
    border: '#8F6B28',
    bevel: 'inset 1px 1px 2px rgba(255,255,255,0.45)',
  },
};

const WALL_BACKDROPS: Record<GalleryWallCollection['wallTone'], string> = {
  ivory: 'linear-gradient(180deg, #FBF8F3 0%, #F2ECE1 100%)',
  'warm-beige': 'linear-gradient(180deg, #F3ECE0 0%, #E7DDD0 100%)',
  taupe: 'linear-gradient(180deg, #EAE1D5 0%, #DDD1C1 100%)',
  charcoal: 'linear-gradient(180deg, #322B27 0%, #221D1A 100%)',
};

export const GalleryLayoutMockup: React.FC<GalleryLayoutMockupProps> = ({
  collection,
  finish = 'Matte Black',
  showDimensionsOverlay = false,
  showRoomSofa = true,
  compact = false,
  className = '',
}) => {
  const finishStyle = FINISH_STYLES[finish] || FINISH_STYLES['Matte Black'];

  const bounds = useMemo(() => {
    const rects = collection.placements.map((p) => {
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
  }, [collection.placements]);

  return (
    <div
      className={`relative w-full overflow-hidden border border-[#E5DCCD] select-none ${
        compact ? 'aspect-[4/3]' : 'aspect-[16/11]'
      } ${className}`}
      style={{ background: WALL_BACKDROPS[collection.wallTone] }}
    >
      {/* Subtle architectural wall light */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            collection.wallTone === 'charcoal'
              ? 'radial-gradient(ellipse at 50% 25%, rgba(255,244,218,0.14) 0%, transparent 70%)'
              : 'radial-gradient(ellipse at 50% 20%, rgba(255,255,255,0.55) 0%, transparent 72%)',
        }}
      />

      {/* Centered true-proportion gallery wall grid */}
      <div
        className={`relative w-full h-full flex items-center justify-center ${
          showRoomSofa ? (compact ? 'pb-8 pt-4 px-5' : 'pb-14 pt-8 px-8') : 'p-6'
        }`}
      >
        <div
          className="relative max-w-full max-h-full"
          style={{
            aspectRatio: `${bounds.totalW} / ${bounds.totalH}`,
            width: bounds.aspectRatio >= 1.25 ? '88%' : undefined,
            height: bounds.aspectRatio < 1.25 ? '86%' : undefined,
            maxHeight: '100%',
            maxWidth: '100%',
          }}
        >
          {bounds.rects.map((item) => {
            const spec = WALLORA_FRAME_SPECS[item.tier];
            return (
              <div
                key={item.slotNumber}
                className="absolute transition-transform duration-300"
                style={{
                  left: `${item.leftPct}%`,
                  top: `${item.topPct}%`,
                  width: `${item.widthPct}%`,
                  height: `${item.heightPct}%`,
                  padding: compact ? '3px' : '5px',
                  background: finishStyle.bg,
                  border: `1px solid ${finishStyle.border}`,
                  boxShadow: `${finishStyle.bevel}, 4px 10px 18px -4px rgba(20, 12, 6, 0.28)`,
                }}
              >
                {/* Passe-partout inner mat */}
                <div
                  className="w-full h-full bg-[#FBF9F5] overflow-hidden relative"
                  style={{
                    padding: compact ? '4px' : '7px',
                    boxShadow: 'inset 1px 1px 3px rgba(0,0,0,0.28)',
                  }}
                >
                  <div className="w-full h-full overflow-hidden bg-neutral-200 relative">
                    <img
                      src={item.artworkImage}
                      alt={`${collection.name} frame ${item.slotNumber}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, transparent 45%)',
                      }}
                    />
                  </div>

                  {showDimensionsOverlay && (
                    <div className="absolute inset-0 bg-[#2A1810]/85 text-[#FAF7F2] flex flex-col items-center justify-center text-center p-1">
                      <span className="text-[10px] font-bold tracking-wider uppercase text-[#DFB871]">
                        {spec.name}
                      </span>
                      <span className="text-[9px] font-medium mt-0.5">
                        {spec.outerDimensions}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle architectural baseboard & sideboard trim */}
      {showRoomSofa && (
        <div className="absolute bottom-0 inset-x-0 pointer-events-none">
          <div
            className={`w-full border-t ${
              collection.wallTone === 'charcoal'
                ? 'h-3 bg-[#191411] border-white/10'
                : 'h-3 bg-[#E3D8C8] border-black/10'
            }`}
          />
          <div
            className={`mx-auto ${compact ? 'w-3/5 h-3.5' : 'w-1/2 h-5'} ${
              collection.wallTone === 'charcoal' ? 'bg-[#3A281D]' : 'bg-[#6F5340]'
            } shadow-inner border-t border-white/15`}
          />
        </div>
      )}
    </div>
  );
};

export default GalleryLayoutMockup;
