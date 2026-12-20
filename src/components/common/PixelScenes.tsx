/**
 * ASOBIBA 16bitドット絵シーン・キャラクター・サムネイルアート集
 * 添付モックアップのRPG草原パノラマ、魔法使いの女の子、黒猫、宝箱、冒険少年、
 * 学者くん、サイコロ、全6ゲームのドット絵サムネイルを鮮明なSVGで描画します。
 * すべての色は src/theme/theme.ts から参照します。
 */

import React from 'react';
import { GameId } from '../../core/AppConfig';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE as P } from '../../theme/theme';

/** 魔法使いの女の子ドット絵スプライト */
export const PixelWitchSprite: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 96,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" className={`pixel-art ${className}`} aria-hidden="true">
    {/* 魔法の帽子 */}
    <rect x="13" y="2" width="6" height="3" fill={P.witchPurple} />
    <rect x="11" y="4" width="10" height="4" fill={P.witchPurple} />
    <rect x="9" y="7" width="14" height="3" fill={P.witchPurpleDark} />
    <rect x="6" y="9" width="20" height="2.5" fill={P.witchPurple} stroke={P.ink} strokeWidth="0.6" />
    <rect x="11" y="8" width="10" height="1.5" fill={P.witchGold} />
    {/* ピンクの髪と顔 */}
    <rect x="9" y="11" width="14" height="9" fill={P.hairPink} />
    <rect x="8" y="13" width="3" height="8" fill={P.hairPinkDark} />
    <rect x="21" y="13" width="3" height="8" fill={P.hairPinkDark} />
    <rect x="11" y="12" width="10" height="7" fill={P.skinLight} />
    {/* 目とほっぺ */}
    <rect x="12.5" y="14.5" width="2" height="2.5" fill={P.ink} />
    <rect x="17.5" y="14.5" width="2" height="2.5" fill={P.ink} />
    <rect x="13" y="14.8" width="0.8" height="0.8" fill={P.white} />
    <rect x="18" y="14.8" width="0.8" height="0.8" fill={P.white} />
    <rect x="11.5" y="17" width="1.5" height="1" fill={P.flowerPink} />
    <rect x="19" y="17" width="1.5" height="1" fill={P.flowerPink} />
    {/* 紫のローブ */}
    <rect x="10" y="19" width="12" height="8" fill={P.witchPurple} />
    <rect x="14" y="19" width="4" height="3" fill={P.witchGold} />
    <rect x="9" y="25" width="14" height="3" fill={P.witchPurpleDark} />
    {/* ブーツ */}
    <rect x="11" y="28" width="4" height="2.5" fill={P.woodDark} />
    <rect x="17" y="28" width="4" height="2.5" fill={P.woodDark} />
    {/* 星のステッキ */}
    <rect x="24" y="14" width="2" height="11" fill={P.woodLight} />
    <rect x="23" y="10" width="4" height="4" fill={P.goldMid} />
    <rect x="24" y="9" width="2" height="6" fill={P.goldLight} />
    <rect x="22" y="11" width="6" height="2" fill={P.goldLight} />
    <rect x="24.5" y="11.5" width="1" height="1" fill={P.white} />
  </svg>
);

/** 冒険少年ドット絵スプライト */
export const PixelAdventurerBoySprite: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 92,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" className={`pixel-art ${className}`} aria-hidden="true">
    {/* ゴーグル付き茶髪 */}
    <rect x="10" y="4" width="12" height="7" fill={P.hairBrown} />
    <rect x="8" y="6" width="16" height="4" fill={P.hairBrown} />
    <rect x="10" y="7" width="5" height="2.5" fill={P.goldLight} stroke={P.ink} strokeWidth="0.6" />
    <rect x="17" y="7" width="5" height="2.5" fill={P.goldLight} stroke={P.ink} strokeWidth="0.6" />
    {/* 顔 */}
    <rect x="11" y="10" width="10" height="8" fill={P.skinLight} />
    <rect x="12.5" y="13" width="2" height="2.5" fill={P.ink} />
    <rect x="17.5" y="13" width="2" height="2.5" fill={P.ink} />
    <rect x="13" y="13.2" width="0.8" height="0.8" fill={P.white} />
    <rect x="18" y="13.2" width="0.8" height="0.8" fill={P.white} />
    <rect x="15" y="16" width="2" height="1" fill={P.roofRed} />
    {/* 赤いマントと青い服 */}
    <rect x="6" y="18" width="7" height="7" fill={P.capeRed} />
    <rect x="11" y="18" width="10" height="8" fill={P.tunicBlue} />
    <rect x="11" y="22" width="10" height="2" fill={P.woodLight} />
    <rect x="15" y="22" width="2" height="2" fill={P.goldLight} />
    {/* ブーツ */}
    <rect x="10" y="26" width="4.5" height="3.5" fill={P.woodDark} />
    <rect x="17.5" y="26" width="4.5" height="3.5" fill={P.woodDark} />
  </svg>
);

