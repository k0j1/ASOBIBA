/**
 * 広告表示エリアコンポーネント（仕様書 §9-2 準拠）
 * ゲーム操作ボタンから十分な余白を確保し、誤クリックを誘発しない位置に Google AdSense 広告を配置します。
 */

import React, { useEffect, useRef } from 'react';
import { AdSenseService, adSenseService } from '../../core/AdSenseService';

export interface AdSlotProps {
  compact?: boolean;
  adClient?: string;
  adSlot?: string;
  adFormat?: string;
  adLayoutKey?: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({
  compact = false,
  adClient = AdSenseService.DEFAULT_CONFIG.client,
  adSlot = AdSenseService.DEFAULT_CONFIG.slot,
  adFormat = AdSenseService.DEFAULT_CONFIG.format,
  adLayoutKey = AdSenseService.DEFAULT_CONFIG.layoutKey,
}) => {
  const insRef = useRef<HTMLModElement | null>(null);

  useEffect(() => {
    try {
      adSenseService.requestAd(insRef.current, adClient);
    } catch (error) {
      console.error('[AdSlot] Google AdSense 広告の読み込み呼び出しに失敗しました:', error);
    }
  }, [adClient, adSlot, adFormat, adLayoutKey]);

  return (
    <aside
      aria-label="広告スペース"
      className={`asobiba-ad-slot w-full flex flex-col items-center justify-center text-center px-[var(--asobiba-space-sm)] sm:px-[var(--asobiba-space-md)] overflow-hidden ${
        compact ? 'py-[var(--asobiba-space-sm)]' : 'py-[var(--asobiba-space-md)]'
      }`}
    >
      <div className="flex items-center gap-[var(--asobiba-space-xs)] mb-[var(--asobiba-space-xs)]">
        <span className="px-[var(--asobiba-space-xs)] py-[2px] rounded-[var(--asobiba-radius-xs)] text-[length:var(--asobiba-text-xs)] font-bold bg-[var(--asobiba-ad-badge)] text-[var(--asobiba-text-inverse)]">
          AD
        </span>
        <span className="font-extrabold text-[length:var(--asobiba-text-xs)]">スポンサーリンク</span>
      </div>

      {/* Google AdSense 広告ユニット */}
      <div className="w-full min-h-[100px] block">
        <ins
          ref={insRef}
          className="adsbygoogle w-full"
          style={{ display: 'block' }}
          data-ad-format={adFormat}
          data-ad-layout-key={adLayoutKey}
          data-ad-client={adClient}
          data-ad-slot={adSlot}
        />
      </div>
    </aside>
  );
};
