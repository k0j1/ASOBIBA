/**
 * タロットカード専用 16bitファンタジーイラスト集
 * 神秘的な紫×金のカード裏面と、大アルカナ全22枚（0〜21）それぞれ固有のシンボルイラストを描画します。
 * すべての色は src/theme/theme.ts の ASOBIBA_THEME / PIXEL_ART_PALETTE を参照します。
 */

import React from 'react';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE as P } from '../../theme/theme';

const T = ASOBIBA_THEME.colors;

/** 伏せられたタロットカードの裏面イラスト（紫×金の魔法陣＆星月デザイン） */
export const TarotCardBackArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 180"
    className={`w-full h-full pixel-art block rounded-[var(--asobiba-radius-md)] ${className}`}
    aria-hidden="true"
  >
    <rect width="120" height="180" rx="10" fill={T.tarotBgDeep} stroke={T.tarotGold} strokeWidth="4" />
    <rect x="8" y="8" width="104" height="164" rx="6" fill={T.tarotBgMid} stroke={T.tarotGold} strokeWidth="2" />
    <rect x="14" y="14" width="92" height="152" rx="4" fill="none" stroke={T.tarotGoldSoft} strokeWidth="1" strokeDasharray="3 3" />
    {/* 四隅の星 */}
    {[
      [24, 26],
      [96, 26],
      [24, 154],
      [96, 154],
    ].map(([cx, cy], idx) => (
      <g key={idx}>
        <rect x={cx - 1} y={cy - 5} width="2" height="10" fill={T.tarotGold} />
        <rect x={cx - 5} y={cy - 1} width="10" height="2" fill={T.tarotGold} />
      </g>
    ))}
    {/* 中央の魔法陣 */}
    <circle cx="60" cy="90" r="34" fill="none" stroke={T.tarotGold} strokeWidth="2" />
    <circle cx="60" cy="90" r="24" fill={T.tarotSurface} stroke={T.tarotGoldSoft} strokeWidth="1.5" />
    {/* 八芒星 */}
    <polygon
      points="60,58 67,82 91,90 67,98 60,122 53,98 29,90 53,82"
      fill={T.tarotGold}
    />
    <circle cx="60" cy="90" r="7" fill={P.witchPurple} stroke={T.tarotGoldSoft} strokeWidth="1.5" />
    {/* 上下の三日月 */}
    <circle cx="60" cy="38" r="7" fill={T.tarotGold} />
    <circle cx="63" cy="36" r="5.5" fill={T.tarotBgMid} />
    <circle cx="60" cy="142" r="7" fill={T.tarotGold} />
    <circle cx="57" cy="144" r="5.5" fill={T.tarotBgMid} />
  </svg>
);

/**
 * 大アルカナ0〜21の各カード固有のシンボルアート（120×136のイラスト領域内に描画）
 */