/** かわいい黒白猫ドット絵スプライト */
export const PixelCatSprite: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 54,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="5" y="4" width="3" height="4" fill={P.catBlack} />
    <rect x="14" y="4" width="3" height="4" fill={P.catBlack} />
    <rect x="5" y="7" width="12" height="8" fill={P.catBlack} />
    <rect x="7" y="11" width="8" height="4" fill={P.white} />
    <rect x="7" y="9" width="2" height="2" fill={P.goldLight} />
    <rect x="13" y="9" width="2" height="2" fill={P.goldLight} />
    <rect x="10" y="11.5" width="2" height="1.2" fill={P.catPink} />
    <rect x="7" y="15" width="8" height="2" fill={P.roofRed} />
    <rect x="10" y="15" width="2" height="2" fill={P.goldLight} />
    <rect x="6" y="17" width="10" height="5" fill={P.catBlack} />
    <rect x="8" y="17" width="6" height="5" fill={P.white} />
    <rect x="16" y="14" width="3" height="2" fill={P.catBlack} />
    <rect x="18" y="11" width="2" height="4" fill={P.catBlack} />
  </svg>
);

/** 宝箱ドット絵スプライト */
export const PixelTreasureChestSprite: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 64,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={`pixel-art ${className}`} aria-hidden="true">
    <rect x="3" y="7" width="18" height="14" fill={P.ink} />
    <rect x="4" y="8" width="16" height="5" fill={P.woodLight} />
    <rect x="4" y="13" width="16" height="7" fill={P.woodMid} />
    <rect x="4" y="8" width="16" height="1.5" fill={P.goldMid} />
    <rect x="4" y="12.5" width="16" height="2" fill={P.goldMid} />
    <rect x="4" y="8" width="2" height="12" fill={P.goldMid} />
    <rect x="18" y="8" width="2" height="12" fill={P.goldMid} />
    <rect x="10" y="11.5" width="4" height="4" fill={P.goldLight} stroke={P.ink} strokeWidth="0.8" />
    <rect x="11.3" y="13" width="1.4" height="1.8" fill={P.ink} />
  </svg>
);

/** 学者くん＆テトロミノ（脳トレ・パズルカテゴリー用） */
export const PixelScholarBoySprite: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 84,
}) => (
  <svg width={size} height={size} viewBox="0 0 40 32" className={`pixel-art ${className}`} aria-hidden="true">
    {/* 左下のカラフルパズルブロック */}
    <rect x="2" y="23" width="5" height="5" fill={P.goldLight} stroke={P.ink} strokeWidth="1" />
    <rect x="7" y="23" width="5" height="5" fill={P.tunicBlue} stroke={P.ink} strokeWidth="1" />
    <rect x="7" y="18" width="5" height="5" fill={P.witchPurple} stroke={P.ink} strokeWidth="1" />
    {/* 卒業帽 */}
    <rect x="17" y="3" width="16" height="3" fill={P.ink} />
    <rect x="20" y="6" width="10" height="3" fill={P.tunicBlue} />
    <rect x="31" y="6" width="2" height="5" fill={P.goldMid} />
    {/* 青い髪とメガネ顔 */}
    <rect x="18" y="9" width="14" height="9" fill={P.hairBlue} />
    <rect x="20" y="11" width="10" height="7" fill={P.skinLight} />
    <rect x="20.5" y="13" width="4" height="3" fill={P.white} stroke={P.ink} strokeWidth="0.8" />
    <rect x="25.5" y="13" width="4" height="3" fill={P.white} stroke={P.ink} strokeWidth="0.8" />
    <rect x="22" y="14" width="1.4" height="1.4" fill={P.ink} />
    <rect x="27" y="14" width="1.4" height="1.4" fill={P.ink} />
    {/* 制服と本 */}
    <rect x="19" y="18" width="12" height="10" fill={P.tunicBlue} />
    <rect x="15" y="21" width="9" height="7" fill={P.woodLight} stroke={P.ink} strokeWidth="0.8" />
    <rect x="16.5" y="22.5" width="6" height="4" fill={P.cream} />
  </svg>
);

