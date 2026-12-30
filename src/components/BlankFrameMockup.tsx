import React from 'react';
import type { FrameMockupFinish } from '@/data/sizeFrameCatalog';

interface BlankFrameMockupProps {
  finish?: FrameMockupFinish;
  aspectClass?: string;
  widthPctClass?: string;
  borderThickness?: '0.75' | '1';
  showBackSpecs?: boolean;
  labelBadge?: string;
}

const FINISH_PALETTE: Record<
  FrameMockupFinish,
  { outer: string; bevel: string; innerLip: string }
> = {
  black: {
    outer: 'linear-gradient(145deg, #242426 0%, #141416 55%, #0B0B0C 100%)',
    bevel: 'rgba(255,255,255,0.08)',
    innerLip: '#090909',
  },
  white: {
    outer: 'linear-gradient(145deg, #FFFFFF 0%, #F4F3EF 60%, #E7E4DC 100%)',
    bevel: 'rgba(0,0,0,0.08)',
    innerLip: '#DAD5CA',
  },
};

export const BlankFrameMockup: React.FC<BlankFrameMockupProps> = ({
  finish = 'black',
  aspectClass = 'aspect-[9/13]',
  widthPctClass = 'w-[60%]',
  borderThickness = '0.75',
  showBackSpecs = false,
  labelBadge,
}) => {
  const palette = FINISH_PALETTE[finish];
  const framePad = borderThickness === '1' ? 'p-[14px] sm:p-[16px]' : 'p-[10px] sm:p-[12px]';

  return (
    <div className="relative w-full h-full bg-[#F3EAE0] overflow-hidden flex items-center justify-center select-none">
      {/* Soft Botanical Studio Backdrop Accents */}
      <svg
        viewBox="0 0 200 200"
        className="absolute -top-6 -left-6 w-36 h-36 text-[#D8C5AF]/45 pointer-events-none"
        fill="currentColor"
      >
        <path d="M20,10 C60,30 80,70 60,110 C40,85 20,55 20,10 Z" />
        <path d="M55,5 C95,20 125,55 110,95 C85,75 65,45 55,5 Z" />
        <path d="M5,45 C40,55 65,90 50,130 C30,105 15,80 5,45 Z" />
      </svg>
      <svg
        viewBox="0 0 200 200"
        className="absolute -bottom-8 -right-6 w-40 h-40 text-[#D8C5AF]/45 pointer-events-none rotate-180"
        fill="currentColor"
      >
        <path d="M20,10 C60,30 80,70 60,110 C40,85 20,55 20,10 Z" />
        <path d="M55,5 C95,20 125,55 110,95 C85,75 65,45 55,5 Z" />
      </svg>

      {/* Frame Body */}
      <div
        className={`relative z-10 ${widthPctClass} ${aspectClass} ${framePad} transition-all duration-300`}
        style={{
          background: palette.outer,
          boxShadow:
            '0 18px 34px -8px rgba(32, 24, 16, 0.28), 0 6px 12px -4px rgba(32, 24, 16, 0.16), inset 0 0 0 1px ' +
            palette.bevel,
        }}
      >
        {/* MDF Kraft Backboard */}
        <div
          className="w-full h-full relative flex flex-col items-center justify-between py-2"
          style={{
            background: 'linear-gradient(160deg, #C7A077 0%, #B78E64 55%, #A67E56 100%)',
            boxShadow: `inset 0 2px 6px rgba(0,0,0,0.28), 0 0 0 1px ${palette.innerLip}`,
          }}
        >
          {/* Top Hanging D-Hook */}
          <div className="w-4 h-3 rounded-b-sm bg-[#1A1A1A] flex items-center justify-center shadow-sm">
            <div className="w-2 h-1.5 border border-[#8E8E8E] rounded-full" />
          </div>

          {showBackSpecs && (
            <div className="px-3 text-center space-y-1">
              <span className="inline-block px-2 py-0.5 bg-white/85 text-[#171717] text-[9px] font-bold uppercase tracking-wider rounded">
                2mm MDF + Steel Hooks
              </span>
              <p className="text-[10px] font-semibold text-[#3C2816]">
                Vertical &amp; Horizontal Hang
              </p>
            </div>
          )}

          {/* Bottom Anchor Hook */}
          <div className="w-4 h-3 rounded-t-sm bg-[#1A1A1A] flex items-center justify-center shadow-sm">
            <div className="w-2 h-1.5 border border-[#8E8E8E] rounded-full" />
          </div>
        </div>
      </div>

      {labelBadge && (
        <span className="absolute bottom-3 left-3 z-20 px-2 py-0.5 rounded bg-white/90 text-[#171717] text-[10px] font-semibold shadow-sm">
          {labelBadge}
        </span>
      )}
    </div>
  );
};

export default BlankFrameMockup;
