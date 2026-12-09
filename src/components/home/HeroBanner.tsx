/**
 * トップページ ヒーローメインビジュアルコンポーネント
 * 添付の背景画像およびキャラクター画像（冒険少年・黒猫）を ASOBIBA.png の構成に合わせて配置し、
 * ASOBIBAタイトルロゴ・バージョン表示・「▶ ゲームを探す」CTAを表示します。
 */

import React, { useState } from 'react';
import { AppConfig } from '../../core/AppConfig';
import { PixelPlayTriangleIcon, PixelSparkleIcon } from '../common/PixelArtIcons';
import {
  PixelAdventurerBoySprite,
  PixelCatSprite,
  PixelHeroPanoramaBackground,
} from '../common/PixelScenes';
import { RetroButton } from '../common/RetroButton';

export interface HeroBannerProps {
  onExploreGames: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ onExploreGames }) => {
  const [bgLoadError, setBgLoadError] = useState<boolean>(false);
  const [boyLoadError, setBoyLoadError] = useState<boolean>(false);
  const [catLoadError, setCatLoadError] = useState<boolean>(false);

  const bgSrc = AppConfig.resolvePublicAsset(AppConfig.HERO_ASSETS.background);
  const boySrc = AppConfig.resolvePublicAsset(AppConfig.HERO_ASSETS.boyCharacter);
  const catSrc = AppConfig.resolvePublicAsset(AppConfig.HERO_ASSETS.catCharacter);

  return (
    <section
      aria-label="ASOBIBA メインビジュアル"
      className="asobiba-hero-section relative w-full overflow-hidden border-b-4 border-[var(--asobiba-footer-grass-dark)] flex flex-col justify-between"
    >
      {/* 背景パノラマ画像（読み込み失敗時はドット絵SVGパノラマへフォールバック） */}
      <div className="absolute inset-0">
        {bgLoadError ? (
          <PixelHeroPanoramaBackground />
        ) : (
          <img
            src={bgSrc}
            alt="ASOBIBAのドット絵ミニゲーム広場とゲーム屋台が並ぶ草原の背景"
            referrerPolicy="no-referrer"
            onError={() => {
              console.error('[HeroBanner] 背景画像の読み込みに失敗したためフォールバック描画を使用します:', bgSrc);
              setBgLoadError(true);
            }}
            className="asobiba-hero-bg-img pixel-art w-full h-full block select-none"
          />
        )}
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
        </div>

        {/* 下部：冒険少年（左）・メインCTAボタン（中央）・黒猫（右）を ASOBIBA.png の配置で整列 */}
        <div className="mt-[var(--asobiba-space-sm)] md:mt-[var(--asobiba-space-md)] w-full grid grid-cols-[1fr_auto_1fr] items-end gap-[var(--asobiba-space-xs)] sm:gap-[var(--asobiba-space-md)]">
          {/* 左側：コントローラーを持つ冒険少年 */}
          <div className="flex items-end justify-end pr-[var(--asobiba-space-xxs)] sm:pr-[var(--asobiba-space-sm)]">
            {boyLoadError ? (
              <PixelAdventurerBoySprite size={96} className="asobiba-animate-float" />
            ) : (
              <img
                src={boySrc}
                alt="ゲームコントローラーを掲げるASOBIBAの冒険少年キャラクター"
                referrerPolicy="no-referrer"
                onError={() => {
                  console.error('[HeroBanner] 少年キャラクター画像の読み込みに失敗しました:', boySrc);
                  setBoyLoadError(true);
                }}
                className="asobiba-hero-boy pixel-art asobiba-animate-float select-none"
              />
            )}
          </div>

          {/* 中央：ゲームを探すCTAボタン（ロゴ中央直下に固定） */}
          <div className="pb-[var(--asobiba-space-sm)] sm:pb-[var(--asobiba-space-md)] shrink-0">
            <RetroButton
              variant="pink"
              size="lg"
              onClick={onExploreGames}
              iconLeft={<PixelPlayTriangleIcon size={16} />}
            >
              ゲームを探す
            </RetroButton>
          </div>

          {/* 右側：かわいい黒猫キャラクター */}
          <div className="flex items-end justify-start pl-[var(--asobiba-space-xxs)] sm:pl-[var(--asobiba-space-sm)] pb-[var(--asobiba-space-xs)]">
            {catLoadError ? (
              <PixelCatSprite size={52} />
            ) : (
              <img
                src={catSrc}
                alt="ASOBIBAのドット絵の黒猫キャラクター"
                referrerPolicy="no-referrer"
                onError={() => {
                  console.error('[HeroBanner] 猫キャラクター画像の読み込みに失敗しました:', catSrc);
                  setCatLoadError(true);
                }}
                className="asobiba-hero-cat pixel-art select-none"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

