import React from 'react';
import { getFrameDesignById, type FrameDesignId } from '@/data/frameDesigns';

interface FrameAssetMockupProps {
  designId?: FrameDesignId;
  imageSrc: string;
  alt?: string;
  orientation?: 'portrait' | 'landscape';
  showGlassReflection?: boolean;
  className?: string;
}

/**
 * Renders artwork cleanly inside any of the 4 WALLORA authentic PNG frame designs
 * (`Black Frame PNG 2.png`, `Group 454.png`, `Group 122.png`, `Group 123.png`).
 */
export const FrameAssetMockup: React.FC<FrameAssetMockupProps> = ({
  designId = 'classic-borderless',
  imageSrc,
  alt = 'WALLORA Framed Print',
  orientation = 'portrait',
  showGlassReflection = false,
  className = '',
}) => {
  const design = getFrameDesignById(designId);
  const { left, right, top, bottom } = design.aperturePct;

  // Swap edge insets cleanly when rendering landscape orientation (PNG rotated -90deg)
  const insetStyle: React.CSSProperties =
    orientation === 'landscape'
      ? {
          left: `${top}%`,
          right: `${bottom}%`,
          top: `${right}%`,
          bottom: `${left}%`,
        }
      : {
          left: `${left}%`,
          right: `${right}%`,
          top: `${top}%`,
          bottom: `${bottom}%`,
        };

  return (
    <div
      className={`relative select-none shadow-[10px_18px_32px_rgba(30,16,8,0.26)] ${className}`}
    >
      {/* Frame PNG (Black moulding + optional White Pati border) */}
      {orientation === 'landscape' ? (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-label={design.name}
          className="w-full h-full pointer-events-none block"
        >
          <g transform="translate(0, 100) rotate(-90)">
            <image
              href={design.image}
              x="0"
              y="0"
              width="100"
              height="100"
              preserveAspectRatio="none"
            />
          </g>
        </svg>
      ) : (
        <img
          src={design.image}
          alt={design.name}
          draggable={false}
          className="w-full h-full object-fill pointer-events-none block"
        />
      )}

      {/* Artwork Window positioned inside exact PNG cutout */}
      <div
        className="absolute overflow-hidden bg-[#FAF7F2]"
        style={{
          ...insetStyle,
          boxShadow: design.hasWhitePati
            ? 'inset 1px 1px 3px rgba(0,0,0,0.32)'
            : 'inset 1px 1px 4px rgba(0,0,0,0.45)',
        }}
      >
        <img
          src={imageSrc}
          alt={alt}
          loading="lazy"
          draggable={false}
          className="w-full h-full object-cover"
        />

        {(showGlassReflection || design.id === 'acrylic-borderless') && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 28%, rgba(255,255,255,0) 52%, transparent 100%)',
            }}
          />
        )}
      </div>
    </div>
  );
};

export default FrameAssetMockup;