/** サイコロ2個セット（運試しカテゴリー・サムネイル用） */
export const PixelDicePairArt: React.FC<{ size?: number; className?: string }> = ({
  size = 76,
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 40 32" className={`pixel-art ${className}`} aria-hidden="true">
    {/* 左サイコロ（5） */}
    <rect x="4" y="8" width="16" height="16" rx="2" fill={P.diceWhite} stroke={P.ink} strokeWidth="1.6" />
    <rect x="5" y="21" width="14" height="2" fill={P.diceShade} />
    <rect x="7" y="11" width="2.4" height="2.4" fill={P.diceDot} />
    <rect x="14.5" y="11" width="2.4" height="2.4" fill={P.diceDot} />
    <rect x="10.8" y="14.8" width="2.4" height="2.4" fill={P.diceRedDot} />
    <rect x="7" y="18.5" width="2.4" height="2.4" fill={P.diceDot} />
    <rect x="14.5" y="18.5" width="2.4" height="2.4" fill={P.diceDot} />
    {/* 右サイコロ（3） */}
    <rect x="21" y="12" width="15" height="15" rx="2" fill={P.diceWhite} stroke={P.ink} strokeWidth="1.6" />
    <rect x="22" y="24" width="13" height="2" fill={P.diceShade} />
    <rect x="24" y="15" width="2.2" height="2.2" fill={P.diceDot} />
    <rect x="27.4" y="18.4" width="2.2" height="2.2" fill={P.diceDot} />
    <rect x="30.8" y="21.8" width="2.2" height="2.2" fill={P.diceDot} />
    {/* キラキラ */}
    <rect x="31" y="4" width="2" height="6" fill={P.goldLight} />
    <rect x="29" y="6" width="6" height="2" fill={P.goldLight} />
  </svg>
);

/** ミニ8分割フォーチュンホイールアート（おすすめバナー＆サムネイル共通） */
export const PixelMiniWheelArt: React.FC<{ size?: number; className?: string }> = ({
  size = 128,
  className = '',
}) => {
  const colors = ASOBIBA_THEME.colors.wheelSegments;
  const cx = 50;
  const cy = 50;
  const r = 40;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      {/* 金色の外枠 */}
      <circle cx={cx} cy={cy} r={47} fill={ASOBIBA_THEME.colors.wheelOutline} />
      <circle cx={cx} cy={cy} r={44} fill={ASOBIBA_THEME.colors.wheelGoldRimOuter} />
      <circle cx={cx} cy={cy} r={41.5} fill={ASOBIBA_THEME.colors.wheelGoldRimInner} />

      {/* 8分割スライス */}
      {colors.map((color, i) => {
        const startDeg = i * 45 - 90 - 22.5;
        const endDeg = startDeg + 45;
        const rad1 = (startDeg * Math.PI) / 180;
        const rad2 = (endDeg * Math.PI) / 180;
        const x1 = cx + r * Math.cos(rad1);
        const y1 = cy + r * Math.sin(rad1);
        const x2 = cx + r * Math.cos(rad2);
        const y2 = cy + r * Math.sin(rad2);
        const pathData = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
        return (
          <path
            key={i}
            d={pathData}
            fill={color}
            stroke={ASOBIBA_THEME.colors.wheelOutline}
            strokeWidth="1.5"
          />
        );
      })}

      {/* 外周ペグ */}
      {Array.from({ length: 8 }).map((_, i) => {
        const deg = i * 45 - 90 - 22.5;
        const rad = (deg * Math.PI) / 180;
        const px = cx + 42.5 * Math.cos(rad);
        const py = cy + 42.5 * Math.sin(rad);
        return <circle key={i} cx={px} cy={py} r={2.2} fill={P.white} />;
      })}

      {/* 中央スターエンブレム */}
      <circle
        cx={cx}
        cy={cy}
        r={12}
        fill={ASOBIBA_THEME.colors.wheelGoldRimOuter}
        stroke={ASOBIBA_THEME.colors.wheelOutline}
        strokeWidth="2"
      />
      <polygon
        points="50,41 52.8,47 59,47.6 54.2,51.6 55.6,57.8 50,54.4 44.4,57.8 45.8,51.6 41,47.6 47.2,47"
        fill={P.goldLight}
        stroke={ASOBIBA_THEME.colors.wheelOutline}
        strokeWidth="1"
      />

      {/* 上部ポインター */}
      <polygon
        points="50,15 43,2 57,2"
        fill={P.roofRed}
        stroke={P.white}
        strokeWidth="1.8"
      />
    </svg>
  );
};

