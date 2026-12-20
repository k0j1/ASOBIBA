/**
 * レトロRPG風リボンセクション見出しコンポーネント
 * モックアップの各セクション（おすすめゲーム、ゲームカテゴリー、ゲーム一覧、新着ゲーム、人気ゲーム）を統一デザインで再現します。
 */

import React from 'react';

export type RibbonColor = 'red' | 'purple' | 'orange' | 'indigo' | 'gold' | 'green';

export interface SectionRibbonProps {
  title: string;
  subtitle?: string;
  color: RibbonColor;
  icon?: React.ReactNode;
  showDivider?: boolean;
}

const RIBBON_CLASS_MAP: Record<RibbonColor, string> = {
  red: 'asobiba-ribbon-red',
  purple: 'asobiba-ribbon-purple',
  orange: 'asobiba-ribbon-orange',
  indigo: 'asobiba-ribbon-indigo',
  gold: 'asobiba-ribbon-gold',
  green: 'asobiba-ribbon-green',
};

export const SectionRibbon: React.FC<SectionRibbonProps> = ({
  title,
  subtitle,
  color,
  icon,
  showDivider = true,
}) => {
  return (
    <div className="flex items-center gap-[var(--asobiba-space-sm)] w-full">
      <div
        className={`relative inline-flex items-center gap-[var(--asobiba-space-xs)] px-[var(--asobiba-space-md)] py-[var(--asobiba-space-xxs)] rounded-[var(--asobiba-radius-sm)] shrink-0 ${RIBBON_CLASS_MAP[color]}`}
      >
        {icon && <span className="inline-flex items-center shrink-0">{icon}</span>}
        <h2 className="asobiba-ribbon-text font-black tracking-wide text-[length:var(--asobiba-text-md)] sm:text-[length:var(--asobiba-text-lg)] whitespace-nowrap">
          {title}
        </h2>
      </div>

      {subtitle && (
        <span className="text-[length:var(--asobiba-text-xs)] sm:text-[length:var(--asobiba-text-sm)] font-bold text-[var(--asobiba-text-secondary)] whitespace-nowrap">
          {subtitle}
        </span>
      )}

      {showDivider && (
        <div
          aria-hidden="true"
          className="hidden sm:block flex-1 h-[2px] rounded-full bg-[var(--asobiba-divider-gold)]"
        />
      )}
    </div>
  );
};
