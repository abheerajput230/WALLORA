import React from 'react';
import bezelBlackFrame from '@/assets/size-frames/bezel-black-frame.png';

export type BevelFinishKey = 'black' | 'white' | 'wood' | 'walnut' | 'gold';

export interface RealisticFrameProps {
  imageSrc: string;
  alt?: string;
  frameColor?: 'black' | 'white' | 'wood' | 'gold';
  aspectRatio?: string;
  withMat?: boolean;
  sizeLabel?: string;
  thicknessPx?: number;
  className?: string;
  showGlassReflection?: boolean;
  showWallShadow?: boolean;
}

export const FRAME_STYLES = {
  black: {
    name: 'Classic Gallery Black',
    outerBg: 'linear-gradient(135deg, #2a2a2e 0%, #17171a 52%, #0c0c0e 100%)',
    outerBorder: '#0a0a0c',
    innerBevel:
      'inset 1px 1px 2px rgba(255, 255, 255, 0.16), inset -1px -1px 3px rgba(0, 0, 0, 0.85)',
    shadow:
      '0 22px 44px -10px rgba(0, 0, 0, 0.38), 0 6px 14px -4px rgba(0, 0, 0, 0.24)',
  },
  white: {
    name: 'Studio White',
    outerBg: 'linear-gradient(135deg, #ffffff 0%, #f4f2ee 55%, #e5e2dc 100%)',
    outerBorder: '#d4d0c8',
    innerBevel:
      'inset 1px 1px 2px rgba(255, 255, 255, 0.9), inset -1px -1px 3px rgba(0, 0, 0, 0.14)',
    shadow:
      '0 20px 40px -10px rgba(0, 0, 0, 0.2), 0 5px 12px -4px rgba(0, 0, 0, 0.12)',
  },
  wood: {
    name: 'Natural Teak Wood',
    outerBg: 'linear-gradient(135deg, #c1976b 0%, #9b7047 50%, #7d5632 100%)',
    outerBorder: '#694525',
    innerBevel:
      'inset 1px 1px 2px rgba(255, 235, 210, 0.34), inset -1px -1px 3px rgba(45, 24, 10, 0.5)',
    shadow:
      '0 22px 44px -10px rgba(28, 16, 6, 0.34), 0 6px 14px -4px rgba(28, 16, 6, 0.2)',
  },
  gold: {
    name: 'Brushed Champagne Gold',
    outerBg: 'linear-gradient(135deg, #e5c687 0%, #c8a258 50%, #9f7934 100%)',
    outerBorder: '#846223',
    innerBevel:
      'inset 1px 1px 2px rgba(255, 250, 225, 0.52), inset -1px -1px 3px rgba(60, 40, 10, 0.45)',
    shadow:
      '0 22px 44px -10px rgba(35, 25, 5, 0.34), 0 6px 14px -4px rgba(35, 25, 5, 0.2)',
  },
};

interface BevelGradientPalette {
  top: string;
  left: string;
  right: string;
  bottom: string;
  seamHighlight: string;
  seamShadow: string;
  outerRim: string;
  rabbetShadow: string;
  wallShadow: string;
  baseHex: string;
}

