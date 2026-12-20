/**
 * ゲーム一覧用カードコンポーネント
 * 3×2 グリッドの各カードとして、サムネイル・タイトル・説明文・オレンジの「▶ 遊ぶ」ボタンを表示します。
 */

import React from 'react';
import { GameDefinition } from '../../core/GameRegistry';
import { PixelPlayTriangleIcon } from '../common/PixelArtIcons';
import { GameThumbnailArt } from '../common/PixelScenes';
import { RetroButton } from '../common/RetroButton';
import { SpotlightTiltCard } from '../motion/SpotlightTiltCard';

export interface GameCardProps {
  game: GameDefinition;
  onPlay: (game: GameDefinition) => void;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onPlay }) => {
  return (
    <SpotlightTiltCard
      as="article"
      maxTiltDeg={3.2}
      className="asobiba-card asobiba-card-interactive p-[var(--asobiba-space-sm)] sm:p-[var(--asobiba-space-md)] flex items-center gap-[var(--asobiba-space-sm)]"
    >
      <button
        type="button"
        onClick={() => onPlay(game)}
        className="relative z-10 shrink-0 cursor-pointer"
        aria-label={`${game.title}を遊ぶ`}
      >
        <GameThumbnailArt gameId={game.id} size={86} />
      </button>

      <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-between gap-[var(--asobiba-space-xs)]">
        <div>
          <h3 className="font-black text-[length:var(--asobiba-text-base)] sm:text-[length:var(--asobiba-text-md)] text-[var(--asobiba-text-primary)] leading-snug truncate">
            {game.title}
          </h3>
          <p className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-secondary)] leading-snug mt-[2px] line-clamp-2">
            {game.shortDescription}
          </p>
        </div>

        <div>
          <RetroButton
            variant="orange"
            size="sm"
            onClick={() => onPlay(game)}
            iconLeft={<PixelPlayTriangleIcon size={11} />}
            className="w-full sm:w-auto min-w-[108px]"
          >
            遊ぶ
          </RetroButton>
        </div>
      </div>
    </SpotlightTiltCard>
  );
};
