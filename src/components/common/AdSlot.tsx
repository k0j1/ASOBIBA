/**
 * 広告表示エリアコンポーネント（仕様書 §9-2 準拠）
 * ゲーム操作ボタンから十分な余白を確保し、誤クリックを誘発しない位置に配置します。
 */

import React from 'react';

export interface AdSlotProps {
  label?: string;
  compact?: boolean;
}

export const AdSlot: React.FC<AdSlotProps> = ({
  label = 'このエリアにGoogle広告などが表示されます',
  compact = false,
}) => {
  return (
    <aside
      aria-label="広告スペース"
      className={`asobiba-ad-slot w-full flex flex-col items-center justify-center text-center px-[var(--asobiba-space-md)] ${
        compact ? 'py-[var(--asobiba-space-md)]' : 'py-[var(--asobiba-space-lg)]'
      }`}
    >
      <div className="flex items-center gap-[var(--asobiba-space-xs)] mb-[var(--asobiba-space-xxs)]">
        <span className="px-[var(--asobiba-space-xs)] py-[2px] rounded-[var(--asobiba-radius-xs)] text-[length:var(--asobiba-text-xs)] font-bold bg-[var(--asobiba-ad-badge)] text-[var(--asobiba-text-inverse)]">
          AD
        </span>
        <span className="font-extrabold text-[length:var(--asobiba-text-base)]">広告</span>
      </div>
      <p className="text-[length:var(--asobiba-text-xs)] sm:text-[length:var(--asobiba-text-sm)] font-medium opacity-90">
        {label}
      </p>
    </aside>
  );
};
