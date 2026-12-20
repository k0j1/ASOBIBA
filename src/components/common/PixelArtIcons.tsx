/**
 * ASOBIBA 16bitドット絵アイコンセット
 * すべての色は src/theme/theme.ts の PIXEL_ART_PALETTE / ASOBIBA_THEME を参照します。
 */

import React from 'react';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE as P } from '../../theme/theme';
import { MemorySymbolId } from '../../games/engines/MemoryTestEngine';

export interface PixelIconProps {
  size?: number;
  className?: string;
}

export const PixelGamepadIcon: React.FC<PixelIconProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="3" y="4" width="10" height="8" fill={P.ink} />
    <rect x="2" y="5" width="12" height="6" fill={P.ink} />
    <rect x="1" y="6" width="14" height="5" fill={P.ink} />
    <rect x="2" y="11" width="3" height="2" fill={P.ink} />
    <rect x="11" y="11" width="3" height="2" fill={P.ink} />
    <rect x="3" y="5" width="10" height="6" fill={P.goldLight} />
    <rect x="2" y="6" width="12" height="4" fill={P.goldMid} />
    <rect x="3" y="10" width="2" height="2" fill={P.goldMid} />
    <rect x="11" y="10" width="2" height="2" fill={P.goldMid} />
    {/* 十字キー */}
    <rect x="4" y="6" width="1" height="3" fill={P.ink} />
    <rect x="3" y="7" width="3" height="1" fill={P.ink} />
    {/* A/Bボタン */}
    <rect x="10" y="7" width="1.5" height="1.5" fill={P.roofRed} />
    <rect x="12" y="6" width="1.5" height="1.5" fill={P.tunicBlue} />
    <rect x="7" y="8" width="2" height="1" fill={P.inkSoft} />
  </svg>
);

export const PixelHomeIcon: React.FC<PixelIconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="7" y="2" width="2" height="2" fill={P.white} />
    <rect x="5" y="4" width="6" height="2" fill={P.white} />
    <rect x="3" y="6" width="10" height="2" fill={P.white} />
    <rect x="4" y="8" width="8" height="6" fill={P.cream} />
    <rect x="7" y="10" width="2" height="4" fill={P.woodMid} />
  </svg>
);

