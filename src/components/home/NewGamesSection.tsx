/**
 * 新着ゲームセクション
 * モックアップの青紫トレイ＋赤いNEWラベル付き3枚カードを再現します。
 */

import React from 'react';
import { GameDefinition } from '../../core/GameRegistry';
import { PixelStarIcon } from '../common/PixelArtIcons';
import { GameThumbnailArt } from '../common/PixelScenes';
import { SectionRibbon } from '../common/SectionRibbon';
import { SpotlightTiltCard } from '../motion/SpotlightTiltCard';

export interface NewGamesSectionProps {
  games: readonly GameDefinition[];
  onPlay: (game: GameDefinition) => void;
}

export const NewGamesSection: React.FC<NewGamesSectionProps> = ({ games, onPlay }) => {
  return (
    <section aria-label="新着ゲーム" className="w-full space-y-[var(--asobiba-space-sm)]">
      <SectionRibbon
        title="新着ゲーム"
        subtitle="あたらしく追加されたゲーム"
        color="indigo"
        icon={<PixelStarIcon size={20} />}
      />

      <div className="asobiba-new-tray p-[var(--asobiba-space-sm)] sm:p-[var(--asobiba-space-md)] grid grid-cols-1 md:grid-cols-3 gap-[var(--asobiba-space-sm)]">
        {games.map((game) => (
          <SpotlightTiltCard
            key={game.id}
            as="button"
            maxTiltDeg={2.8}
            onClick={() => onPlay(game)}
            className="asobiba-card asobiba-card-interactive p-[var(--asobiba-space-xs)] sm:p-[var(--asobiba-space-sm)] flex items-center gap-[var(--asobiba-space-sm)] text-left cursor-pointer w-full"
          >
            <div className="relative z-10 shrink-0">
              <GameThumbnailArt gameId={game.id} size={56} />
            </div>
            <div className="relative z-10 min-w-0 flex-1">
              <div className="flex items-center gap-[var(--asobiba-space-xs)]">
                <span className="px-[6px] py-[1px] rounded-[var(--asobiba-radius-xs)] text-[length:var(--asobiba-text-xs)] font-black bg-[var(--asobiba-badge-new-bg)] text-[var(--asobiba-badge-new-text)] shrink-0">
                  NEW
                </span>
                <span className="font-black text-[length:var(--asobiba-text-sm)] sm:text-[length:var(--asobiba-text-base)] text-[var(--asobiba-text-primary)] truncate">
                  {game.title}
                </span>
              </div>
              <p className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-secondary)] truncate mt-[2px]">
                {game.shortDescription}
              </p>
            </div>
          </SpotlightTiltCard>
        ))}
      </div>
    </section>
  );
};
