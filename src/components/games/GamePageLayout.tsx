/**
 * ゲーム個別ページ共通レイアウトコンポーネント（仕様書 §4-1 準拠）
 * ゲームタイトル、効果音ON/OFF切り替え、ゲーム画面、操作方法、広告スペース、関連ゲームへのリンクを統一配置します。
 */

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { GameDefinition } from '../../core/GameRegistry';
import { AdSlot } from '../common/AdSlot';
import { PixelGamepadIcon, PixelVolumeIcon } from '../common/PixelArtIcons';
import { RetroButton } from '../common/RetroButton';
import { SectionRibbon } from '../common/SectionRibbon';
import { GameCard } from '../home/GameCard';

export interface GamePageLayoutProps {
  game: GameDefinition;
  relatedGames: readonly GameDefinition[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onBackHome: () => void;
  onSelectGame: (game: GameDefinition) => void;
  children: React.ReactNode;
}

export const GamePageLayout: React.FC<GamePageLayoutProps> = ({
  game,
  relatedGames,
  soundEnabled,
  onToggleSound,
  onBackHome,
  onSelectGame,
  children,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <div className="asobiba-container py-[var(--asobiba-space-lg)] space-y-[var(--asobiba-space-xl)]">
      {/* 上部バー：戻るボタン＆効果音トグル */}
      <div className="flex flex-wrap items-center justify-between gap-[var(--asobiba-space-sm)]">
        <RetroButton variant="cream" size="sm" onClick={onBackHome}>
          ← トップへ戻る
        </RetroButton>

        <div className="flex items-center gap-[var(--asobiba-space-sm)]">
          <span className="text-[length:var(--asobiba-text-xs)] sm:text-[length:var(--asobiba-text-sm)] font-bold text-[var(--asobiba-text-muted)]">
            {game.categoryLabel} · 目安 {game.estimatedTime}
          </span>
          <RetroButton
            variant="cream"
            size="sm"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            iconLeft={<PixelVolumeIcon enabled={soundEnabled} size={18} />}
          >
            効果音：{soundEnabled ? 'ON' : 'OFF'}
          </RetroButton>
        </div>
      </div>

      {/* ゲームタイトルヘッダー */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="text-center space-y-[var(--asobiba-space-xxs)]"
      >
        <p className="font-pixel text-[length:var(--asobiba-text-xs)] font-bold tracking-widest text-[var(--asobiba-card-border-strong)]">
          {game.subtitle}
        </p>
        <h1 className="asobiba-title-outline-indigo font-black text-[length:var(--asobiba-text-xl)] sm:text-[length:var(--asobiba-text-xxl)]">
          {game.title}
        </h1>
        <p className="text-[length:var(--asobiba-text-sm)] sm:text-[length:var(--asobiba-text-base)] font-bold text-[var(--asobiba-text-secondary)] max-w-2xl mx-auto">
          {game.description}
        </p>
      </motion.div>

      {/* ゲーム本体ステージ */}
      <motion.section
        initial={reducedMotion ? false : { opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.26, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
        aria-label={`${game.title} ゲーム画面`}
      >
        {children}
      </motion.section>

      {/* 操作方法・遊び方 */}
      <section aria-label="操作方法" className="asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-lg)] space-y-[var(--asobiba-space-sm)]">
        <h2 className="font-black text-[length:var(--asobiba-text-md)] text-[var(--asobiba-text-primary)]">
          あそびかた・操作方法
        </h2>
        <ol className="list-decimal pl-5 space-y-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-sm)] font-bold text-[var(--asobiba-text-secondary)] leading-relaxed">
          {game.controlsGuide.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ol>
      </section>

      {/* 広告スペース（操作ボタンから離して配置：仕様書 §9-2） */}
      <AdSlot compact />

      {/* 関連ゲーム */}
      <section aria-label="関連ゲーム" className="space-y-[var(--asobiba-space-md)]">
        <SectionRibbon
          title="ほかのゲームも遊ぼう！"
          color="orange"
          icon={<PixelGamepadIcon size={20} />}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--asobiba-space-md)]">
          {relatedGames.map((rel) => (
            <GameCard key={rel.id} game={rel} onPlay={onSelectGame} />
          ))}
        </div>
      </section>
    </div>
  );
};
