import React from 'react';
import { getFrameDesignById } from '@/data/frameDesigns';
import { BeveledFrameShell } from '@/components/RealisticFrame';

interface FrameAssetMockupProps {
  designId?: string;
  imageSrc: string;
  alt?: string;
  orientation?: 'portrait' | 'landscape';
  showGlassReflection?: boolean;
  thicknessPx?: number;
  className?: string;
}

/**
 * Renders customer artwork / raw posters inside authentic 45-degree mitered
 * beveled satin-black Clear Glass frames, or white-pati editorial mat frames.
 */
export const FrameAssetMockup: React.FC<FrameAssetMockupProps> = ({
  designId = 'classic-borderless',
  imageSrc,
  alt = 'WALLORA Framed Print',
  orientation = 'portrait',
  showGlassReflection = true,
  thicknessPx = 12,
  className = '',
}) => {
  const design = getFrameDesignById(designId);
  const { left, right, top, bottom } = design.aperturePct;

  // Borderless frames across the site use the signature 45-deg mitered beveled black frame + Clear Glass
  if (!design.hasWhitePati) {
    return (
      <div
        className={`relative select-none ${
          orientation === 'landscape' ? 'aspect-[13/9]' : 'aspect-[9/13]'
        } ${className}`}
      >
        <BeveledFrameShell
          finish="black"
          thicknessPx={thicknessPx}
          showGlassReflection={showGlassReflection}
          showWallShadow={true}
          className="w-full h-full"
          contentClassName="bg-[#121212]"
        >
          <img
            src={imageSrc}
            alt={alt}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </BeveledFrameShell>
      </div>
    );
  }

  // White Pati matte gallery frames preserve bevel moulding + inner passe-partout mat
  const matPadding = design.id === 'white-pati-museum' ? '11%' : '7%';
  const frameImg = design.image;

  return (
    <div
      className={`relative select-none overflow-hidden ${
        orientation === 'landscape' ? 'aspect-[13/9]' : 'aspect-[9/13]'
      } ${className}`}
    >
      {frameImg && orientation === 'portrait' ? (
        <>
          <div
            className="absolute overflow-hidden bg-white"
            style={{
              left: `${left}%`,
              right: `${right}%`,
              top: `${top}%`,
              bottom: `${bottom}%`,
            }}
          >
            <img
              src={imageSrc}
              alt={alt}
              loading="lazy"
              className="w-full h-full object-cover"
            />
            {showGlassReflection && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.0) 45%)',
                }}
              />
            )}
          </div>
          <img
            src={frameImg}
            alt=""
            aria-hidden="true"
            className="relative z-10 w-full h-full object-fill pointer-events-none"
          />
        </>
      ) : (
        <BeveledFrameShell
          finish="black"
          thicknessPx={thicknessPx}
          showGlassReflection={showGlassReflection}
          showWallShadow={true}
          className="w-full h-full"
          contentStyle={{ backgroundColor: '#FFFFFF', padding: matPadding }}
        >
          <img
            src={imageSrc}
            alt={alt}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </BeveledFrameShell>
      )}
    </div>
  );
};

export default FrameAssetMockup;