const BEVEL_PALETTES: Record<BevelFinishKey, BevelGradientPalette> = {
  black: {
    top: 'linear-gradient(to bottom, #26262a 0%, #4b4b52 24%, #2d2d32 54%, #101012 80%, #050506 94%, #020203 100%)',
    left: 'linear-gradient(to right, #121215 0%, #2a2a2f 26%, #18181b 58%, #0a0a0c 84%, #030304 100%)',
    right: 'linear-gradient(to left, #222226 0%, #52525a 26%, #313137 56%, #121214 82%, #050506 95%, #020203 100%)',
    bottom: 'linear-gradient(to top, #1f1f23 0%, #45454c 26%, #28282d 56%, #0f0f11 82%, #050506 95%, #020203 100%)',
    seamHighlight: 'rgba(255, 255, 255, 0.24)',
    seamShadow: 'rgba(0, 0, 0, 0.96)',
    outerRim: '#09090b',
    rabbetShadow:
      'inset 0 0 0 1.5px rgba(4, 4, 5, 0.92), inset 2px 2px 6px rgba(0, 0, 0, 0.72)',
    wallShadow:
      '0 22px 42px -10px rgba(0, 0, 0, 0.44), 0 7px 16px -3px rgba(0, 0, 0, 0.26)',
    baseHex: '#141416',
  },
  white: {
    top: 'linear-gradient(to bottom, #fefefe 0%, #ffffff 34%, #f4f2ee 68%, #e2ded7 92%, #cfc9bf 100%)',
    left: 'linear-gradient(to right, #faf9f6 0%, #ffffff 34%, #efece6 68%, #ddd8d0 92%, #c9c3b8 100%)',
    right: 'linear-gradient(to left, #e9e5de 0%, #f8f6f2 34%, #e8e4dc 68%, #d4cec4 92%, #beb8ad 100%)',
    bottom: 'linear-gradient(to top, #dedad2 0%, #f1eee8 36%, #e4e0d8 68%, #cec8be 92%, #b8b2a6 100%)',
    seamHighlight: 'rgba(255, 255, 255, 0.85)',
    seamShadow: 'rgba(130, 124, 114, 0.45)',
    outerRim: '#d5d0c7',
    rabbetShadow:
      'inset 0 0 0 1px rgba(0, 0, 0, 0.22), inset 1.5px 2px 5px rgba(0, 0, 0, 0.24)',
    wallShadow:
      '0 18px 34px -10px rgba(0, 0, 0, 0.22), 0 5px 12px -3px rgba(0, 0, 0, 0.12)',
    baseHex: '#f5f3ef',
  },
  wood: {
    top: 'linear-gradient(to bottom, #c59b70 0%, #d4ad83 32%, #ae8155 66%, #885d36 90%, #644021 100%)',
    left: 'linear-gradient(to right, #bc9165 0%, #cc9f73 34%, #a67a4e 68%, #825731 90%, #5f3c1e 100%)',
    right: 'linear-gradient(to left, #9c7249 0%, #be9469 32%, #976b41 66%, #754c28 90%, #563519 100%)',
    bottom: 'linear-gradient(to top, #8c633b 0%, #b3875b 36%, #8f643c 68%, #6d4725 90%, #4e3016 100%)',
    seamHighlight: 'rgba(255, 232, 200, 0.28)',
    seamShadow: 'rgba(54, 28, 10, 0.68)',
    outerRim: '#6d4929',
    rabbetShadow:
      'inset 0 0 0 1px rgba(36, 18, 6, 0.65), inset 1.5px 2px 5px rgba(30, 14, 4, 0.5)',
    wallShadow:
      '0 20px 38px -10px rgba(28, 16, 6, 0.34), 0 6px 14px -3px rgba(28, 16, 6, 0.2)',
    baseHex: '#a3774c',
  },
  walnut: {
    top: 'linear-gradient(to bottom, #4b3021 0%, #654330 32%, #472c1d 66%, #2f1b10 90%, #1d0f08 100%)',
    left: 'linear-gradient(to right, #432a1c 0%, #5d3c2a 34%, #402719 68%, #2a180e 90%, #1a0d07 100%)',
    right: 'linear-gradient(to left, #351f13 0%, #533524 32%, #382115 66%, #24130a 90%, #170b05 100%)',
    bottom: 'linear-gradient(to top, #2c190f 0%, #4a2e1e 35%, #341e12 68%, #211109 90%, #150904 100%)',
    seamHighlight: 'rgba(240, 200, 170, 0.2)',
    seamShadow: 'rgba(15, 7, 3, 0.85)',
    outerRim: '#24140c',
    rabbetShadow:
      'inset 0 0 0 1px rgba(10, 5, 2, 0.82), inset 1.5px 2px 5px rgba(0, 0, 0, 0.65)',
    wallShadow:
      '0 20px 38px -10px rgba(18, 9, 4, 0.4), 0 6px 14px -3px rgba(18, 9, 4, 0.24)',
    baseHex: '#3e2518',
  },
  gold: {
    top: 'linear-gradient(to bottom, #dfc07f 0%, #f1d89e 32%, #c9a359 64%, #9c7733 90%, #73541c 100%)',
    left: 'linear-gradient(to right, #d6b674 0%, #ead093 34%, #c29c52 66%, #96712e 90%, #6d4f19 100%)',
    right: 'linear-gradient(to left, #b8944b 0%, #dfc280 32%, #b69047 66%, #896626 90%, #644816 100%)',
    bottom: 'linear-gradient(to top, #a6823c 0%, #d3b36f 35%, #ad8740 68%, #815f22 90%, #5c4213 100%)',
    seamHighlight: 'rgba(255, 248, 215, 0.45)',
    seamShadow: 'rgba(72, 50, 14, 0.72)',
    outerRim: '#7f5e21',
    rabbetShadow:
      'inset 0 0 0 1px rgba(55, 38, 10, 0.72), inset 1.5px 2px 5px rgba(45, 30, 8, 0.52)',
    wallShadow:
      '0 20px 38px -10px rgba(35, 25, 5, 0.34), 0 6px 14px -3px rgba(35, 25, 5, 0.2)',
    baseHex: '#c8a258',
  },
};