export const PixelBrainIcon: React.FC<PixelIconProps> = ({ size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="4" y="2" width="8" height="12" fill={P.ink} />
    <rect x="2" y="4" width="12" height="8" fill={P.ink} />
    <rect x="3" y="4" width="4" height="8" fill={P.brainPink} />
    <rect x="9" y="4" width="4" height="8" fill={P.brainPink} />
    <rect x="5" y="3" width="6" height="10" fill={P.brainPink} />
    <rect x="7" y="3" width="2" height="10" fill={P.brainDark} />
    <rect x="4" y="6" width="2" height="1" fill={P.brainDark} />
    <rect x="10" y="6" width="2" height="1" fill={P.brainDark} />
    <rect x="4" y="9" width="2" height="1" fill={P.brainDark} />
    <rect x="10" y="9" width="2" height="1" fill={P.brainDark} />
    <rect x="4" y="4" width="1" height="1" fill={P.white} />
    <rect x="10" y="4" width="1" height="1" fill={P.white} />
  </svg>
);

export const PixelCloverIcon: React.FC<PixelIconProps> = ({ size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="3" y="2" width="4" height="4" fill={P.cloverMid} />
    <rect x="9" y="2" width="4" height="4" fill={P.cloverLight} />
    <rect x="2" y="7" width="5" height="4" fill={P.cloverLight} />
    <rect x="9" y="7" width="5" height="4" fill={P.cloverMid} />
    <rect x="6" y="5" width="4" height="4" fill={P.cloverDark} />
    <rect x="7" y="10" width="2" height="4" fill={P.cloverDark} />
    <rect x="6" y="13" width="2" height="1" fill={P.cloverDark} />
    <rect x="4" y="3" width="1" height="1" fill={P.white} />
    <rect x="10" y="3" width="1" height="1" fill={P.white} />
  </svg>
);

export const PixelBoltIcon: React.FC<PixelIconProps> = ({ size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <polygon
      points="9,1 3,9 7.5,9 6,15 13,7 8.5,7"
      fill={P.goldLight}
      stroke={P.ink}
      strokeWidth="1.2"
      strokeLinejoin="miter"
    />
    <rect x="7" y="4" width="1.5" height="3" fill={P.white} />
  </svg>
);

export const PixelCrystalBallIcon: React.FC<PixelIconProps> = ({ size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <circle cx="8" cy="7" r="5.5" fill={P.witchPurple} stroke={P.ink} strokeWidth="1.2" />
    <circle cx="8" cy="7" r="4" fill={P.cardPurple} />
    <rect x="5" y="4.5" width="2" height="2" fill={P.white} />
    <rect x="9" y="7" width="1.5" height="1.5" fill={P.goldLight} />
    <rect x="4" y="12" width="8" height="2.5" fill={P.goldMid} stroke={P.ink} strokeWidth="1" />
  </svg>
);

export const PixelInfoIcon: React.FC<PixelIconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="4" y="2" width="8" height="12" fill={P.tunicBlue} />
    <rect x="2" y="4" width="12" height="8" fill={P.tunicBlue} />
    <rect x="3" y="3" width="10" height="10" fill={P.hairBlueLight} />
    <rect x="4" y="4" width="8" height="8" fill={P.tunicBlue} />
    <rect x="7" y="4" width="2" height="2" fill={P.white} />
    <rect x="7" y="7" width="2" height="5" fill={P.white} />
  </svg>
);

export const PixelCrownIcon: React.FC<PixelIconProps> = ({ size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="2" y="5" width="2" height="7" fill={P.ink} />
    <rect x="12" y="5" width="2" height="7" fill={P.ink} />
    <rect x="7" y="3" width="2" height="9" fill={P.ink} />
    <rect x="2" y="10" width="12" height="3" fill={P.ink} />
    <rect x="3" y="6" width="10" height="5" fill={P.goldMid} />
    <rect x="3" y="5" width="2" height="2" fill={P.goldLight} />
    <rect x="7" y="4" width="2" height="3" fill={P.goldLight} />
    <rect x="11" y="5" width="2" height="2" fill={P.goldLight} />
    <rect x="7" y="8" width="2" height="2" fill={P.roofRed} />
    <rect x="4" y="8" width="1" height="1" fill={P.tunicBlue} />
    <rect x="11" y="8" width="1" height="1" fill={P.cloverLight} />
  </svg>
);

export const PixelStarIcon: React.FC<PixelIconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="7" y="1" width="2" height="14" fill={P.goldMid} />
    <rect x="1" y="6" width="14" height="3" fill={P.goldMid} />
    <rect x="4" y="4" width="8" height="8" fill={P.goldLight} />
    <rect x="3" y="11" width="3" height="3" fill={P.goldDark} />
    <rect x="10" y="11" width="3" height="3" fill={P.goldDark} />
    <rect x="6" y="5" width="2" height="2" fill={P.white} />
  </svg>
);

export const PixelRankCrownIcon: React.FC<{ rank: 1 | 2 | 3; size?: number }> = ({
  rank,
  size = 38,
}) => {
  const fill =
    rank === 1
      ? ASOBIBA_THEME.colors.rankGold
      : rank === 2
      ? ASOBIBA_THEME.colors.rankSilver
      : ASOBIBA_THEME.colors.rankBronze;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="pixel-art shrink-0" aria-hidden="true">
      <path
        d="M3 18 L2 8 L7 11 L12 4 L17 11 L22 8 L21 18 Z"
        fill={fill}
        stroke={P.ink}
        strokeWidth="2"
        strokeLinejoin="miter"
      />
      <rect x="4" y="18" width="16" height="3" fill={P.ink} />
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fill={P.ink}
        fontSize="9"
        fontWeight="900"
      >
        {rank}
      </text>
    </svg>
  );
};

export const PixelPlayTriangleIcon: React.FC<PixelIconProps> = ({ size = 14, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" className={`pixel-art ${className}`} aria-hidden="true">
    <polygon points="2,1 11,6 2,11" fill={P.white} />
  </svg>
);

export const PixelShieldIcon: React.FC<PixelIconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <path d="M8 1 L14 3 V8 C14 11.5 11 14 8 15 C5 14 2 11.5 2 8 V3 Z" fill={P.cream} stroke={P.ink} strokeWidth="1.5" />
    <rect x="7" y="4" width="2" height="7" fill={P.woodMid} />
    <rect x="5" y="6" width="6" height="2" fill={P.woodMid} />
  </svg>
);

export const PixelMailIcon: React.FC<PixelIconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="1" y="3" width="14" height="10" fill={P.cream} stroke={P.ink} strokeWidth="1.5" />
    <polyline points="2,4 8,9 14,4" fill="none" stroke={P.woodMid} strokeWidth="1.5" />
  </svg>
);

export const PixelVolumeIcon: React.FC<{ enabled: boolean; size?: number }> = ({
  enabled,
  size = 20,
}) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
    <rect x="2" y="6" width="3" height="4" fill={P.ink} />
    <polygon points="5,6 9,2 9,14 5,10" fill={P.ink} />
    {enabled ? (
      <>
        <rect x="11" y="5" width="1.5" height="6" fill={P.cloverDark} />
        <rect x="13.5" y="3" width="1.5" height="10" fill={P.cloverMid} />
      </>
    ) : (
      <>
        <line x1="11" y1="5" x2="15" y2="11" stroke={P.roofRed} strokeWidth="2" />
        <line x1="15" y1="5" x2="11" y2="11" stroke={P.roofRed} strokeWidth="2" />
      </>
    )}
  </svg>
);