const renderArcanaEmblem = (num: number): React.ReactNode => {
  switch (num) {
    case 0: // 愚者：崖の上の旅人と輝く白い太陽＆星
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.skyTop} />
          <circle cx="88" cy="34" r="12" fill={P.goldLight} />
          <polygon points="14,128 52,78 76,128" fill={P.woodMid} />
          <rect x="44" y="54" width="12" height="16" fill={P.witchPurple} />
          <circle cx="50" cy="48" r="6" fill={P.skinLight} />
          <line x1="36" y1="62" x2="64" y2="44" stroke={P.woodDark} strokeWidth="2.5" />
          <circle cx="66" cy="44" r="5" fill={P.roofRed} />
          <rect x="74" y="102" width="10" height="8" rx="2" fill={P.white} />
        </g>
      );
    case 1: // 魔術師：光の杖と∞マーク・4元素
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={T.tarotBgMid} />
          {/* 無限大シンボル */}
          <circle cx="50" cy="32" r="7" fill="none" stroke={T.tarotGold} strokeWidth="2.5" />
          <circle cx="70" cy="32" r="7" fill="none" stroke={T.tarotGold} strokeWidth="2.5" />
          {/* 輝く魔法の杖 */}
          <line x1="60" y1="48" x2="60" y2="112" stroke={T.tarotGold} strokeWidth="4" />
          <polygon points="60,40 65,52 77,54 67,62 70,74 60,67 50,74 53,62 43,54 55,52" fill={P.goldLight} />
          {/* 四元素オーブ */}
          <circle cx="30" cy="96" r="7" fill={P.roofRed} />
          <circle cx="90" cy="96" r="7" fill={P.skyTop} />
          <circle cx="34" cy="64" r="6" fill={P.cloverMid} />
          <circle cx="86" cy="64" r="6" fill={P.goldMid} />
        </g>
      );
    case 2: // 女教皇：二本の柱・三日月・知恵の書
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.cardIndigo} />
          <rect x="20" y="24" width="14" height="96" fill={P.catBlack} stroke={T.tarotGold} strokeWidth="1.5" />
          <rect x="86" y="24" width="14" height="96" fill={P.white} stroke={T.tarotGold} strokeWidth="1.5" />
          <circle cx="60" cy="48" r="14" fill={T.tarotGold} />
          <circle cx="65" cy="44" r="11" fill={P.cardIndigo} />
          <rect x="44" y="76" width="32" height="36" rx="2" fill={P.cream} stroke={T.tarotGold} strokeWidth="2" />
          <line x1="60" y1="76" x2="60" y2="112" stroke={P.woodMid} strokeWidth="2" />
        </g>
      );
    case 3: // 女帝：王冠と豊かな花々・実りのハート
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.wallCream} />
          <polygon points="36,46 42,26 52,38 60,22 68,38 78,26 84,46" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
          <circle cx="60" cy="84" r="24" fill={P.flowerPink} stroke={P.ink} strokeWidth="2" />
          <circle cx="60" cy="84" r="12" fill={P.goldLight} />
          <rect x="24" y="102" width="14" height="14" fill={P.cloverMid} />
          <rect x="82" y="102" width="14" height="14" fill={P.cloverMid} />
        </g>
      );
    case 4: // 皇帝：紅の玉座と黄金の王杓
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.roofRedDark} />
          <rect x="28" y="34" width="64" height="84" fill={P.woodMid} stroke={T.tarotGold} strokeWidth="3" />
          <polygon points="40,48 45,30 54,40 60,26 66,40 75,30 80,48" fill={P.goldLight} stroke={P.ink} strokeWidth="2" />
          <rect x="57" y="56" width="6" height="50" fill={P.goldMid} />
          <circle cx="60" cy="64" r="10" fill="none" stroke={P.goldLight} strokeWidth="4" />
          <rect x="46" y="76" width="28" height="6" fill={P.goldLight} />
        </g>
      );
    case 5: // 教皇：交差する黄金の鍵と聖なる柱
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.woodDark} />
          <rect x="24" y="20" width="72" height="102" fill={P.cream} stroke={T.tarotGold} strokeWidth="2" />
          <circle cx="60" cy="44" r="14" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
          <rect x="58" y="34" width="4" height="20" fill={P.white} />
          <rect x="50" y="42" width="20" height="4" fill={P.white} />
          <line x1="38" y1="106" x2="82" y2="70" stroke={P.goldDark} strokeWidth="5" />
          <line x1="82" y1="106" x2="38" y2="70" stroke={P.goldMid} strokeWidth="5" />
          <circle cx="40" cy="104" r="8" fill="none" stroke={P.goldDark} strokeWidth="3" />
          <circle cx="80" cy="104" r="8" fill="none" stroke={P.goldMid} strokeWidth="3" />
        </g>
      );
    case 6: // 恋人：輝く太陽と重なり合う2つのハート
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.skyLight} />
          <circle cx="60" cy="38" r="16" fill={P.goldLight} />
          <circle cx="46" cy="82" r="16" fill={P.flowerPink} stroke={P.ink} strokeWidth="2" />
          <circle cx="74" cy="82" r="16" fill={P.roofRed} stroke={P.ink} strokeWidth="2" />
          <polygon points="33,90 60,118 87,90" fill={P.roofRed} />
          <circle cx="60" cy="82" r="6" fill={P.white} />
        </g>
      );
    case 7: // 戦車：星降る天蓋と力強い車輪＆盾
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.tunicBlue} />
          <rect x="24" y="24" width="72" height="18" fill={T.tarotBgDeep} stroke={T.tarotGold} strokeWidth="2" />
          <rect x="34" y="42" width="52" height="52" fill={P.goldMid} stroke={P.ink} strokeWidth="2.5" />
          <polygon points="60,50 74,66 60,86 46,66" fill={P.skyLight} stroke={P.ink} strokeWidth="2" />
          <circle cx="30" cy="100" r="14" fill={P.woodLight} stroke={P.ink} strokeWidth="2.5" />
          <circle cx="90" cy="100" r="14" fill={P.woodLight} stroke={P.ink} strokeWidth="2.5" />
        </g>
      );
    case 8: // 力：黄金のライオンと無限大の光輪
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.wallCream} />
          <circle cx="51" cy="30" r="6" fill="none" stroke={P.goldDark} strokeWidth="2.5" />
          <circle cx="69" cy="30" r="6" fill="none" stroke={P.goldDark} strokeWidth="2.5" />
          <circle cx="60" cy="80" r="28" fill={P.goldDark} stroke={P.ink} strokeWidth="2" />
          <circle cx="60" cy="80" r="18" fill={P.goldLight} />
          <rect x="52" y="74" width="4" height="5" fill={P.ink} />
          <rect x="64" y="74" width="4" height="5" fill={P.ink} />
          <polygon points="56,84 64,84 60,89" fill={P.roofRed} />
        </g>
      );
    case 9: // 隠者：雪山の夜空と星を灯すランタン
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={T.tarotBgDeep} />
          <polygon points="14,128 60,72 106,128" fill={P.mountainMid} />
          <line x1="60" y1="22" x2="60" y2="40" stroke={T.tarotGold} strokeWidth="3" />
          <rect x="42" y="40" width="36" height="48" rx="6" fill={P.goldLight} stroke={T.tarotGold} strokeWidth="3" />
          <polygon points="60,48 64,60 76,62 66,69 69,80 60,73 51,80 54,69 44,62 56,60" fill={P.white} />
        </g>
      );
    case 10: // 運命の輪：回転する黄金の幸運ホイール
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.skyTop} />
          <circle cx="60" cy="72" r="34" fill={P.goldMid} stroke={P.ink} strokeWidth="3" />
          <circle cx="60" cy="72" r="24" fill={P.cream} stroke={P.ink} strokeWidth="2" />
          <line x1="60" y1="38" x2="60" y2="106" stroke={P.goldDark} strokeWidth="3" />
          <line x1="26" y1="72" x2="94" y2="72" stroke={P.goldDark} strokeWidth="3" />
          <line x1="36" y1="48" x2="84" y2="96" stroke={P.goldDark} strokeWidth="2" />
          <line x1="84" y1="48" x2="36" y2="96" stroke={P.goldDark} strokeWidth="2" />
          <circle cx="60" cy="72" r="9" fill={P.witchPurple} stroke={P.ink} strokeWidth="2" />
        </g>
      );
    case 11: // 正義：黄金の天秤とまっすぐな剣
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.cardIndigo} />
          <rect x="58" y="24" width="4" height="90" fill={P.skyLight} stroke={P.ink} strokeWidth="1" />
          <rect x="48" y="96" width="24" height="6" fill={T.tarotGold} />
          <rect x="26" y="54" width="68" height="4" fill={T.tarotGold} />
          <line x1="32" y1="58" x2="26" y2="82" stroke={T.tarotGoldSoft} strokeWidth="1.5" />
          <line x1="32" y1="58" x2="38" y2="82" stroke={T.tarotGoldSoft} strokeWidth="1.5" />
          <path d="M22,82 Q32,94 42,82 Z" fill={T.tarotGold} />
          <line x1="88" y1="58" x2="82" y2="82" stroke={T.tarotGoldSoft} strokeWidth="1.5" />
          <line x1="88" y1="58" x2="94" y2="82" stroke={T.tarotGoldSoft} strokeWidth="1.5" />
          <path d="M78,82 Q88,94 98,82 Z" fill={T.tarotGold} />
        </g>
      );
    case 12: // 吊るされた男：逆さの視点と輝く後光
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.skyMid} />
          <rect x="22" y="24" width="76" height="8" fill={P.woodMid} stroke={P.ink} strokeWidth="1.5" />
          <line x1="60" y1="32" x2="60" y2="70" stroke={P.woodDark} strokeWidth="3" />
          <circle cx="60" cy="96" r="18" fill={P.goldLight} />
          <circle cx="60" cy="96" r="10" fill={P.witchPurple} stroke={P.ink} strokeWidth="2" />
          <polygon points="44,68 76,68 60,86" fill={P.tunicBlue} stroke={P.ink} strokeWidth="2" />
        </g>
      );
    case 13: // 死神：黒い旗に咲く白い花と昇る朝日
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.catBlack} />
          {/* 昇る再生の朝日 */}
          <circle cx="60" cy="116" r="24" fill={P.goldLight} />
          <rect x="14" y="114" width="92" height="14" fill={P.grassDark} />
          {/* 再生の白い花 */}
          <circle cx="60" cy="56" r="16" fill={P.white} stroke={T.tarotGold} strokeWidth="2" />
          <circle cx="60" cy="56" r="6" fill={P.goldMid} />
          <rect x="58" y="72" width="4" height="36" fill={P.cloverMid} />
        </g>
      );
    case 14: // 節制：2つの聖杯を巡る光の雫と虹
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.skyLight} />
          <path d="M24,62 Q60,20 96,62" fill="none" stroke={P.flowerPink} strokeWidth="4" />
          <path d="M30,66 Q60,30 90,66" fill="none" stroke={P.goldLight} strokeWidth="4" />
          <rect x="26" y="54" width="18" height="22" rx="3" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
          <rect x="76" y="84" width="18" height="22" rx="3" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
          <path d="M44,66 Q62,72 76,92" fill="none" stroke={P.gemCyan} strokeWidth="5" />
        </g>
      );
    case 15: // 悪魔：紫の炎と輝く宝石の鎖
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={T.tarotBgDeep} />
          <polygon points="60,24 88,68 60,114 32,68" fill={P.potionRed} stroke={T.tarotGold} strokeWidth="2.5" />
          <polygon points="60,38 76,68 60,98 44,68" fill={P.witchPurple} />
          <circle cx="60" cy="68" r="8" fill={P.goldLight} />
          <circle cx="34" cy="104" r="7" fill="none" stroke={T.tarotGold} strokeWidth="2.5" />
          <circle cx="86" cy="104" r="7" fill="none" stroke={T.tarotGold} strokeWidth="2.5" />
        </g>
      );
    case 16: // 塔：稲妻が閃く石の塔と吹き飛ぶ王冠
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.catBlack} />
          <rect x="44" y="52" width="32" height="76" fill={P.castleShade} stroke={P.ink} strokeWidth="2.5" />
          <rect x="54" y="68" width="12" height="14" fill={P.windowGlow} />
          <rect x="54" y="92" width="12" height="14" fill={P.windowGlow} />
          {/* 稲妻 */}
          <polygon points="88,18 60,46 74,48 52,72 90,42 74,40" fill={P.goldLight} stroke={P.ink} strokeWidth="1.5" />
          {/* 飛ぶ王冠 */}
          <polygon points="24,38 30,26 38,34 44,24 48,38" fill={P.goldMid} />
        </g>
      );
    case 17: // 星：夜空に輝く巨大な金星と7つの小星
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={T.tarotBgDeep} />
          <polygon
            points="60,26 68,54 96,60 68,66 60,94 52,66 24,60 52,54"
            fill={P.goldLight}
          />
          <circle cx="60" cy="60" r="8" fill={P.white} />
          {[
            [28, 30],
            [92, 30],
            [28, 96],
            [92, 96],
            [44, 108],
            [76, 108],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.5" fill={T.tarotGoldSoft} />
          ))}
        </g>
      );
    case 18: // 月：神秘の三日月と水面の反射
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.cardIndigo} />
          <rect x="14" y="94" width="92" height="34" fill={P.gemBlue} />
          <circle cx="60" cy="54" r="24" fill={P.goldLight} />
          <circle cx="70" cy="48" r="19" fill={P.cardIndigo} />
          <rect x="34" y="102" width="52" height="4" fill={P.goldLight} opacity="0.7" />
          <rect x="42" y="112" width="36" height="4" fill={P.goldLight} opacity="0.5" />
        </g>
      );
    case 19: // 太陽：まばゆい太陽とひまわり
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.skyTop} />
          <rect x="14" y="102" width="92" height="26" fill={P.grassBright} />
          {/* 太陽の光芒 */}
          <polygon
            points="60,20 67,44 92,38 76,58 96,74 72,76 76,100 60,84 44,100 48,76 24,74 44,58 28,38 53,44"
            fill={P.goldMid}
          />
          <circle cx="60" cy="62" r="19" fill={P.goldLight} stroke={P.ink} strokeWidth="2" />
          <circle cx="53" cy="59" r="2.2" fill={P.ink} />
          <circle cx="67" cy="59" r="2.2" fill={P.ink} />
          <path d="M53,67 Q60,73 67,67" fill="none" stroke={P.ink} strokeWidth="2" />
        </g>
      );
    case 20: // 審判：雲間から響く黄金のラッパと光
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={P.skyMid} />
          <polygon points="36,36 84,36 60,88" fill={P.goldLight} opacity="0.55" />
          <polygon points="48,26 72,26 64,66 56,66" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
          <ellipse cx="60" cy="70" rx="16" ry="6" fill={P.goldLight} stroke={P.ink} strokeWidth="2" />
          <rect x="20" y="96" width="80" height="22" rx="10" fill={P.white} />
        </g>
      );
    case 21: // 世界：栄光の月桂樹リースと輝く地球
    default:
      return (
        <g>
          <rect x="14" y="14" width="92" height="114" fill={T.tarotBgMid} />
          <ellipse cx="60" cy="70" rx="34" ry="44" fill="none" stroke={P.cloverMid} strokeWidth="9" />
          <ellipse cx="60" cy="70" rx="34" ry="44" fill="none" stroke={P.cloverLight} strokeWidth="3" strokeDasharray="6 6" />
          <circle cx="60" cy="70" r="20" fill={P.skyTop} stroke={T.tarotGold} strokeWidth="2.5" />
          <rect x="50" y="60" width="12" height="10" rx="3" fill={P.grassBright} />
          <rect x="62" y="70" width="12" height="9" rx="3" fill={P.grassBright} />
          <rect x="52" y="20" width="16" height="8" rx="2" fill={P.roofRed} />
          <rect x="52" y="112" width="16" height="8" rx="2" fill={P.roofRed} />
        </g>
      );
  }
};

