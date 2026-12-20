/**
 * トップページ ヒーローメインビジュアルコンポーネント
 * 添付の背景画像およびキャラクター画像（冒険少年・黒猫）を ASOBIBA.png の構成に合わせて配置し、
 * ASOBIBAタイトルロゴ・バージョン表示・「▶ ゲームを探す」CTAを表示します。
 */

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppConfig } from '../../core/AppConfig';
import { PixelPlayTriangleIcon, PixelSparkleIcon } from '../common/PixelArtIcons';
import {
  PixelAdventurerBoySprite,
  PixelCatSprite,
  PixelHeroPanoramaBackground,
} from '../common/PixelScenes';
import { ResilientImage } from '../common/ResilientImage';
import { RetroButton } from '../common/RetroButton';
import { ShaderBackdrop } from '../motion/ShaderBackdrop';

export interface HeroBannerProps {
  onExploreGames: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onExploreGames }) => {
  const reducedMotion = useReducedMotion();

  return (
    <section
      aria-label="ASOBIBA メインビジュアル"
      className="asobiba-hero-section relative w-full overflow-hidden border-b-4 border-[var(--asobiba-footer-grass-dark)] flex flex-col justify-between"
    >
      {/* 背景パノラマ画像（読み込み失敗時はドット絵SVGパノラマへフォールバック） */}
      <div className="absolute inset-0">
        <ResilientImage
          relativePath={AppConfig.HERO_ASSETS.background}
          alt="ASOBIBAのドット絵ミニゲーム広場とゲーム屋台が並ぶ草原の背景"
          logContext="HeroBanner"
          className="asobiba-hero-bg-img pixel-art w-full h-full block select-none"
          fallback={<PixelHeroPanoramaBackground />}
        />
        {/* WebGL リアルタイム空光彩シェーダー（shaders.paper.design 参考の柔らかな大気レイヤー） */}
        <ShaderBackdrop preset="sky-shimmer" opacity={0.22} className="mix-blend-soft-light" />
      </div>

      {/* 前景コンテンツ */}
      <div className="relative asobiba-container flex-1 pt-[var(--asobiba-space-md)] pb-[var(--asobiba-space-lg)] md:pt-[var(--asobiba-space-lg)] md:pb-[var(--asobiba-space-xl)] flex flex-col items-center justify-between text-center">
        {/* バージョン表示（タイトル画面右上に視認しやすく配置） */}
        <div className="w-full flex justify-end mb-[var(--asobiba-space-xs)]">
          <span className="font-pixel text-[length:var(--asobiba-text-xs)] font-bold px-[var(--asobiba-space-sm)] py-[2px] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-nav-bg)] text-[var(--asobiba-outline-brown)] border-2 border-[var(--asobiba-nav-border)] shadow-[var(--asobiba-shadow-card)]">
            Ver. {AppConfig.VERSION}
          </span>
        </div>

        {/* 中央ロゴプレート＆キャッチコピー */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="relative inline-flex flex-col items-center"
        >
          <div className="flex items-center gap-[var(--asobiba-space-xs)]">
            <PixelSparkleIcon size={24} className="asobiba-animate-float" />
            <div className="px-[var(--asobiba-space-xl)] py-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-xl)] bg-[var(--asobiba-header-bottom)] border-4 border-[var(--asobiba-footer-grass-dark)] shadow-[var(--asobiba-shadow-featured)]">
              <h1 className="asobiba-logo-outline font-black tracking-tight text-[length:var(--asobiba-text-hero)] leading-none">
                {AppConfig.SITE_NAME}
              </h1>
              <p className="asobiba-ribbon-text font-black text-[length:var(--asobiba-text-lg)] mt-[var(--asobiba-space-xxs)]">
                {AppConfig.SITE_NAME_JA}
              </p>
            </div>
            <PixelSparkleIcon size={24} className="asobiba-animate-float" />
          </div>

          {/* クリーム色キャッチコピーリボン */}
          <div className="mt-[var(--asobiba-space-sm)] px-[var(--asobiba-space-lg)] py-[var(--asobiba-space-xs)] rounded-[var(--asobiba-radius-full)] bg-[var(--asobiba-nav-bg)] border-2 border-[var(--asobiba-card-border-strong)] shadow-[var(--asobiba-shadow-card)]">
            <p className="font-black text-[length:var(--asobiba-text-sm)] sm:text-[length:var(--asobiba-text-base)] text-[var(--asobiba-outline-brown)]">
              {AppConfig.HERO_SUBTITLE}
            </p>
          </div>
        </motion.div>

        {/* 下部：冒険少年（左）・メインCTAボタン（中央）・黒猫（右）を ASOBIBA.png の配置で整列 */}
        <div className="mt-[var(--asobiba-space-sm)] md:mt-[var(--asobiba-space-md)] w-full grid grid-cols-[1fr_auto_1fr] items-end gap-[var(--asobiba-space-xs)] sm:gap-[var(--asobiba-space-md)]">
          {/* 左側：コントローラーを持つ冒険少年 */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.36, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-end justify-end pr-[var(--asobiba-space-xxs)] sm:pr-[var(--asobiba-space-sm)]"
          >
            <ResilientImage
              relativePath={AppConfig.HERO_ASSETS.boyCharacter}
              alt="ゲームコントローラーを掲げるASOBIBAの冒険少年キャラクター"
              logContext="HeroBanner"
              className="asobiba-hero-boy pixel-art asobiba-animate-float select-none"
              fallback={<PixelAdventurerBoySprite size={96} className="asobiba-animate-float" />}
            />
          </motion.div>

          {/* 中央：ゲームを探すCTAボタン（ロゴ中央直下に固定） */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="pb-[var(--asobiba-space-sm)] sm:pb-[var(--asobiba-space-md)] shrink-0"
          >
            <RetroButton
              variant="pink"
              size="lg"
              onClick={onExploreGames}
              iconLeft={<PixelPlayTriangleIcon size={16} />}
            >
              ゲームを探す
            </RetroButton>
          </motion.div>

          {/* 右側：かわいい黒猫キャラクター */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.36, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-end justify-start pl-[var(--asobiba-space-xxs)] sm:pl-[var(--asobiba-space-sm)] pb-[var(--asobiba-space-xs)]"
          >
            <ResilientImage
              relativePath={AppConfig.HERO_ASSETS.catCharacter}
              alt="ASOBIBAのドット絵の黒猫キャラクター"
              logContext="HeroBanner"
              className="asobiba-hero-cat pixel-art select-none"
              fallback={<PixelCatSprite size={52} />}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