/** ヒーローメインビジュアル背景パノラマ（モックアップ忠実再現） */
export const PixelHeroPanoramaBackground: React.FC = () => (
  <svg
    viewBox="0 0 1200 380"
    preserveAspectRatio="xMidYMid slice"
    className="w-full h-full pixel-art block"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="asobibaHeroSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={P.skyTop} />
        <stop offset="65%" stopColor={P.skyMid} />
        <stop offset="100%" stopColor={P.skyLight} />
      </linearGradient>
    </defs>

    {/* 青空 */}
    <rect width="1200" height="380" fill="url(#asobibaHeroSky)" />

    {/* ドット絵の雲 */}
    <g fill={P.cloud}>
      <rect x="130" y="34" width="110" height="24" />
      <rect x="150" y="20" width="70" height="18" />
      <rect x="116" y="44" width="138" height="14" />

      <rect x="440" y="24" width="120" height="22" />
      <rect x="466" y="12" width="68" height="16" />

      <rect x="740" y="38" width="124" height="22" />
      <rect x="768" y="24" width="66" height="18" />

      <rect x="1030" y="28" width="116" height="24" />
      <rect x="1054" y="16" width="66" height="16" />
    </g>

    {/* 遠くの青い山々 */}
    <polygon points="0,240 160,115 320,240" fill={P.mountainFar} />
    <polygon points="220,240 420,125 620,240" fill={P.mountainMid} />
    <polygon points="620,240 840,120 1040,240" fill={P.mountainFar} />
    <polygon points="880,240 1070,108 1200,240" fill={P.mountainMid} />

    {/* 右側のお城と滝 */}
    <g transform="translate(945, 58)">
      {/* 崖と滝 */}
      <rect x="96" y="106" width="88" height="90" fill={P.grassDark} />
      <rect x="122" y="114" width="38" height="82" fill={P.waterfall} />
      <rect x="132" y="114" width="10" height="82" fill={P.waterfallFoam} />
      {/* 城本体 */}
      <rect x="28" y="64" width="104" height="58" fill={P.castleWall} stroke={P.inkSoft} strokeWidth="2" />
      <rect x="38" y="36" width="24" height="44" fill={P.castleWall} stroke={P.inkSoft} strokeWidth="2" />
      <rect x="98" y="36" width="24" height="44" fill={P.castleWall} stroke={P.inkSoft} strokeWidth="2" />
      <rect x="64" y="22" width="32" height="58" fill={P.castleWall} stroke={P.inkSoft} strokeWidth="2" />
      {/* 城の青い屋根と赤い旗 */}
      <polygon points="34,38 50,16 66,38" fill={P.castleRoof} stroke={P.inkSoft} strokeWidth="2" />
      <polygon points="94,38 110,16 126,38" fill={P.castleRoof} stroke={P.inkSoft} strokeWidth="2" />
      <polygon points="60,24 80,0 100,24" fill={P.castleRoof} stroke={P.inkSoft} strokeWidth="2" />
      <rect x="79" y="-12" width="3" height="14" fill={P.inkSoft} />
      <rect x="82" y="-12" width="14" height="8" fill={P.castleFlag} />
      {/* 門と窓 */}
      <rect x="72" y="92" width="16" height="30" fill={P.woodDark} />
      <rect x="46" y="48" width="8" height="12" fill={P.castleRoof} />
      <rect x="106" y="48" width="8" height="12" fill={P.castleRoof} />
    </g>

    {/* 緑の丘 */}
    <ellipse cx="220" cy="285" rx="340" ry="95" fill={P.grassMid} />
    <ellipse cx="960" cy="285" rx="360" ry="95" fill={P.grassMid} />
    <rect x="0" y="255" width="1200" height="125" fill={P.grassBright} />
    <rect x="0" y="335" width="1200" height="45" fill={P.grassMid} />

    {/* 中央の石畳の小道 */}
    <polygon points="535,255 665,255 745,380 455,380" fill={P.pathLight} />
    <g fill={P.pathDark}>
      <rect x="556" y="272" width="24" height="8" />
      <rect x="610" y="280" width="28" height="8" />
      <rect x="526" y="302" width="32" height="10" />
      <rect x="590" y="314" width="34" height="10" />
      <rect x="652" y="328" width="30" height="10" />
      <rect x="502" y="346" width="36" height="12" />
      <rect x="576" y="352" width="40" height="12" />
    </g>

    {/* 左側の赤い屋根のおうち */}
    <g transform="translate(0, 74)">
      <polygon points="-10,94 74,26 158,94" fill={P.roofRed} stroke={P.ink} strokeWidth="3" />
      <rect x="10" y="94" width="126" height="114" fill={P.wallCream} stroke={P.ink} strokeWidth="3" />
      <rect x="30" y="114" width="30" height="30" fill={P.windowGlow} stroke={P.woodDark} strokeWidth="3" />
      <rect x="82" y="114" width="30" height="30" fill={P.windowGlow} stroke={P.woodDark} strokeWidth="3" />
      <rect x="56" y="156" width="32" height="52" fill={P.woodMid} stroke={P.ink} strokeWidth="3" />
    </g>

    {/* 左側の木と木の看板 */}
    <g transform="translate(152, 160)">
      <rect x="16" y="42" width="18" height="44" fill={P.woodDark} />
      <rect x="0" y="10" width="52" height="38" fill={P.leafDark} />
      <rect x="6" y="0" width="40" height="30" fill={P.leafLight} />
    </g>

    {/* ASOBIBA 木製看板 */}
    <g transform="translate(86, 196)">
      <rect x="56" y="66" width="14" height="44" fill={P.woodDark} stroke={P.ink} strokeWidth="2" />
      <rect x="0" y="6" width="126" height="66" rx="4" fill={P.woodLight} stroke={P.ink} strokeWidth="3" />
      <rect x="8" y="14" width="110" height="50" fill={P.cream} stroke={P.woodMid} strokeWidth="2" />
      <text x="63" y="39" textAnchor="middle" fill={P.woodDark} fontSize="18" fontWeight="900">
        ASOBIBA
      </text>
      <text x="63" y="56" textAnchor="middle" fill={P.woodMid} fontSize="12" fontWeight="800">
        あそびば。
      </text>
    </g>

    {/* 手前の花畑 */}
    <g>
      {[
        { x: 40, y: 342, c: P.flowerPink },
        { x: 96, y: 356, c: P.flowerYellow },
        { x: 162, y: 344, c: P.flowerBlue },
        { x: 245, y: 354, c: P.flowerPink },
        { x: 382, y: 348, c: P.flowerYellow },
        { x: 816, y: 348, c: P.flowerPink },
        { x: 932, y: 354, c: P.flowerYellow },
        { x: 1094, y: 346, c: P.flowerPink },
        { x: 1152, y: 354, c: P.flowerBlue },
      ].map((f, idx) => (
        <g key={idx} transform={`translate(${f.x}, ${f.y})`}>
          <rect x="4" y="8" width="4" height="10" fill={P.grassDark} />
          <rect x="0" y="2" width="12" height="8" fill={f.c} />
          <rect x="4" y="4" width="4" height="4" fill={P.white} />
        </g>
      ))}
    </g>
  </svg>
);

