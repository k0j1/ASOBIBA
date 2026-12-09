/**
 * トップページ ヒーローメインビジュアルコンポーネント
 * RPG風の草原・お城・家・看板・キャラクター群・ASOBIBAタイトルロゴ・バージョン表示・「▶ ゲームを探す」CTAを配置します。
 */

import React from 'react';
import { AppConfig } from '../../core/AppConfig';
import { PixelPlayTriangleIcon, PixelSparkleIcon } from '../common/PixelArtIcons';
import {
  PixelAdventurerBoySprite,
  PixelCatSprite,
  PixelHeroPanoramaBackground,
  PixelTreasureChestSprite,
  PixelWitchSprite,
} from '../common/PixelScenes';
import { RetroButton } from '../common/RetroButton';

export interface HeroBannerProps {
  onExploreGames: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onExploreGames }) => {
  return (
    <section
      aria-label="ASOBIBA メインビジュアル"
      className="relative w-full overflow-hidden border-b-4 border-[var(--asobiba-footer-grass-dark)]"
    >
      {/* 背景パノラマ */}
      <div className="absolute inset-0">
        <PixelHeroPanoramaBackground />
      </div>

      {/* 前景コンテンツ */}
      <div className="relative asobiba-container py-[var(--asobiba-space-xl)] md:py-[var(--asobiba-space-xxl)] flex flex-col items-center text-center">
        {/* バージョン表示（タイトル画面右上に視認しやすく配置） */}
        <div className="self-end mb-[var(--asobiba-space-xs)]">
          <span className="font-pixel text-[length:var(--asobiba-text-xs)] font-bold px-[var(--asobiba-space-xs)] py-[2px] rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-nav-bg)] text-[var(--asobiba-outline-brown)] border-2 border-[var(--asobiba-nav-border)]">
            Ver. {AppConfig.VERSION}
          </span>
        </div>

        {/* 中央ロゴプレート */}
        <div className="relative inline-flex flex-col items-center">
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

          {/* メインCTAボタンと両脇キャラクター */}
          <div className="mt-[var(--asobiba-space-md)] w-full flex items-end justify-center gap-[var(--asobiba-space-md)] sm:gap-[var(--asobiba-space-xl)]">
            <div className="hidden sm:flex items-end">
              <PixelAdventurerBoySprite size={86} className="asobiba-animate-float" />
            </div>

            <div className="pb-[var(--asobiba-space-xs)]">
              <RetroButton
                variant="pink"
                size="lg"
                onClick={onExploreGames}
                iconLeft={<PixelPlayTriangleIcon size={16} />}
              >
                ゲームを探す
              </RetroButton>
            </div>

            <div className="hidden sm:flex items-end gap-[var(--asobiba-space-xxs)]">
              <PixelCatSprite size={46} />
              <PixelWitchSprite size={88} className="asobiba-animate-float" />
              <PixelTreasureChestSprite size={56} className="hidden md:block" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
