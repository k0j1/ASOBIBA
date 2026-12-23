/**
 * 第1号ゲーム：フォーチュンホイール（FORTUNE WHEEL）UIコンポーネント
 * 仕様書 §6 に準拠し、16bitドット絵の草原・お城・魔法使い・黒猫・宝箱のステージ、
 * 8分割均等確率（各12.5%）ルーレット、回転減速アニメーション、Web Audio効果音、
 * 結果演出、連続操作防止、履歴保存を実装します。
 */

import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../core/SoundEngine';
import { FortuneHistoryEntry, storageService } from '../../core/StorageService';
import {
  FortuneOutcomeTone,
  FortuneSegment,
  FortuneWheelEngine,
} from '../../games/engines/FortuneWheelEngine';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE as P } from '../../theme/theme';
import { PixelPlayTriangleIcon, PixelSparkleIcon } from '../common/PixelArtIcons';
import {
  PixelCatSprite,
  PixelHeroPanoramaBackground,
  PixelTreasureChestSprite,
  PixelWitchSprite,
} from '../common/PixelScenes';
import { RetroButton } from '../common/RetroButton';
import { GameResultSharePanel } from '../common/GameResultSharePanel';
import { GameId } from '../../core/AppConfig';

export interface FortuneWheelGameProps {
  onGamePlayed: () => void;
}

