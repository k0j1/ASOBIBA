/**
 * おすすめゲーム（フォーチュンホイール）スポットライトセクション
 * モックアップの赤いリボン見出し＋青空バナー＋魔法使い＆ルーレット＋ピンクの「今すぐ遊ぶ」ボタンを構成します。
 */

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppConfig } from '../../core/AppConfig';
import { GameDefinition } from '../../core/GameRegistry';
import { PixelCrownIcon, PixelPlayTriangleIcon } from '../common/PixelArtIcons';
import { PixelMiniWheelArt, PixelWitchSprite } from '../common/PixelScenes';
import { RetroButton } from '../common/RetroButton';
import { SectionRibbon } from '../common/SectionRibbon';
import { ShaderBackdrop } from '../motion/ShaderBackdrop';

export interface FeaturedGameCardProps {
  game: GameDefinition;
  onPlayGame: (game: GameDefinition) => void;
}

export const FeaturedGameCard: React.FC<FeaturedGameCardProps> = ({ game, onPlayGame }) => {
  const reducedMotion = useReducedMotion();
  const [wizardLoadError, setWizardLoadError] = useState<boolean>(false);
  const wizardSrc = AppConfig.resolvePublicAsset(AppConfig.FEATURED_ASSETS.wizardCharacter);

  return (
    <section aria-label="おすすめゲーム" className="w-full">
      <div className="mb-[-14px] relative z-[var(--asobiba-z-ribbon)] pl-[var(--asobiba-space-sm)]">
        <SectionRibbon
          title="おすすめゲーム"
          color="red"
          icon={<PixelCrownIcon size={22} />}
          showDivider={false}
        />
      </div>

      <div className="asobiba-featured-frame p-[var(--asobiba-space-sm)] sm:p-[var(--asobiba-space-md)] pt-[var(--asobiba-space-lg)]">
        <div className="asobiba-featured-sky relative overflow-hidden px-[var(--asobiba-space-md)] sm:px-[var(--asobiba-space-xl)] py-[var(--asobiba-space-lg)] flex flex-col md:flex-row items-center justify-between gap-[var(--asobiba-space-lg)]">
          {/* WebGL リアルタイム空シェーダー背景 */}
          <ShaderBackdrop preset="sky-shimmer" opacity={0.45} />

          {/* 左側：魔法使いキャラクター＋8分割ルーレット（image-1.webp準拠の横並び配置） */}
          <div className="relative z-10 flex items-end justify-center gap-[var(--asobiba-space-sm)] sm:gap-[var(--asobiba-space-md)] shrink-0">
            {wizardLoadError ? (
              <PixelWitchSprite size={102} className="asobiba-animate-float shrink-0" />
            ) : (
              <img
                src={wizardSrc}
                alt="ASOBIBAのドット絵の魔法使いキャラクター"
                referrerPolicy="no-referrer"
                onError={() => {
                  console.error(
                    '[FeaturedGameCard] 魔法使いキャラクター画像の読み込みに失敗したためフォールバック描画を使用します:',
                    wizardSrc
                  );
                  setWizardLoadError(true);
                }}
                className="asobiba-featured-wizard pixel-art asobiba-animate-float select-none shrink-0"
              />
            )}
            <motion.div
              whileHover={reducedMotion ? undefined : { rotate: 28, scale: 1.04 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="shrink-0"
            >
              <PixelMiniWheelArt size={156} className="drop-shadow-md shrink-0" />
            </motion.div>
          </div>

          {/* 右側：タイトル・説明文・今すぐ遊ぶボタン */}
          <div className="relative z-10 flex-1 flex flex-col items-center md:items-start text-center md:text-left">
            <h3 className="asobiba-title-outline-indigo font-black tracking-tight text-[length:var(--asobiba-text-xl)] sm:text-[length:var(--asobiba-text-xxl)] leading-tight">
              {game.title}
            </h3>

            <div className="mt-[var(--asobiba-space-sm)] flex flex-col lg:flex-row items-center lg:items-end justify-between gap-[var(--asobiba-space-md)] w-full">
              <p className="font-extrabold text-[length:var(--asobiba-text-sm)] sm:text-[length:var(--asobiba-text-base)] text-[var(--asobiba-text-primary)] leading-relaxed max-w-md">
                今日の運勢をルーレットで占おう！
                <br />
                大吉？それとも超ラッキー？
                <br />
                さっそく回してみよう！
              </p>

              <RetroButton
                variant="pink"
                size="lg"
                onClick={() => onPlayGame(game)}
                iconLeft={<PixelPlayTriangleIcon size={16} />}
                className="shrink-0"
              >
                今すぐ遊ぶ
              </RetroButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
