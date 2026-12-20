/**
 * ASOBIBA 共通ヘッダーコンポーネント
 * 添付モックアップのオレンジバー＋クリーム色のナビゲーション枠を正確に再現し、
 * スマートフォンでは使いやすい開閉式メニューに対応します。
 */

import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { AppConfig, PageRoute } from '../../core/AppConfig';
import {
  PixelBoltIcon,
  PixelBrainIcon,
  PixelCloverIcon,
  PixelGamepadIcon,
  PixelHomeIcon,
  PixelInfoIcon,
} from '../common/PixelArtIcons';

export interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

interface NavItem {
  readonly route: PageRoute;
  readonly label: string;
  readonly renderIcon: (isActive: boolean) => React.ReactNode;
}

const NAV_ITEMS: readonly NavItem[] = [
  {
    route: PageRoute.HOME,
    label: 'トップ',
    renderIcon: () => <PixelHomeIcon size={17} />,
  },
  {
    route: PageRoute.GAMES,
    label: 'ゲーム一覧',
    renderIcon: () => <PixelGamepadIcon size={18} />,
  },
  {
    route: PageRoute.BRAIN_PUZZLE,
    label: '脳トレ・パズル',
    renderIcon: () => <PixelBrainIcon size={18} />,
  },
  {
    route: PageRoute.ACTION_REFLEX,
    label: '反射・アクション',
    renderIcon: () => <PixelBoltIcon size={18} />,
  },
  {
    route: PageRoute.LUCK,
    label: '運試し・占い',
    renderIcon: () => <PixelCloverIcon size={18} />,
  },
  {
    route: PageRoute.ABOUT,
    label: 'このサイトについて',
    renderIcon: () => <PixelInfoIcon size={17} />,
  },
];

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  const handleSelect = (route: PageRoute): void => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="asobiba-header sticky top-0 w-full">
      <div className="asobiba-container py-[var(--asobiba-space-xs)] flex items-center justify-between gap-[var(--asobiba-space-md)]">
        {/* ブランドロゴ */}
        <motion.button
          type="button"
          whileHover={reducedMotion ? undefined : { scale: 1.03 }}
          whileTap={reducedMotion ? undefined : { scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          onClick={() => handleSelect(PageRoute.HOME)}
          className="flex items-center gap-[var(--asobiba-space-xs)] text-left shrink-0 cursor-pointer focus-visible:outline-2"
          aria-label="ASOBIBA トップページへ"
        >
          <PixelGamepadIcon size={34} />
          <span className="flex flex-col leading-none">
            <span className="asobiba-logo-outline font-black tracking-tight text-[length:var(--asobiba-text-xl)]">
              {AppConfig.SITE_NAME}
            </span>
            <span className="asobiba-ribbon-text font-extrabold text-[length:var(--asobiba-text-xs)] mt-[2px]">
              {AppConfig.SITE_NAME_JA}
            </span>
          </span>
        </motion.button>

        {/* PC・タブレット用 クリーム色ナビゲーションバー（transitions.dev 風の滑走インジケーター付き） */}
        <nav
          aria-label="メインナビゲーション"
          className="hidden lg:flex items-center gap-[var(--asobiba-space-xxs)] asobiba-nav-pill px-[var(--asobiba-space-xs)] py-[var(--asobiba-space-xxs)]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentRoute === item.route ||
              (item.route === PageRoute.GAMES && currentRoute === PageRoute.GAME_DETAIL);
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`relative inline-flex items-center gap-[var(--asobiba-space-xxs)] px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-sm)] font-extrabold whitespace-nowrap shrink-0 cursor-pointer rounded-[var(--asobiba-radius-sm)] transition-colors ${
                  isActive
                    ? 'text-[var(--asobiba-text-inverse)]'
                    : 'text-[var(--asobiba-text-primary)] hover:opacity-80'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="asobiba-nav-active"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 460, damping: 32 }
                    }
                    className="asobiba-nav-item-active absolute inset-0"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 inline-flex items-center shrink-0">
                  {item.renderIcon(isActive)}
                </span>
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* モバイル用メニュー開閉ボタン */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'メニューを閉じる' : 'メニューを開く'}
          aria-expanded={mobileMenuOpen}
          className="lg:hidden asobiba-nav-pill p-[var(--asobiba-space-xs)] min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[var(--asobiba-text-primary)] cursor-pointer"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* モバイル用ドロワーメニュー */}
      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden asobiba-container pb-[var(--asobiba-space-sm)]"
          >
            <nav
              aria-label="モバイルナビゲーション"
              className="asobiba-nav-pill p-[var(--asobiba-space-xs)] grid grid-cols-1 sm:grid-cols-2 gap-[var(--asobiba-space-xs)]"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = currentRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleSelect(item.route)}
                    className={`flex items-center gap-[var(--asobiba-space-xs)] px-[var(--asobiba-space-md)] py-[var(--asobiba-space-sm)] min-h-[44px] text-[length:var(--asobiba-text-sm)] font-extrabold text-left cursor-pointer ${
                      isActive
                        ? 'asobiba-nav-item-active'
                        : 'text-[var(--asobiba-text-primary)] rounded-[var(--asobiba-radius-sm)]'
                    }`}
                  >
                    {item.renderIcon(isActive)}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