export const FortuneWheelGame: React.FC<FortuneWheelGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<FortuneWheelEngine>(new FortuneWheelEngine());
  const spinTimerRef = useRef<number | null>(null);
  const tickTimersRef = useRef<number[]>([]);

  const [rotation, setRotation] = useState<number>(0);
  const [spinDurationMs, setSpinDurationMs] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [result, setResult] = useState<FortuneSegment | null>(null);
  const [history, setHistory] = useState<FortuneHistoryEntry[]>(() =>
    storageService.getFortuneHistory()
  );
  const [pointerBounce, setPointerBounce] = useState<boolean>(false);

  const segments = engineRef.current.getSegments();

  const clearTimers = (): void => {
    if (spinTimerRef.current !== null) {
      window.clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
    tickTimersRef.current.forEach((id) => window.clearTimeout(id));
    tickTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  /**
   * 減速カーブに合わせたチクタク効果音とポインター揺れをスケジュールします。
   */
  const scheduleTickEffects = (durationMs: number): void => {
    const tickCount = 26;
    for (let i = 0; i < tickCount; i++) {
      const progress = i / tickCount;
      // 序盤は速く、終盤にかけてゆっくり間隔が広がるイージング
      const timeMs = Math.round(Math.pow(progress, 1.85) * (durationMs - 160));
      const timerId = window.setTimeout(() => {
        soundEngine.playTick(1.25 - progress * 0.45);
        setPointerBounce(true);
        window.setTimeout(() => setPointerBounce(false), 60);
      }, timeMs);
      tickTimersRef.current.push(timerId);
    }
  };

  const handleStartSpin = (): void => {
    if (isSpinning) {
      return;
    }

    try {
      const plan = engineRef.current.startSpin();
      if (!plan) return;

      clearTimers();
      soundEngine.playClick();
      setResult(null);
      setIsSpinning(true);
      setSpinDurationMs(plan.durationMs);
      setRotation(plan.targetRotation);

      scheduleTickEffects(plan.durationMs);

      spinTimerRef.current = window.setTimeout(() => {
        engineRef.current.finishSpin(plan.segment);
        setIsSpinning(false);
        setResult(plan.segment);

        // 結果に応じた効果音演出
        if (plan.segment.tone === FortuneOutcomeTone.SUPER) {
          soundEngine.playSuperWin();
        } else if (plan.segment.tone === FortuneOutcomeTone.GOOD) {
          soundEngine.playWin();
        } else if (plan.segment.tone === FortuneOutcomeTone.RETRY) {
          soundEngine.playRetryHint();
        } else if (plan.segment.tone === FortuneOutcomeTone.TRICK) {
          soundEngine.playMiss();
        } else {
          soundEngine.playWin();
        }

        const nextHistory = storageService.recordFortuneResult(
          plan.segment.label,
          plan.segment.luckyItem,
          plan.segment.luckyItemKind
        );
        setHistory(nextHistory);
        onGamePlayed();
      }, plan.durationMs + 60);
    } catch (error) {
      console.error('[FortuneWheelGame] ルーレット抽選の開始に失敗しました:', error);
      setIsSpinning(false);
    }
  };

  const renderWheelSvg = (): React.ReactNode => {
    const cx = 160;
    const cy = 160;
    const outerRadius = 136;
    const labelRadius = 88;

    return (
      <div className="relative w-[290px] h-[290px] sm:w-[350px] sm:h-[350px] flex items-center justify-center select-none">
        {/* 上部ポインター（停止位置を示す赤い矢印） */}
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 transition-transform"
          style={{
            transform: `translateX(-50%) rotate(${pointerBounce ? '-14deg' : '0deg'})`,
          }}
        >
          <svg width="42" height="44" viewBox="0 0 42 44" className="pixel-art drop-shadow-md">
            <polygon
              points="21,40 4,6 38,6"
              fill={P.roofRed}
              stroke={P.white}
              strokeWidth="4"
            />
            <circle cx="21" cy="11" r="4" fill={P.goldLight} />
          </svg>
        </div>

        {/* 回転するルーレット円盤 */}
        <div
          className="w-full h-full rounded-full"
          style={{
            boxShadow: ASOBIBA_THEME.shadows.wheelOuter,
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning
              ? `transform ${spinDurationMs}ms cubic-bezier(0.12, 0.88, 0.16, 1)`
              : 'none',
          }}
        >
          <svg
            viewBox="0 0 320 320"
            className="w-full h-full block"
            role="img"
            aria-label="8分割フォーチュンホイール"
          >
            {/* 金色の外枠 */}
            <circle cx={cx} cy={cy} r={156} fill={ASOBIBA_THEME.colors.wheelOutline} />
            <circle cx={cx} cy={cy} r={150} fill={ASOBIBA_THEME.colors.wheelGoldRimOuter} />
            <circle cx={cx} cy={cy} r={141} fill={ASOBIBA_THEME.colors.wheelGoldRimInner} />

            {/* 8分割スライス（セグメント0が真上 0度 に中心を持つ） */}
            {segments.map((seg) => {
              const startDeg = seg.index * 45 - 90 - 22.5;
              const endDeg = startDeg + 45;
              const rad1 = (startDeg * Math.PI) / 180;
              const rad2 = (endDeg * Math.PI) / 180;
              const x1 = cx + outerRadius * Math.cos(rad1);
              const y1 = cy + outerRadius * Math.sin(rad1);
              const x2 = cx + outerRadius * Math.cos(rad2);
              const y2 = cy + outerRadius * Math.sin(rad2);
              const pathData = `M ${cx} ${cy} L ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 0 1 ${x2} ${y2} Z`;

              const midDeg = seg.index * 45;
              const midRad = ((midDeg - 90) * Math.PI) / 180;
              const lx = cx + labelRadius * Math.cos(midRad);
              const ly = cy + labelRadius * Math.sin(midRad);

              return (
                <g key={seg.id}>
                  <path
                    d={pathData}
                    fill={seg.color}
                    stroke={ASOBIBA_THEME.colors.wheelOutline}
                    strokeWidth="3"
                  />
                  <g transform={`translate(${lx}, ${ly}) rotate(${midDeg})`}>
                    <text
                      x="0"
                      y="0"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={P.white}
                      stroke={ASOBIBA_THEME.colors.wheelOutline}
                      strokeWidth="3.5"
                      paintOrder="stroke"
                      fontSize={seg.label.length >= 5 ? '13' : '17'}
                      fontWeight="900"
                    >
                      {seg.label}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* 外周の金色ペグ装飾 */}
            {Array.from({ length: 16 }).map((_, idx) => {
              const deg = idx * 22.5 - 90;
              const rad = (deg * Math.PI) / 180;
              const px = cx + 145.5 * Math.cos(rad);
              const py = cy + 145.5 * Math.sin(rad);
              return (
                <circle
                  key={idx}
                  cx={px}
                  cy={py}
                  r={idx % 2 === 0 ? 4.5 : 3}
                  fill={ASOBIBA_THEME.colors.wheelGoldPeg}
                  stroke={ASOBIBA_THEME.colors.wheelOutline}
                  strokeWidth="1.2"
                />
              );
            })}

            {/* 中央の星エンブレム */}
            <circle
              cx={cx}
              cy={cy}
              r={34}
              fill={ASOBIBA_THEME.colors.wheelGoldRimOuter}
              stroke={ASOBIBA_THEME.colors.wheelOutline}
              strokeWidth="4"
            />
            <circle cx={cx} cy={cy} r={27} fill={ASOBIBA_THEME.colors.wheelGoldRimInner} />
            <polygon
              points="160,136 167,151 183,153 171,164 174,180 160,172 146,180 149,164 137,153 153,151"
              fill={P.goldLight}
              stroke={ASOBIBA_THEME.colors.wheelOutline}
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="asobiba-featured-frame overflow-hidden">
      {/* 16bit ドット絵RPG背景ステージ */}
      <div className="relative overflow-hidden p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-xl)]">
        <div className="absolute inset-0 opacity-35 pointer-events-none">
          <PixelHeroPanoramaBackground />
        </div>

        <div className="relative flex flex-col items-center gap-[var(--asobiba-space-lg)]">
          {/* ルーレット＋キャラクター配置 */}
          <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-[var(--asobiba-space-lg)]">
            <div className="hidden lg:flex flex-col items-center gap-[var(--asobiba-space-xs)]">
              <PixelWitchSprite size={116} className={isSpinning ? 'asobiba-animate-float' : ''} />
              <PixelCatSprite size={58} />
            </div>

            {renderWheelSvg()}

            <div className="hidden lg:flex flex-col items-center gap-[var(--asobiba-space-sm)]">
              <PixelSparkleIcon size={28} className="asobiba-animate-float" />
              <PixelTreasureChestSprite size={84} />
            </div>
          </div>

          {/* 結果表示エリア */}
          <div
            aria-live="polite"
            className="w-full max-w-xl min-h-[126px] asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-lg)] flex flex-col items-center justify-center text-center"
          >
            {isSpinning ? (
              <div className="space-y-[var(--asobiba-space-xs)]">
                <p className="font-black text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-outline-indigo)]">
                  運命のルーレットが回転中…！
                </p>
                <p className="text-[length:var(--asobiba-text-sm)] font-bold text-[var(--asobiba-text-secondary)]">
                  どの運勢に止まるかな？ドキドキしながら待ってね！
                </p>
              </div>
            ) : result ? (
              <div className="asobiba-animate-pop space-y-[var(--asobiba-space-xs)] w-full">
                <div className="flex items-center justify-center gap-[var(--asobiba-space-xs)]">
                  <PixelSparkleIcon size={22} />
                  <span
                    className="px-[var(--asobiba-space-md)] py-[var(--asobiba-space-xxs)] rounded-[var(--asobiba-radius-sm)] font-black text-[length:var(--asobiba-text-xl)] text-[var(--asobiba-text-inverse)] border-2 border-[var(--asobiba-outline-brown)]"
                    style={{ backgroundColor: result.color }}
                  >
                    {result.label}
                  </span>
                  <PixelSparkleIcon size={22} />
                </div>
                <h3 className="font-black text-[length:var(--asobiba-text-md)] text-[var(--asobiba-text-primary)]">
                  {result.headline}
                </h3>
                <p className="text-[length:var(--asobiba-text-sm)] font-bold text-[var(--asobiba-text-secondary)] leading-relaxed">
                  {result.message}
                </p>
                <p className="text-[length:var(--asobiba-text-xs)] font-extrabold text-[var(--asobiba-card-border-strong)] pt-[2px]">
                  ラッキーアイテム：{result.luckyItem}
                </p>
              </div>
            ) : (
              <div className="space-y-[var(--asobiba-space-xs)]">
                <p className="font-black text-[length:var(--asobiba-text-md)] text-[var(--asobiba-text-primary)]">
                  「スタート」ボタンを押して今日の運勢を占おう！
                </p>
                <p className="text-[length:var(--asobiba-text-xs)] sm:text-[length:var(--asobiba-text-sm)] font-bold text-[var(--asobiba-text-secondary)]">
                  8つの運勢すべてが均等（各12.5%）で抽選されます。
                </p>
              </div>
            )}
          </div>

          {/* スタート / もう一度遊ぶ ボタン */}
          <div className="flex flex-wrap items-center justify-center gap-[var(--asobiba-space-md)]">
            <RetroButton
              variant="pink"
              size="lg"
              disabled={isSpinning}
              onClick={handleStartSpin}
              iconLeft={<PixelPlayTriangleIcon size={16} />}
              className="min-w-[230px]"
            >
              {isSpinning
                ? '回転中…'
                : result?.id === 'mouichido'
                ? 'もう一度スタート！'
                : result
                ? 'もう一度遊ぶ'
                : 'スタート'}
            </RetroButton>
          </div>

          {/* 結果画像シェアパネル（抽選完了後に表示） */}
          {!isSpinning && result && (
            <div className="w-full max-w-xl">
              <GameResultSharePanel
                payload={{
                  gameId: GameId.FORTUNE_WHEEL,
                  gameTitle: 'フォーチュンホイール',
                  badgeLabel: '今日の運勢結果',
                  primaryLabel: '出た運勢',
                  primaryResult: result.label,
                  stats: [
                    { label: 'ラッキーアイテム', value: result.luckyItem },
                    { label: '直近の挑戦', value: `${history.length}回` },
                  ],
                  comment: `${result.headline} ${result.message}`,
                  hashtags: ['フォーチュンホイール', '今日の運勢'],
                  accentColor: result.color,
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* 下部：確率表＆直近の占い履歴 */}
      <div className="bg-[var(--asobiba-card-bg)] border-t-2 border-[var(--asobiba-card-border)] p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-lg)] grid grid-cols-1 md:grid-cols-2 gap-[var(--asobiba-space-md)]">
        <div>
          <h3 className="font-black text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-primary)] mb-[var(--asobiba-space-xs)]">
            抽選項目（全8種類・各12.5% 均等抽選）
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-[var(--asobiba-space-xs)]">
            {segments.map((seg) => (
              <div
                key={seg.id}
                className="flex items-center gap-[6px] text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-secondary)]"
              >
                <span
                  aria-hidden="true"
                  className="w-3 h-3 rounded-xs shrink-0 border border-[var(--asobiba-outline-brown)]"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate">{seg.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-black text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-primary)] mb-[var(--asobiba-space-xs)]">
            さいきんの占い履歴（端末内保存）
          </h3>
          {history.length === 0 ? (
            <p className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
              まだ履歴はありません。ルーレットを回すとここに記録されます。
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-x-[var(--asobiba-space-sm)] gap-y-[var(--asobiba-space-xxs)] text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-secondary)]">
              {history.map((entry, idx) => (
                <span key={entry.id}>
                  {idx + 1}. {entry.label}
                  {idx < history.length - 1 ? ' /' : ''}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
