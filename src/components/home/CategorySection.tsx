/**
 * ゲームカテゴリーセクション（脳トレ・パズル / 運試しゲーム）
 * モックアップの2カラム大型カテゴリーカードを再現します。
 */

import React from 'react';
import { ChevronRight } from 'lucide-react';
import { GameCategoryId } from '../../core/AppConfig';
import { PixelBrainIcon, PixelCloverIcon, PixelGamepadIcon } from '../common/PixelArtIcons';
import { PixelDicePairArt, PixelScholarBoySprite } from '../common/PixelScenes';
import { SectionRibbon } from '../common/SectionRibbon';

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--asobiba-space-md)]">
        {/* 脳トレ・パズル */}
        <button
          type="button"
          onClick={() => onSelectCategory(GameCategoryId.BRAIN_PUZZLE)}
          className="asobiba-category-brain p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-lg)] flex items-center justify-between gap-[var(--asobiba-space-sm)] text-left cursor-pointer"
        >
          <div className="flex items-center gap-[var(--asobiba-space-sm)]">
            <div className="shrink-0">
              <PixelBrainIcon size={48} />
            </div>
            <div>
              <h3 className="font-black text-[length:var(--asobiba-text-lg)] sm:text-[length:var(--asobiba-text-xl)] text-[var(--asobiba-cat-brain-title)]">
                脳トレ・パズル
              </h3>
              <p className="font-bold text-[length:var(--asobiba-text-xs)] sm:text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-secondary)] mt-[var(--asobiba-space-xxs)]">
                考えてスッキリ！
                <br />
                頭をつかうゲーム
              </p>
            </div>
          </div>

          <div className="flex items-end gap-[var(--asobiba-space-xs)] shrink-0">
            <PixelScholarBoySprite size={76} className="hidden sm:block" />
            <span className="asobiba-btn-blue w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0">
              <ChevronRight size={20} strokeWidth={3} />
            </span>
          </div>
        </button>

        {/* 運試しゲーム */}
        <button
          type="button"
          onClick={() => onSelectCategory(GameCategoryId.LUCK)}
          className="asobiba-category-luck p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-lg)] flex items-center justify-between gap-[var(--asobiba-space-sm)] text-left cursor-pointer"
        >
          <div className="flex items-center gap-[var(--asobiba-space-sm)]">
            <div className="shrink-0">
              <PixelCloverIcon size={48} />
            </div>
            <div>
              <h3 className="font-black text-[length:var(--asobiba-text-lg)] sm:text-[length:var(--asobiba-text-xl)] text-[var(--asobiba-cat-luck-title)]">
                運試しゲーム
              </h3>
              <p className="font-bold text-[length:var(--asobiba-text-xs)] sm:text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-secondary)] mt-[var(--asobiba-space-xxs)]">
                運を試してワクワク！
                <br />
                ドキドキのゲーム
              </p>
            </div>
          </div>

          <div className="flex items-end gap-[var(--asobiba-space-xs)] shrink-0">
            <PixelDicePairArt size={74} className="hidden sm:block" />
            <span className="asobiba-btn-orange w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0">
              <ChevronRight size={20} strokeWidth={3} />
            </span>
          </div>
        </button>
      </div>
    </section>
  );
};
