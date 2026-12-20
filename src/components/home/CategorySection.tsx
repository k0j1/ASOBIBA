/**
 * ゲームカテゴリーセクション（脳トレ・パズル / 反射神経・アクション / 運試しゲーム）
 * 3つのゲームカテゴリーカードを統一されたレトロRPGスタイルで表示します。
 */

import React from 'react';
import { ChevronRight } from 'lucide-react';
import { GameCategoryId } from '../../core/AppConfig';
import {
  PixelBoltIcon,
  PixelBrainIcon,
  PixelCloverIcon,
  PixelGamepadIcon,
} from '../common/PixelArtIcons';
import {
  PixelActionSprintArt,
  PixelDicePairArt,
  PixelScholarBoySprite,
} from '../common/PixelScenes';
import { SectionRibbon } from '../common/SectionRibbon';
import { SpotlightTiltCard } from '../motion/SpotlightTiltCard';

export interface CategorySectionProps {
  onSelectCategory: (category: GameCategoryId) => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({ onSelectCategory }) => {
  return (
    <section aria-label="ゲームカテゴリー" className="w-full space-y-[var(--asobiba-space-md)]">
      <SectionRibbon
        title="ゲームカテゴリー"
        color="purple"
        icon={<PixelGamepadIcon size={22} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--asobiba-space-md)]">
        {/* 脳トレ・パズル */}
        <SpotlightTiltCard
          as="button"
          maxTiltDeg={3}
          onClick={() => onSelectCategory(GameCategoryId.BRAIN_PUZZLE)}
          className="asobiba-category-brain p-[var(--asobiba-space-md)] flex items-center justify-between gap-[var(--asobiba-space-sm)] text-left cursor-pointer w-full"
        >
          <div className="relative z-10 flex items-center gap-[var(--asobiba-space-sm)] min-w-0">
            <div className="shrink-0">
              <PixelBrainIcon size={44} />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-[length:var(--asobiba-text-md)] sm:text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-cat-brain-title)]">
                脳トレ・パズル
              </h3>
              <p className="font-bold text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-text-secondary)] mt-[var(--asobiba-space-xxs)]">
                考えてスッキリ！
                <br />
                頭をつかうゲーム
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-end gap-[var(--asobiba-space-xs)] shrink-0">
            <PixelScholarBoySprite size={62} className="hidden xl:block" />
            <span className="asobiba-btn-blue w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0">
              <ChevronRight size={20} strokeWidth={3} />
            </span>
          </div>
        </SpotlightTiltCard>

        {/* 反射神経・アクション */}
        <SpotlightTiltCard
          as="button"
          maxTiltDeg={3}
          onClick={() => onSelectCategory(GameCategoryId.ACTION_REFLEX)}
          className="asobiba-category-action p-[var(--asobiba-space-md)] flex items-center justify-between gap-[var(--asobiba-space-sm)] text-left cursor-pointer w-full"
        >
          <div className="relative z-10 flex items-center gap-[var(--asobiba-space-sm)] min-w-0">
            <div className="shrink-0">
              <PixelBoltIcon size={44} />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-[length:var(--asobiba-text-md)] sm:text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-cat-action-title)]">
                反射・アクション
              </h3>
              <p className="font-bold text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-text-secondary)] mt-[var(--asobiba-space-xxs)]">
                すばやく反応！
                <br />
                タイミング＆アクション
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-end gap-[var(--asobiba-space-xs)] shrink-0">
            <PixelActionSprintArt size={62} className="hidden xl:block" />
            <span className="asobiba-btn-blue w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0">
              <ChevronRight size={20} strokeWidth={3} />
            </span>
          </div>
        </SpotlightTiltCard>

        {/* 運試しゲーム */}
        <SpotlightTiltCard
          as="button"
          maxTiltDeg={3}
          onClick={() => onSelectCategory(GameCategoryId.LUCK)}
          className="asobiba-category-luck p-[var(--asobiba-space-md)] flex items-center justify-between gap-[var(--asobiba-space-sm)] text-left cursor-pointer w-full"
        >
          <div className="relative z-10 flex items-center gap-[var(--asobiba-space-sm)] min-w-0">
            <div className="shrink-0">
              <PixelCloverIcon size={44} />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-[length:var(--asobiba-text-md)] sm:text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-cat-luck-title)]">
                運試し・占い
              </h3>
              <p className="font-bold text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-text-secondary)] mt-[var(--asobiba-space-xxs)]">
                運を試してワクワク！
                <br />
                ドキドキ＆タロット占い
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-end gap-[var(--asobiba-space-xs)] shrink-0">
            <PixelDicePairArt size={62} className="hidden xl:block" />
            <span className="asobiba-btn-orange w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0">
              <ChevronRight size={20} strokeWidth={3} />
            </span>
          </div>
        </SpotlightTiltCard>
      </div>
    </section>
  );
};