/** 各ゲーム用 16bit ドット絵サムネイルコンポーネント */
export const GameThumbnailArt: React.FC<{ gameId: GameId; size?: number }> = ({
  gameId,
  size = 84,
}) => {
  switch (gameId) {
    case GameId.FORTUNE_WHEEL:
      return (
        <div
          style={{ width: size, height: size }}
          className="rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] bg-[var(--asobiba-featured-sky-top)] flex items-center justify-center overflow-hidden shrink-0"
        >
          <PixelMiniWheelArt size={Math.round(size * 0.88)} />
        </div>
      );

    case GameId.NUMBER_COMBINE:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill={P.skyMid} />
          <rect x="6" y="6" width="24" height="24" rx="3" fill={P.goldLight} stroke={P.ink} strokeWidth="2" />
          <text x="18" y="24" textAnchor="middle" fill={P.woodDark} fontSize="16" fontWeight="900">2</text>
          <rect x="34" y="6" width="24" height="24" rx="3" fill={P.hairBlueLight} stroke={P.ink} strokeWidth="2" />
          <text x="46" y="24" textAnchor="middle" fill={P.white} fontSize="16" fontWeight="900">4</text>
          <rect x="6" y="34" width="24" height="24" rx="3" fill={P.witchPurple} stroke={P.ink} strokeWidth="2" />
          <text x="18" y="52" textAnchor="middle" fill={P.white} fontSize="16" fontWeight="900">8</text>
          <rect x="34" y="34" width="24" height="24" rx="3" fill={P.roofRed} stroke={P.ink} strokeWidth="2" />
          <text x="46" y="52" textAnchor="middle" fill={P.white} fontSize="14" fontWeight="900">16</text>
        </svg>
      );

    case GameId.MEMORY_TEST:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill={P.skyLight} />
          <rect x="6" y="10" width="24" height="44" rx="3" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
          <rect x="9" y="13" width="18" height="38" fill={P.cardPurple} />
          <polygon points="18,24 20,29 25,29.5 21,33 22,38 18,35 14,38 15,33 11,29.5 16,29" fill={P.goldLight} />
          <rect x="34" y="10" width="24" height="44" rx="3" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
          <rect x="37" y="13" width="18" height="38" fill={P.cardPurple} />
          <polygon points="46,24 48,29 53,29.5 49,33 50,38 46,35 42,38 43,33 39,29.5 44,29" fill={P.goldLight} />
        </svg>
      );

    case GameId.SPOT_DIFFERENCE:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="44" fill={P.skyMid} />
          <rect y="44" width="64" height="20" fill={P.grassBright} />
          <line x1="32" y1="0" x2="32" y2="64" stroke={P.white} strokeWidth="2" />
          {/* 左の家 */}
          <polygon points="4,32 16,18 28,32" fill={P.roofRed} stroke={P.ink} strokeWidth="1.5" />
          <rect x="7" y="32" width="18" height="16" fill={P.wallCream} stroke={P.ink} strokeWidth="1.5" />
          <rect x="13" y="38" width="6" height="10" fill={P.woodMid} />
          {/* 右の家（違いあり＋赤丸） */}
          <polygon points="36,32 48,18 60,32" fill={P.roofRed} stroke={P.ink} strokeWidth="1.5" />
          <rect x="39" y="32" width="18" height="16" fill={P.wallCream} stroke={P.ink} strokeWidth="1.5" />
          <rect x="45" y="38" width="6" height="10" fill={P.tunicBlue} />
          <circle cx="48" cy="42" r="9" fill="none" stroke={P.alertRed} strokeWidth="2.5" />
        </svg>
      );

    case GameId.NUMBER_PUZZLE:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill={P.grassMid} />
          {[
            { n: '1', bg: P.goldLight, r: 0, c: 0 },
            { n: '2', bg: P.goldMid, r: 0, c: 1 },
            { n: '3', bg: P.goldLight, r: 0, c: 2 },
            { n: '4', bg: P.white, r: 1, c: 0 },
            { n: '5', bg: P.skyLight, r: 1, c: 1 },
            { n: '6', bg: P.hairBlueLight, r: 1, c: 2 },
            { n: '7', bg: P.witchPurple, r: 2, c: 0 },
            { n: '8', bg: P.flowerPink, r: 2, c: 1 },
            { n: '9', bg: P.roofRed, r: 2, c: 2 },
          ].map((tile) => {
            const x = 5 + tile.c * 18;
            const y = 5 + tile.r * 18;
            const darkText = tile.bg === P.goldLight || tile.bg === P.white || tile.bg === P.skyLight;
            return (
              <g key={tile.n}>
                <rect x={x} y={y} width="16" height="16" rx="2" fill={tile.bg} stroke={P.ink} strokeWidth="1.4" />
                <text
                  x={x + 8}
                  y={y + 12.5}
                  textAnchor="middle"
                  fill={darkText ? P.ink : P.white}
                  fontSize="11"
                  fontWeight="900"
                >
                  {tile.n}
                </text>
              </g>
            );
          })}
        </svg>
      );

    case GameId.MINI_SUDOKU:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill={P.cream} />
          <rect x="7" y="7" width="50" height="50" rx="3" fill={P.white} stroke={P.ink} strokeWidth="2.4" />
          <line x1="32" y1="7" x2="32" y2="57" stroke={P.ink} strokeWidth="2.4" />
          <line x1="7" y1="32" x2="57" y2="32" stroke={P.ink} strokeWidth="2.4" />
          <text x="19.5" y="25" textAnchor="middle" fill={P.ink} fontSize="16" fontWeight="900">1</text>
          <text x="44.5" y="25" textAnchor="middle" fill={P.witchPurple} fontSize="16" fontWeight="900">4</text>
          <text x="19.5" y="50" textAnchor="middle" fill={P.tunicBlue} fontSize="16" fontWeight="900">3</text>
          <text x="44.5" y="50" textAnchor="middle" fill={P.ink} fontSize="16" fontWeight="900">2</text>
          {/* 鉛筆アクセント */}
          <polygon points="48,44 58,34 62,38 52,48" fill={P.goldLight} stroke={P.ink} strokeWidth="1.4" />
          <polygon points="46,50 48,44 52,48" fill={P.skinLight} stroke={P.ink} strokeWidth="1.2" />
        </svg>
      );

    case GameId.COIN_CATCH:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="48" fill={P.skyMid} />
          <rect y="48" width="64" height="16" fill={P.grassBright} />
          {/* 大きなコイン */}
          <circle cx="22" cy="18" r="10" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
          <circle cx="22" cy="18" r="6.5" fill={P.goldLight} />
          <rect x="20.5" y="13.5" width="3" height="9" fill={P.goldDark} />
          {/* 通常コイン */}
          <circle cx="44" cy="14" r="6.5" fill={P.goldMid} stroke={P.ink} strokeWidth="1.8" />
          <circle cx="44" cy="14" r="4" fill={P.goldLight} />
          {/* ドクロ爆弾 */}
          <circle cx="46" cy="40" r="10" fill={P.catBlack} stroke={P.ink} strokeWidth="2" />
          <rect x="44" y="27" width="4" height="4" fill={P.woodLight} />
          <polygon points="47,23 51,26 48,29 53,29 48,32 46,27" fill={P.alertRed} />
          <circle cx="43" cy="39" r="2" fill={P.white} />
          <circle cx="49" cy="39" r="2" fill={P.white} />
          <rect x="43" y="43" width="6" height="2.2" fill={P.white} />
          {/* キャッチャー */}
          <rect x="10" y="44" width="18" height="10" rx="2" fill={P.witchPurple} stroke={P.ink} strokeWidth="1.8" />
          <rect x="13" y="40" width="12" height="5" fill={P.goldLight} stroke={P.ink} strokeWidth="1.4" />
        </svg>
      );

    case GameId.JUST_STOP:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill={P.cream} />
          {/* ゲージ本体 */}
          <rect x="5" y="31" width="54" height="16" rx="6" fill={P.ink} />
          <rect x="7" y="33" width="10" height="12" rx="4" fill={ASOBIBA_THEME.colors.gaugeMiss} />
          <rect x="17" y="33" width="7" height="12" fill={ASOBIBA_THEME.colors.gaugeGood} />
          <rect x="24" y="33" width="5" height="12" fill={ASOBIBA_THEME.colors.gaugeGreat} />
          <rect x="29" y="33" width="6" height="12" fill={ASOBIBA_THEME.colors.gaugePerfect} />
          <rect x="35" y="33" width="5" height="12" fill={ASOBIBA_THEME.colors.gaugeGreat} />
          <rect x="40" y="33" width="7" height="12" fill={ASOBIBA_THEME.colors.gaugeGood} />
          <rect x="47" y="33" width="10" height="12" rx="4" fill={ASOBIBA_THEME.colors.gaugeMiss} />
          {/* 中央矢印マーカー */}
          <polygon points="32,33 25,17 30,17 30,11 34,11 34,17 39,17" fill={P.white} stroke={P.ink} strokeWidth="2" />
          {/* キラキラ */}
          <rect x="14" y="14" width="3" height="8" fill={P.goldMid} />
          <rect x="47" y="14" width="3" height="8" fill={P.goldMid} />
        </svg>
      );

    case GameId.JANKEN_KING:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill={P.wallCream} />
          {/* じゃんけん吹き出し3種 */}
          <circle cx="17" cy="34" r="11" fill={P.white} stroke={P.ink} strokeWidth="2" />
          <rect x="12" y="29" width="10" height="10" rx="3" fill={P.skinLight} stroke={P.ink} strokeWidth="1.4" />
          <circle cx="32" cy="18" r="11" fill={P.white} stroke={P.ink} strokeWidth="2" />
          <rect x="28" y="11" width="3" height="8" fill={P.witchPurple} />
          <rect x="33" y="11" width="3" height="8" fill={P.witchPurple} />
          <rect x="28" y="17" width="8" height="6" rx="2" fill={P.witchPurple} />
          <circle cx="47" cy="34" r="11" fill={P.white} stroke={P.ink} strokeWidth="2" />
          <rect x="42" y="27" width="10" height="12" rx="2" fill={P.skinLight} stroke={P.ink} strokeWidth="1.4" />
          {/* 王冠スライム */}
          <polygon points="24,44 26,39 29,42 32,37 35,42 38,39 40,44" fill={P.goldMid} stroke={P.ink} strokeWidth="1.2" />
          <rect x="20" y="45" width="24" height="14" rx="6" fill={P.skyTop} stroke={P.ink} strokeWidth="2" />
          <rect x="26" y="49" width="3" height="4" fill={P.ink} />
          <rect x="35" y="49" width="3" height="4" fill={P.ink} />
          <rect x="29" y="54" width="6" height="2" fill={P.roofRed} />
        </svg>
      );

    case GameId.LUCKY_SLOT:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill={P.wallCream} />
          {/* スロット筐体 */}
          <rect x="7" y="16" width="44" height="36" rx="5" fill={P.witchPurple} stroke={P.ink} strokeWidth="2.4" />
          <rect x="18" y="9" width="22" height="8" rx="3" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
          {/* レバー */}
          <rect x="51" y="24" width="5" height="18" fill={P.ink} />
          <circle cx="55" cy="21" r="5" fill={P.roofRed} stroke={P.ink} strokeWidth="1.8" />
          {/* 3つのリール窓 */}
          {[11, 23, 35].map((rx, idx) => (
            <g key={idx}>
              <rect x={rx} y="23" width="10" height="22" rx="1.5" fill={P.white} stroke={P.ink} strokeWidth="1.5" />
              <text x={rx + 5} y="39" textAnchor="middle" fill={P.roofRed} fontSize="14" fontWeight="900">7</text>
            </g>
          ))}
        </svg>
      );

    case GameId.DAILY_TAROT:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill={ASOBIBA_THEME.colors.tarotBgDeep} />
          {/* 左カード（月） */}
          <g transform="rotate(-12 18 34)">
            <rect x="8" y="16" width="20" height="34" rx="2" fill={ASOBIBA_THEME.colors.tarotBgMid} stroke={ASOBIBA_THEME.colors.tarotGold} strokeWidth="2" />
            <circle cx="18" cy="31" r="5" fill={ASOBIBA_THEME.colors.tarotGold} />
            <circle cx="20.5" cy="29.5" r="4" fill={ASOBIBA_THEME.colors.tarotBgMid} />
          </g>
          {/* 右カード（星） */}
          <g transform="rotate(12 46 34)">
            <rect x="36" y="16" width="20" height="34" rx="2" fill={ASOBIBA_THEME.colors.tarotBgMid} stroke={ASOBIBA_THEME.colors.tarotGold} strokeWidth="2" />
            <polygon points="46,24 48,30 53,31 48,34 46,40 44,34 39,31 44,30" fill={ASOBIBA_THEME.colors.tarotGold} />
          </g>
          {/* 中央カード（太陽） */}
          <rect x="20" y="11" width="24" height="42" rx="3" fill={P.witchPurpleDark} stroke={ASOBIBA_THEME.colors.tarotGold} strokeWidth="2.4" />
          <circle cx="32" cy="29" r="7" fill={ASOBIBA_THEME.colors.tarotGold} />
          <circle cx="32" cy="29" r="4" fill={P.white} />
          <rect x="31" y="17" width="2" height="4" fill={ASOBIBA_THEME.colors.tarotGoldSoft} />
          <rect x="31" y="37" width="2" height="4" fill={ASOBIBA_THEME.colors.tarotGoldSoft} />
          <rect x="21" y="28" width="4" height="2" fill={ASOBIBA_THEME.colors.tarotGoldSoft} />
          <rect x="39" y="28" width="4" height="2" fill={ASOBIBA_THEME.colors.tarotGoldSoft} />
        </svg>
      );

    case GameId.COLOR_MEMORY:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="pixel-art rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] shrink-0"
          aria-hidden="true"
        >
          <rect width="64" height="64" fill={P.cream} />
          <rect x="6" y="6" width="24" height="24" rx="4" fill={ASOBIBA_THEME.colors.simonRed} stroke={P.ink} strokeWidth="2" />
          <rect x="10" y="10" width="6" height="4" fill={ASOBIBA_THEME.colors.simonRedGlow} />
          <rect x="34" y="6" width="24" height="24" rx="4" fill={ASOBIBA_THEME.colors.simonBlue} stroke={P.ink} strokeWidth="2" />
          <rect x="38" y="10" width="6" height="4" fill={ASOBIBA_THEME.colors.simonBlueGlow} />
          <rect x="6" y="34" width="24" height="24" rx="4" fill={ASOBIBA_THEME.colors.simonGreen} stroke={P.ink} strokeWidth="2" />
          <rect x="10" y="38" width="6" height="4" fill={ASOBIBA_THEME.colors.simonGreenGlow} />
          <rect x="34" y="34" width="24" height="24" rx="4" fill={ASOBIBA_THEME.colors.simonYellow} stroke={P.ink} strokeWidth="2" />
          <rect x="38" y="38" width="6" height="4" fill={ASOBIBA_THEME.colors.simonYellowGlow} />
        </svg>
      );

    case GameId.DICE_CHALLENGE:
    default:
      return (
        <div
          style={{ width: size, height: size }}
          className="rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border-strong)] bg-[var(--asobiba-featured-sky-bottom)] flex items-center justify-center overflow-hidden shrink-0"
        >
          <PixelDicePairArt size={Math.round(size * 0.92)} />
        </div>
      );
  }
};

/** 反射神経・アクションカテゴリー用のイナズマ＆コインアート */
export const PixelActionSprintArt: React.FC<{ size?: number; className?: string }> = ({
  size = 82,
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 40 32" className={`pixel-art ${className}`} aria-hidden="true">
    {/* 大きなイナズマ */}
    <polygon
      points="22,2 10,17 19,17 15,30 31,13 22,13"
      fill={P.goldLight}
      stroke={P.ink}
      strokeWidth="1.6"
      strokeLinejoin="miter"
    />
    {/* 輝くコイン */}
    <circle cx="8" cy="23" r="5" fill={P.goldMid} stroke={P.ink} strokeWidth="1.4" />
    <circle cx="8" cy="23" r="2.8" fill={P.goldLight} />
    {/* キラキラ */}
    <rect x="32" y="4" width="2" height="6" fill={P.cloverLight} />
    <rect x="30" y="6" width="6" height="2" fill={P.cloverLight} />
    <rect x="32" y="21" width="2" height="6" fill={P.goldMid} />
    <rect x="30" y="23" width="6" height="2" fill={P.goldMid} />
  </svg>
);
