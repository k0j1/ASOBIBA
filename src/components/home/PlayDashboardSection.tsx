/**
 * マイあそびば・プレイボードセクション（boardui.com + evilcharts.com + awesmos.com 参考）
 * ブラウザに保存された実プレイ回数と記録をもとに、KPIカード・人気TOP5棒グラフ・
 * カテゴリー別ドーナツチャートをアニメーション付きで分かりやすく可視化します。
 */

import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BarChart3, Gamepad2, Trophy, Sparkles, Play } from 'lucide-react';
import { GameCategoryId, GameId } from '../../core/AppConfig';
import { PlayAnalyticsEngine, playAnalyticsEngine } from '../../core/PlayAnalyticsEngine';
import { SectionRibbon } from '../common/SectionRibbon';
import { SpotlightTiltCard } from '../motion/SpotlightTiltCard';
import { AnimatedNumber } from '../motion/MotionPrimitives';

export interface PlayDashboardSectionProps {
  playCounts: Record<string, number>;
  onPlay: (gameId: GameId) => void;
}

const CATEGORY_BAR_COLOR: Record<GameCategoryId, string> = {
  [GameCategoryId.BRAIN_PUZZLE]: 'var(--asobiba-chart-secondary)',
  [GameCategoryId.ACTION_REFLEX]: 'var(--asobiba-chart-tertiary)',
  [GameCategoryId.LUCK]: 'var(--asobiba-chart-primary)',
};