export function resolveBevelFinish(finish?: string): BevelFinishKey {
  if (!finish) return 'black';
  const normalized = finish.trim().toLowerCase();
  if (normalized === 'white' || normalized.includes('white')) return 'white';
  if (normalized === 'walnut' || normalized.includes('walnut') || normalized.includes('espresso')) {
    return 'walnut';
  }
  if (
    normalized === 'wood' ||
    normalized.includes('oak') ||
    normalized.includes('teak') ||
    normalized.includes('natural')
  ) {
    return 'wood';
  }
  if (normalized === 'gold' || normalized.includes('gold') || normalized.includes('champagne')) {
    return 'gold';
  }
  return 'black';
}

export interface BeveledFrameShellProps {
  children: React.ReactNode;
  finish?: string;
  thicknessPx?: number;
  showGlassReflection?: boolean;
  showWallShadow?: boolean;
  className?: string;
  style?: React.CSSProperties;
  contentClassName?: string;
  contentStyle?: React.CSSProperties;
  overlayExtras?: React.ReactNode;
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

/**
 * Shared photorealistic 45-degree mitered beveled moulding + recessed rabbet + optical Clear Glass sheen.
 */
export const BeveledFrameShell: React.FC<BeveledFrameShellProps> = ({
  children,
  finish = 'black',
  thicknessPx = 14,
  showGlassReflection = true,
  showWallShadow = true,
  className = '',
  style,
  contentClassName = '',
  contentStyle,
  overlayExtras,
  onPointerDown,
  onClick,
}) => {
  const finishKey = resolveBevelFinish(finish);
  const palette = BEVEL_PALETTES[finishKey];
  const t = Math.max(3, thicknessPx);
  const isPhotoBlack = finishKey === 'black';

  return (
    <div
      onPointerDown={onPointerDown}
      onClick={onClick}
      className={`relative select-none ${className}`}
      style={{
        padding: `${t}px`,
        backgroundColor: isPhotoBlack ? '#141414' : palette.baseHex,
        outline: isPhotoBlack ? undefined : `1px solid ${palette.outerRim}`,
        boxShadow: showWallShadow ? palette.wallShadow : undefined,
        ...style,
      }}
    >
      {isPhotoBlack ? (
        /* Actual photorealistic beveled matte-black bezel sliced from studio frame-9x13 */
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            borderStyle: 'solid',
            borderWidth: `${t}px`,
            borderColor: 'transparent',
            borderImageSource: `url(${bezelBlackFrame})`,
            borderImageSlice: '45',
            borderImageRepeat: 'stretch',
          }}
        />
      ) : (
        <>
          {/* 4 Miter-Joined Beveled Frame Bars */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0"
            style={{
              height: `${t}px`,
              background: palette.top,
              clipPath: `polygon(0 0, 100% 0, calc(100% - ${t}px) 100%, ${t}px 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-0"
            style={{
              width: `${t}px`,
              background: palette.left,
              clipPath: `polygon(0 0, 100% ${t}px, 100% calc(100% - ${t}px), 0 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 right-0"
            style={{
              width: `${t}px`,
              background: palette.right,
              clipPath: `polygon(0 ${t}px, 100% 0, 100% 100%, 0 calc(100% - ${t}px))`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0"
            style={{
              height: `${t}px`,
              background: palette.bottom,
              clipPath: `polygon(${t}px 0, calc(100% - ${t}px) 0, 100% 100%, 0 100%)`,
            }}
          />

          {/* Crisp 45-degree Corner Miter Seam Lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0"
            style={{
              width: `${t}px`,
              height: `${t}px`,
              background: `linear-gradient(to bottom right, transparent calc(50% - 0.5px), ${palette.seamHighlight} 50%, ${palette.seamShadow} calc(50% + 0.5px), transparent calc(50% + 1px))`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0"
            style={{
              width: `${t}px`,
              height: `${t}px`,
              background: `linear-gradient(to bottom left, transparent calc(50% - 0.5px), ${palette.seamHighlight} 50%, ${palette.seamShadow} calc(50% + 0.5px), transparent calc(50% + 1px))`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0"
            style={{
              width: `${t}px`,
              height: `${t}px`,
              background: `linear-gradient(to top right, transparent calc(50% - 0.5px), ${palette.seamShadow} 50%, ${palette.seamHighlight} calc(50% + 0.5px), transparent calc(50% + 1px))`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0"
            style={{
              width: `${t}px`,
              height: `${t}px`,
              background: `linear-gradient(to top left, transparent calc(50% - 0.5px), ${palette.seamShadow} 50%, ${palette.seamHighlight} calc(50% + 0.5px), transparent calc(50% + 1px))`,
            }}
          />
        </>
      )}

      {overlayExtras}

      {/* Recessed Rabbet Aperture & Clear Glass Reflection */}
      <div
        className={`relative w-full h-full overflow-hidden ${contentClassName}`}
        style={contentStyle}
      >
        {children}

        {/* Clear Glass Optical Glazing Reflection matching studio frame */}
        {showGlassReflection && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(124deg, rgba(255,255,255,0.17) 0%, rgba(255,255,255,0.09) 37%, rgba(255,255,255,0) 37.6%, rgba(255,255,255,0.02) 82%, rgba(255,255,255,0.08) 100%)',
            }}
          />
        )}

        {/* Inner Moulding Rabbet Drop Shadow over Glass/Art */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ boxShadow: palette.rabbetShadow }}
        />
      </div>
    </div>
  );
};

export const RealisticFrame: React.FC<RealisticFrameProps> = ({
  imageSrc,
  alt = 'Framed Poster',
  frameColor = 'black',
  aspectRatio = 'aspect-[3/4]',
  withMat = false,
  sizeLabel,
  thicknessPx = 14,
  className = '',
  showGlassReflection = true,
  showWallShadow = true,
}) => {
  return (
    <div className={`relative select-none ${className}`}>
      <BeveledFrameShell
        finish={frameColor}
        thicknessPx={thicknessPx}
        showGlassReflection={showGlassReflection}
        showWallShadow={showWallShadow}
        className="w-full h-full transition-all duration-300"
        contentStyle={{
          backgroundColor: withMat ? '#f9f8f4' : '#121212',
          padding: withMat ? '8%' : '0px',
        }}
      >
        <div
          className={`relative overflow-hidden ${aspectRatio} bg-neutral-900`}
          style={{
            boxShadow: withMat ? 'inset 0 0 0 1px rgba(0,0,0,0.08)' : undefined,
          }}
        >
          <img
            src={imageSrc}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-700 ease-out"
          />
        </div>
      </BeveledFrameShell>

      {sizeLabel && (
        <div className="mt-2.5 flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-widest uppercase text-neutral-500">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
            {sizeLabel}
          </span>
        </div>
      )}
    </div>
  );
};

export default RealisticFrame;