export interface TarotCardFrontArtProps {
  cardNumber: number;
  roman: string;
  nameJa: string;
  reversed?: boolean;
  className?: string;
}

/**
 * タロットカード表面イラスト（逆位置のときはイラスト部分が180度反転）
 */
export const TarotCardFrontArt: React.FC<TarotCardFrontArtProps> = ({
  cardNumber,
  roman,
  nameJa,
  reversed = false,
  className = '',
}) => (
  <svg
    viewBox="0 0 120 180"
    className={`w-full h-full pixel-art block rounded-[var(--asobiba-radius-md)] ${className}`}
    aria-label={`${roman} ${nameJa}（${reversed ? '逆位置' : '正位置'}）`}
  >
    {/* 金の額縁 */}
    <rect width="120" height="180" rx="10" fill={T.tarotBgDeep} stroke={T.tarotGold} strokeWidth="4" />
    {/* イラスト枠（逆位置時は180度回転） */}
    <g transform={reversed ? 'rotate(180 60 71)' : undefined}>
      {renderArcanaEmblem(cardNumber)}
      <rect x="14" y="14" width="92" height="114" fill="none" stroke={T.tarotGold} strokeWidth="2.5" />
    </g>
    {/* カード名プレート */}
    <rect x="12" y="134" width="96" height="36" rx="4" fill={T.tarotSurface} stroke={T.tarotGold} strokeWidth="2" />
    <text x="60" y="148" textAnchor="middle" fill={T.tarotGoldSoft} fontSize="10" fontWeight="900">
      {roman}
    </text>
    <text x="60" y="164" textAnchor="middle" fill={T.tarotText} fontSize="13" fontWeight="900">
      {nameJa}
    </text>
  </svg>
);