export const PlayDashboardSection: React.FC<PlayDashboardSectionProps> = ({
  playCounts,
  onPlay,
}) => {
  const reducedMotion = useReducedMotion();
  const [hoveredGameId, setHoveredGameId] = useState<GameId | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<GameCategoryId | null>(null);

  const snapshot = useMemo(
    () => playAnalyticsEngine.buildSnapshot(playCounts),
    [playCounts]
  );

  const activeSlice = useMemo(
    () =>
      hoveredCategory
        ? snapshot.categorySlices.find((s) => s.category === hoveredCategory) ?? null
        : null,
    [hoveredCategory, snapshot.categorySlices]
  );

  return (
    <section aria-label="プレイボード統計" className="space-y-[var(--asobiba-space-md)]">
      <SectionRibbon
        title="プレイボード"
        subtitle="あそびば。の記録とバランス"
        color="indigo"
        icon={<BarChart3 size={18} className="text-[var(--asobiba-text-inverse)]" />}
      />

      {/* 上段：3枚のKPIメトリクスカード（boardui.com 風の明快な階層構造） */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-[var(--asobiba-space-md)]">
        <SpotlightTiltCard
          as="div"
          maxTiltDeg={2.5}
          className="asobiba-card p-[var(--asobiba-space-md)] flex items-center gap-[var(--asobiba-space-md)]"
        >
          <div className="w-11 h-11 rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-card-bg-tint)] border-2 border-[var(--asobiba-card-border)] flex items-center justify-center shrink-0">
            <Gamepad2 size={22} className="text-[var(--asobiba-ribbon-orange-bottom)]" />
          </div>
          <div className="min-w-0">
            <div className="text-[length:var(--asobiba-text-xs)] font-extrabold text-[var(--asobiba-text-muted)]">
              総プレイ回数
            </div>
            <div className="text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-text-primary)] leading-tight">
              <AnimatedNumber value={snapshot.totalPlays} suffix="回" />
            </div>
          </div>
        </SpotlightTiltCard>

        <SpotlightTiltCard
          as="div"
          maxTiltDeg={2.5}
          className="asobiba-card p-[var(--asobiba-space-md)] flex items-center gap-[var(--asobiba-space-md)]"
        >
          <div className="w-11 h-11 rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-new-tray-bg)] border-2 border-[var(--asobiba-new-tray-border)] flex items-center justify-center shrink-0">
            <Sparkles size={22} className="text-[var(--asobiba-ribbon-indigo-bottom)]" />
          </div>
          <div className="min-w-0">
            <div className="text-[length:var(--asobiba-text-xs)] font-extrabold text-[var(--asobiba-text-muted)]">
              遊んだゲーム数
            </div>
            <div className="flex items-baseline gap-1 text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-text-primary)] leading-tight">
              <AnimatedNumber value={snapshot.playedTitlesCount} />
              <span className="text-[length:var(--asobiba-text-xs)] font-extrabold text-[var(--asobiba-text-muted)]">
                / {snapshot.totalTitlesCount} タイトル
              </span>
            </div>
          </div>
        </SpotlightTiltCard>

        <SpotlightTiltCard
          as="div"
          maxTiltDeg={2.5}
          className="asobiba-card p-[var(--asobiba-space-md)] flex items-center gap-[var(--asobiba-space-md)]"
        >
          <div className="w-11 h-11 rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-cat-luck-end)] border-2 border-[var(--asobiba-cat-luck-border)] flex items-center justify-center shrink-0">
            <Trophy size={22} className="text-[var(--asobiba-ribbon-gold-bottom)]" />
          </div>
          <div className="min-w-0">
            <div className="text-[length:var(--asobiba-text-xs)] font-extrabold text-[var(--asobiba-text-muted)]">
              記録登録タイトル
            </div>
            <div className="text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-text-primary)] leading-tight">
              <AnimatedNumber value={snapshot.recordedScoreTitlesCount} suffix="件" />
            </div>
          </div>
        </SpotlightTiltCard>
      </div>

      {/* 下段：2カラムのインタラクティブ・データグラフィック（evilcharts.com 参考） */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--asobiba-space-md)]">
        {/* 左：よく遊ぶゲーム TOP 5 バーチャート */}
        <div className="lg:col-span-7 asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-lg)] flex flex-col justify-between gap-[var(--asobiba-space-md)]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[length:var(--asobiba-text-md)] font-black text-[var(--asobiba-text-primary)]">
                よく遊ぶゲーム TOP 5
              </h3>
              <p className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
                クリックするとすぐそのゲームで遊べます
              </p>
            </div>
            <span className="text-[length:var(--asobiba-text-xs)] font-black px-[var(--asobiba-space-xs)] py-[var(--asobiba-space-xxs)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border border-[var(--asobiba-card-border)] text-[var(--asobiba-text-secondary)] whitespace-nowrap">
              1位：{snapshot.topGameTitle}
            </span>
          </div>

          <div className="space-y-[var(--asobiba-space-sm)]">
            {snapshot.topGames.map((item, idx) => {
              const isFocused = hoveredGameId === item.gameId;
              const barColor = CATEGORY_BAR_COLOR[item.category];
              return (
                <button
                  key={item.gameId}
                  type="button"
                  onClick={() => onPlay(item.gameId)}
                  onMouseEnter={() => setHoveredGameId(item.gameId)}
                  onMouseLeave={() => setHoveredGameId(null)}
                  onFocus={() => setHoveredGameId(item.gameId)}
                  onBlur={() => setHoveredGameId(null)}
                  className={`w-full text-left p-[var(--asobiba-space-xs)] rounded-[var(--asobiba-radius-sm)] border transition-colors cursor-pointer ${
                    isFocused
                      ? 'bg-[var(--asobiba-card-bg-tint)] border-[var(--asobiba-card-border-strong)]'
                      : 'bg-transparent border-transparent hover:bg-[var(--asobiba-card-bg-tint)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-card-bg-tint)] border border-[var(--asobiba-card-border)] text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-text-primary)] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-[length:var(--asobiba-text-sm)] font-black text-[var(--asobiba-text-primary)] truncate">
                        {item.title}
                      </span>
                      {item.highScore !== null && (
                        <span className="hidden sm:inline text-[length:var(--asobiba-text-xs)] font-extrabold text-[var(--asobiba-status-warning)] whitespace-nowrap">
                          最高 {item.highScore.toLocaleString('ja-JP')}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-text-secondary)] tabular-nums">
                        {item.playCount}回 ({item.sharePercent}%)
                      </span>
                      <Play
                        size={13}
                        className={`transition-transform ${
                          isFocused
                            ? 'translate-x-0.5 text-[var(--asobiba-ribbon-orange-bottom)]'
                            : 'text-[var(--asobiba-text-muted)]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* アニメーション付き水平バー */}
                  <div className="w-full h-3 rounded-full bg-[var(--asobiba-page-bg-subtle)] border border-[var(--asobiba-chart-grid)] overflow-hidden">
                    <motion.div
                      initial={reducedMotion ? false : { width: 0 }}
                      whileInView={{ width: `${item.barPercent}%` }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.52,
                        delay: idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{ backgroundColor: barColor }}
                      className="h-full rounded-full relative"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 右：カテゴリー別プレイ比率 SVGドーナツチャート */}
        <div className="lg:col-span-5 asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-lg)] flex flex-col justify-between gap-[var(--asobiba-space-md)]">
          <div>
            <h3 className="text-[length:var(--asobiba-text-md)] font-black text-[var(--asobiba-text-primary)]">
              カテゴリー別プレイ比率
            </h3>
            <p className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
              得意なジャンルの偏りをチェック
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-[var(--asobiba-space-md)]">
            {/* SVG ドーナツリング */}
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg
                viewBox="0 0 140 140"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label="カテゴリー別プレイ比率のドーナツグラフ"
              >
                {/* ベースリング */}
                <circle
                  cx="70"
                  cy="70"
                  r={PlayAnalyticsEngine.DONUT_RADIUS}
                  fill="none"
                  stroke="var(--asobiba-page-bg-subtle)"
                  strokeWidth="16"
                />
                {snapshot.categorySlices.map((slice, idx) => {
                  if (slice.dashLength <= 0.1) return null;
                  const isActive = hoveredCategory === slice.category;
                  return (
                    <motion.circle
                      key={slice.category}
                      cx="70"
                      cy="70"
                      r={PlayAnalyticsEngine.DONUT_RADIUS}
                      fill="none"
                      stroke={slice.colorVar}
                      strokeWidth={isActive ? 20 : 16}
                      strokeLinecap="butt"
                      strokeDasharray={`${slice.dashLength} ${snapshot.donutCircumference}`}
                      initial={
                        reducedMotion
                          ? { strokeDashoffset: slice.dashOffset }
                          : { strokeDashoffset: snapshot.donutCircumference }
                      }
                      whileInView={{ strokeDashoffset: slice.dashOffset }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.65,
                        delay: idx * 0.09,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onMouseEnter={() => setHoveredCategory(slice.category)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      className="cursor-pointer transition-[stroke-width] duration-150"
                    />
                  );
                })}
              </svg>

              {/* 中央メトリクス表示 */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                <span className="text-[11px] font-extrabold text-[var(--asobiba-text-muted)] leading-tight">
                  {activeSlice ? activeSlice.label : '合計プレイ'}
                </span>
                <span className="text-[length:var(--asobiba-text-lg)] font-black text-[var(--asobiba-text-primary)] leading-tight">
                  {activeSlice ? (
                    <AnimatedNumber value={activeSlice.sharePercent} suffix="%" />
                  ) : (
                    <AnimatedNumber value={snapshot.totalPlays} suffix="回" />
                  )}
                </span>
              </div>
            </div>

            {/* 明確な凡例（色＋ラベル＋数値） */}
            <div className="w-full space-y-[var(--asobiba-space-xs)]">
              {snapshot.categorySlices.map((slice) => {
                const isActive = hoveredCategory === slice.category;
                return (
                  <div
                    key={slice.category}
                    onMouseEnter={() => setHoveredCategory(slice.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    className={`flex items-center justify-between gap-2 px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xs)] rounded-[var(--asobiba-radius-sm)] border transition-colors ${
                      isActive
                        ? 'bg-[var(--asobiba-card-bg-tint)] border-[var(--asobiba-card-border-strong)]'
                        : 'bg-[var(--asobiba-page-bg)] border-[var(--asobiba-card-border)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: slice.colorVar }}
                        className="w-3 h-3 rounded-[var(--asobiba-radius-xs)] shrink-0"
                      />
                      <span className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-text-primary)] truncate">
                        {slice.label}
                      </span>
                    </div>
                    <div className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-text-secondary)] tabular-nums whitespace-nowrap">
                      {slice.playCount}回 ({slice.sharePercent}%)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