export const PixelSparkleIcon: React.FC<PixelIconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="7" y="1" width="2" height="14" fill={P.goldLight} />
    <rect x="1" y="7" width="14" height="2" fill={P.goldLight} />
    <rect x="6" y="6" width="4" height="4" fill={P.white} />
  </svg>
);

export const PixelMemorySymbolIcon: React.FC<{ symbol: MemorySymbolId; size?: number }> = ({
  symbol,
  size = 38,
}) => {
  switch (symbol) {
    case 'crown':
      return <PixelCrownIcon size={size} />;
    case 'clover':
      return <PixelCloverIcon size={size} />;
    case 'star':
      return <PixelStarIcon size={size} />;
    case 'gem':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <polygon points="4,2 12,2 15,6 8,14 1,6" fill={P.gemCyan} stroke={P.ink} strokeWidth="1.2" />
          <polygon points="5,3 11,3 12,6 8,12 4,6" fill={P.gemBlue} />
          <rect x="5" y="4" width="2" height="2" fill={P.white} />
        </svg>
      );
    case 'potion':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="6" y="1" width="4" height="2" fill={P.woodLight} />
          <rect x="6" y="3" width="4" height="2" fill={P.skyLight} />
          <rect x="3" y="5" width="10" height="9" fill={P.potionRed} stroke={P.ink} strokeWidth="1.2" />
          <rect x="5" y="7" width="2" height="3" fill={P.white} />
        </svg>
      );
    case 'chest':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="2" y="4" width="12" height="10" fill={P.woodMid} stroke={P.ink} strokeWidth="1.2" />
          <rect x="2" y="7" width="12" height="2" fill={P.goldMid} />
          <rect x="6.5" y="6.5" width="3" height="3" fill={P.goldLight} stroke={P.ink} strokeWidth="0.8" />
        </svg>
      );
    case 'flower':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="6" y="2" width="4" height="4" fill={P.flowerPink} />
          <rect x="6" y="10" width="4" height="4" fill={P.flowerPink} />
          <rect x="2" y="6" width="4" height="4" fill={P.flowerPink} />
          <rect x="10" y="6" width="4" height="4" fill={P.flowerPink} />
          <rect x="6" y="6" width="4" height="4" fill={P.goldLight} />
        </svg>
      );
    case 'cat':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="3" y="2" width="3" height="3" fill={P.catBlack} />
          <rect x="10" y="2" width="3" height="3" fill={P.catBlack} />
          <rect x="3" y="4" width="10" height="9" fill={P.catBlack} />
          <rect x="5" y="8" width="6" height="5" fill={P.white} />
          <rect x="5" y="6" width="2" height="2" fill={P.goldLight} />
          <rect x="9" y="6" width="2" height="2" fill={P.goldLight} />
          <rect x="7" y="9" width="2" height="1" fill={P.catPink} />
        </svg>
      );
    case 'sword':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <polygon points="11,1 14,1 14,4 7,11 5,9" fill={P.skyLight} stroke={P.ink} strokeWidth="1.2" />
          <rect x="4" y="8" width="5" height="2" fill={P.goldMid} stroke={P.ink} strokeWidth="0.8" />
          <rect x="2" y="11" width="3" height="3" fill={P.woodMid} stroke={P.ink} strokeWidth="0.8" />
          <rect x="11" y="2.5" width="1.5" height="1.5" fill={P.white} />
        </svg>
      );
    case 'shield':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <path d="M8 1 L14 3 V8 C14 11.5 11 14 8 15 C5 14 2 11.5 2 8 V3 Z" fill={P.tunicBlue} stroke={P.goldMid} strokeWidth="1.8" />
          <rect x="7" y="4" width="2" height="7" fill={P.goldLight} />
          <rect x="5" y="6" width="6" height="2" fill={P.goldLight} />
        </svg>
      );
    case 'key':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <circle cx="5.5" cy="6" r="3.5" fill={P.goldMid} stroke={P.ink} strokeWidth="1.2" />
          <circle cx="5.5" cy="6" r="1.4" fill={P.cream} />
          <rect x="8.5" y="5" width="6" height="2.4" fill={P.goldLight} stroke={P.ink} strokeWidth="1" />
          <rect x="11" y="7" width="1.8" height="3" fill={P.goldMid} />
          <rect x="13" y="7" width="1.8" height="2.5" fill={P.goldMid} />
        </svg>
      );
    case 'heart':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="2" y="4" width="5" height="4" fill={P.roofRed} />
          <rect x="9" y="4" width="5" height="4" fill={P.roofRed} />
          <rect x="3" y="3" width="3" height="2" fill={P.roofRed} />
          <rect x="10" y="3" width="3" height="2" fill={P.roofRed} />
          <rect x="3" y="7" width="10" height="3" fill={P.roofRed} />
          <rect x="5" y="10" width="6" height="2" fill={P.roofRed} />
          <rect x="7" y="12" width="2" height="2" fill={P.roofRed} />
          <rect x="4" y="5" width="2" height="2" fill={P.white} />
        </svg>
      );
    case 'mushroom':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="5.5" y="9" width="5" height="5" fill={P.cream} stroke={P.ink} strokeWidth="1.2" />
          <path d="M2 10 C2 3 14 3 14 10 Z" fill={P.roofRed} stroke={P.ink} strokeWidth="1.2" />
          <rect x="5" y="5.5" width="2" height="2" fill={P.white} />
          <rect x="9.5" y="6" width="2" height="2" fill={P.white} />
        </svg>
      );
    case 'apple':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="7" y="2" width="2" height="3" fill={P.woodDark} />
          <rect x="9" y="2" width="3" height="2" fill={P.cloverMid} />
          <rect x="3" y="5" width="10" height="8" rx="3" fill={P.roofRed} stroke={P.ink} strokeWidth="1.2" />
          <rect x="5" y="6.5" width="2" height="2.5" fill={P.white} />
        </svg>
      );
    case 'coin':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <circle cx="8" cy="8" r="6" fill={P.goldMid} stroke={P.ink} strokeWidth="1.4" />
          <circle cx="8" cy="8" r="4" fill={P.goldLight} />
          <rect x="7" y="5" width="2" height="6" fill={P.goldDark} />
        </svg>
      );
    case 'wand':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <line x1="3" y1="13" x2="10" y2="6" stroke={P.witchPurple} strokeWidth="2.5" />
          <rect x="9" y="2" width="2" height="6" fill={P.goldLight} />
          <rect x="7" y="4" width="6" height="2" fill={P.goldLight} />
          <rect x="9" y="4" width="2" height="2" fill={P.white} />
        </svg>
      );
    case 'book':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="3" y="2" width="10" height="12" fill={P.witchPurple} stroke={P.ink} strokeWidth="1.3" />
          <rect x="3" y="2" width="2.5" height="12" fill={P.witchPurpleDark} />
          <rect x="7" y="5" width="4" height="4" fill={P.goldLight} />
          <rect x="5.5" y="11" width="7" height="1.5" fill={P.cream} />
        </svg>
      );
    case 'slime':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="7" y="2" width="2" height="2" fill={P.skyTop} />
          <rect x="5" y="4" width="6" height="3" fill={P.skyTop} />
          <rect x="2" y="7" width="12" height="6" rx="2" fill={P.hairBlueLight} stroke={P.ink} strokeWidth="1.2" />
          <rect x="5" y="8.5" width="2" height="2" fill={P.white} />
          <rect x="9" y="8.5" width="2" height="2" fill={P.white} />
          <rect x="5.6" y="9" width="1" height="1" fill={P.ink} />
          <rect x="9.6" y="9" width="1" height="1" fill={P.ink} />
          <rect x="6" y="11.2" width="4" height="1" fill={P.roofRed} />
        </svg>
      );
    default:
      return <PixelStarIcon size={size} />;
  }
};
