/**
 * ASOBIBA 共通フッターコンポーネント
 * 草原ボーダーと木目調ブラウン背景でモックアップのフッターを忠実に再現します。
 */

import React from 'react';
import { AppConfig, PageRoute } from '../../core/AppConfig';
import {
  PixelGamepadIcon,
  PixelInfoIcon,
  PixelMailIcon,
  PixelShieldIcon,
} from '../common/PixelArtIcons';

export interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full mt-[var(--asobiba-space-xxl)]">
      {/* 草原ドット絵トリム */}
      <div className="asobiba-footer-grass h-4 w-full" aria-hidden="true" />

      {/* 木目ブラウンフッター本体 */}
      <div className="asobiba-footer-wood py-[var(--asobiba-space-lg)]">
        <div className="asobiba-container flex flex-col md:flex-row items-center justify-between gap-[var(--asobiba-space-md)]">
          {/* 左側ブランド＆バージョン */}
          <button
            type="button"
            onClick={() => onNavigate(PageRoute.HOME)}
            className="flex items-center gap-[var(--asobiba-space-xs)] cursor-pointer"
          >
            <PixelGamepadIcon size={32} />
            <div className="text-left leading-tight">
              <div className="asobiba-logo-outline font-black text-[length:var(--asobiba-text-lg)]">
                {AppConfig.SITE_NAME}
              </div>
              <div className="text-[length:var(--asobiba-text-xs)] font-bold opacity-90">
                {AppConfig.SITE_NAME_JA} · Ver. {AppConfig.VERSION}
              </div>
            </div>
          </button>

          {/* 右側リンク群 */}
          <nav
            aria-label="フッターナビゲーション"
            className="flex flex-wrap items-center justify-center gap-x-[var(--asobiba-space-md)] gap-y-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-sm)] font-bold"
          >
            <button
              type="button"
              onClick={() => onNavigate(PageRoute.ABOUT)}
              className="inline-flex items-center gap-[var(--asobiba-space-xxs)] hover:underline cursor-pointer whitespace-nowrap"
            >
              <PixelInfoIcon size={16} />
              <span>ASOBIBAについて</span>
            </button>
            <span aria-hidden="true" className="opacity-40">|</span>
            <button
              type="button"
              onClick={() => onNavigate(PageRoute.PRIVACY)}
              className="inline-flex items-center gap-[var(--asobiba-space-xxs)] hover:underline cursor-pointer whitespace-nowrap"
            >
              <PixelShieldIcon size={16} />
              <span>プライバシーポリシー</span>
            </button>
            <span aria-hidden="true" className="opacity-40">|</span>
            <button
              type="button"
              onClick={() => onNavigate(PageRoute.CONTACT)}
              className="inline-flex items-center gap-[var(--asobiba-space-xxs)] hover:underline cursor-pointer whitespace-nowrap"
            >
              <PixelMailIcon size={16} />
              <span>お問い合わせ</span>
            </button>
            <span aria-hidden="true" className="opacity-40">|</span>
            <button
              type="button"
              onClick={() => onNavigate(PageRoute.TERMS)}
              className="hover:underline cursor-pointer whitespace-nowrap"
            >
              利用上の注意
            </button>
          </nav>
        </div>

        <div className="asobiba-container mt-[var(--asobiba-space-md)] pt-[var(--asobiba-space-sm)] border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-xs)] opacity-85">
          <p>{AppConfig.CATCHPHRASE}</p>
          <p>© {AppConfig.COPYRIGHT_YEAR} {AppConfig.SITE_NAME}（{AppConfig.SITE_NAME_JA}）All Rights Reserved.</p>
        </div>
      </div>

      {/* 下部草原ライン */}
      <div className="asobiba-footer-grass h-3 w-full" aria-hidden="true" />
    </footer>
  );
};
