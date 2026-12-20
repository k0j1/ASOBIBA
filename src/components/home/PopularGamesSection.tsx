/**
 * 人気ゲームランキングセクション
 * モックアップの金・銀・銅の王冠ランク付き3カラムランキングを再現します。
 */

import React from 'react';
import { GameDefinition } from '../../core/GameRegistry';
import { PixelCrownIcon, PixelRankCrownIcon } from '../common/PixelArtIcons';
import { GameThumbnailArt } from '../common/PixelScenes';
import { SectionRibbon } from '../common/SectionRibbon';
import { SpotlightTiltCard } from '../motion/SpotlightTiltCard';

export interface PopularGamesSectionProps {
  games: readonly GameDefinition[];
  onPlay: (game: GameDefinition) => void;
}

export const PopularGamesSection: React.FC<PopularGamesSectionProps> = ({ games, onPlay }) => {
  return (
    <section aria-label="人気ゲーム" className="w-full space-y-[var(--asobiba-space-sm)]">
      <SectionRibbon
        title="人気ゲーム"
        subtitle="みんながよく遊んでいるゲーム"
        color="gold"
        icon={<PixelCrownIcon size={22} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--asobiba-space-sm)]">
        {games.slice(0, 3).map((game, index) => {
          const rank = (index + 1) as 1 | 2 | 3;
          return (
            <SpotlightTiltCard
              key={game.id}
              as="button"
              maxTiltDeg={3}
              onClick={() => onPlay(game)}
              className="asobiba-card asobiba-card-interactive p-[var(--asobiba-space-sm)] flex items-center gap-[var(--asobiba-space-xs)] text-left cursor-pointer w-full"
            >
              <div className="relative z-10 shrink-0">
                <PixelRankCrownIcon rank={rank} size={36} />
              </div>
              <div className="relative z-10 shrink-0">
                <GameThumbnailArt gameId={game.id} size={54} />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <h3 className="font-black text-[length:var(--asobiba-text-sm)] sm:text-[length:var(--asobiba-text-base)] text-[var(--asobiba-text-primary)] truncate">
                  {game.title}
                </h3>
                <p className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-secondary)] truncate mt-[2px]">
                  {game.shortDescription}
                </p>
              </div>
            </SpotlightTiltCard>
          );
        })}
      </div>
    </section>
  );
};
