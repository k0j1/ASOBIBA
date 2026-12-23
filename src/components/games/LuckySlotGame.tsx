/**
 * ラッキースロット（LUCKY SLOT）プレイ画面コンポーネント
 * 3リールが左から順番に停止するアニメーション、当たりランク別の演出、10回結果表示を提供します。
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  LuckySlotEngine,
  LuckySlotState,
  SlotSpinOutcome,
  SlotSymbolId,
} from '../../games/engines/LuckySlotEngine';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE as P } from '../../theme/theme';
import {
  PixelCloverIcon,
  PixelCrownIcon,
  PixelSparkleIcon,
  PixelStarIcon,
} from '../common/PixelArtIcons';
import { AnimatedNumber, CelebrationBurst } from '../motion/MotionPrimitives';
import { ShaderBackdrop } from '../motion/ShaderBackdrop';
import { GameResultSharePanel } from '../common/GameResultSharePanel';

export interface LuckySlotGameProps {
  onGamePlayed: () => void;
}

const SPIN_CYCLE_SYMBOLS: readonly SlotSymbolId[] = [
  'star',
  'coin',
  'cherry',
  'clover',
  'gem',
  'heart',
];

const SlotSymbolArt: React.FC<{ symbol: SlotSymbolId; size?: number }> = ({
  symbol,
  size = 54,
}) => {
  switch (symbol) {
    case 'star':
      return <PixelStarIcon size={size} />;
    case 'coin':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <circle cx="8" cy="8" r="6.2" fill={P.goldMid} stroke={P.ink} strokeWidth="1.2" />
          <circle cx="8" cy="8" r="4.2" fill={P.goldLight} />
          <rect x="7" y="4.8" width="2" height="6.4" fill={P.goldDark} />
          <rect x="5" y="5" width="1.5" height="1.5" fill={P.white} />
        </svg>
      );
    case 'cherry':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <path d="M5 10 C6 6 8 4 10 2" fill="none" stroke={P.cloverDark} strokeWidth="1.6" />
          <path d="M11 10 C11 6 10 4 10 2" fill="none" stroke={P.cloverDark} strokeWidth="1.6" />
          <rect x="9" y="1.5" width="4" height="2" rx="1" fill={P.cloverMid} />
          <circle cx="5" cy="11" r="3.4" fill={P.roofRed} stroke={P.ink} strokeWidth="1.1" />
          <circle cx="11" cy="11.5" r="3.4" fill={P.roofRed} stroke={P.ink} strokeWidth="1.1" />
          <rect x="3.8" y="9.5" width="1.5" height="1.5" fill={P.white} />
          <rect x="9.8" y="10" width="1.5" height="1.5" fill={P.white} />
        </svg>
      );
    case 'clover':
      return <PixelCloverIcon size={size} />;
    case 'gem':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <polygon points="4,2 12,2 15,6 8,14 1,6" fill={P.gemCyan} stroke={P.ink} strokeWidth="1.2" />
          <polygon points="5,3 11,3 12,6 8,12 4,6" fill={P.gemBlue} />
          <rect x="5" y="4" width="2" height="2" fill={P.white} />
        </svg>
      );
    case 'heart':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" className="pixel-art" aria-hidden="true">
          <rect x="2" y="4" width="5" height="4" fill={P.flowerPink} />
          <rect x="9" y="4" width="5" height="4" fill={P.flowerPink} />
          <rect x="3" y="7" width="10" height="3" fill={P.flowerPink} />
          <rect x="5" y="10" width="6" height="2" fill={P.flowerPink} />
          <rect x="7" y="12" width="2" height="2" fill={P.flowerPink} />
          <rect x="4" y="5" width="2" height="2" fill={P.white} />
        </svg>
      );
  }
};

const SYMBOL_NAME_JA: Record<SlotSymbolId, string> = {
  star: '星',
  coin: 'コイン',
  cherry: 'チェリー',
  clover: 'クローバー',
  gem: 'ダイヤ',
  heart: 'ハート',
};

export const LuckySlotGame: React.FC<LuckySlotGameProps> = ({ onGamePlayed }) => {
  const reducedMotion = useReducedMotion();
  const engineRef = useRef<LuckySlotEngine>(new LuckySlotEngine());
  const [state, setState] = useState<LuckySlotState>(() => engineRef.current.getState());
  const [displayReels, setDisplayReels] = useState<[SlotSymbolId, SlotSymbolId, SlotSymbolId]>([
    'star',
    'coin',
    'cherry',
  ]);
  const [spinningReels, setSpinningReels] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [bestScore, setBestScore] = useState<number>(() =>
    storageService.getHighScore(GameId.LUCKY_SLOT)
  );
  const [bannerKey, setBannerKey] = useState<number>(0);
  const [burstKey, setBurstKey] = useState<number>(0);

  const timersRef = useRef<number[]>([]);
  const intervalRef = useRef<number | null>(null);
  const spinningRef = useRef<[boolean, boolean, boolean]>([false, false, false]);

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) {
      window.clearTimeout(t);
    }
    timersRef.current = [];
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const isSpinning = spinningReels[0] || spinningReels[1] || spinningReels[2];

  const handleFinishSession = useCallback(
    (finalTotalPoints: number) => {
      try {
        const { bestScore: nextBest } = storageService.recordGameScore(
          GameId.LUCKY_SLOT,
          finalTotalPoints
        );
        setBestScore(nextBest);
        onGamePlayed();
      } catch (error) {
        console.error('[LuckySlotGame] スコア保存に失敗しました:', error);
      }
    },
    [onGamePlayed]
  );

  const handleSpin = useCallback(() => {
    try {
      if (isSpinning || engineRef.current.getState().isFinished) {
        return;
      }
      clearTimers();
      soundEngine.playClick();

      const outcome: SlotSpinOutcome = engineRef.current.drawNextSpin();
      spinningRef.current = [true, true, true];
      setSpinningReels([true, true, true]);

      // 高速リール回転演出
      let tick = 0;
      intervalRef.current = window.setInterval(() => {
        tick += 1;
        setDisplayReels((prev) => [
          spinningRef.current[0]
            ? SPIN_CYCLE_SYMBOLS[(tick + 0) % SPIN_CYCLE_SYMBOLS.length]
            : prev[0],
          spinningRef.current[1]
            ? SPIN_CYCLE_SYMBOLS[(tick + 2) % SPIN_CYCLE_SYMBOLS.length]
            : prev[1],
          spinningRef.current[2]
            ? SPIN_CYCLE_SYMBOLS[(tick + 4) % SPIN_CYCLE_SYMBOLS.length]
            : prev[2],
        ]);
      }, 70);

      // 左から右へ順番に停止（520ms -> 960ms -> 1400ms）
      const stopDelays = [520, 960, 1400];
      stopDelays.forEach((delay, idx) => {
        const timer = window.setTimeout(() => {
          spinningRef.current[idx] = false;
          setSpinningReels([...spinningRef.current] as [boolean, boolean, boolean]);
          setDisplayReels((prev) => {
            const next = [...prev] as [SlotSymbolId, SlotSymbolId, SlotSymbolId];
            next[idx] = outcome.reels[idx];
            return next;
          });
          soundEngine.playReelStop();

          if (idx === 2) {
            if (intervalRef.current !== null) {
              window.clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
            const committed = engineRef.current.commitSpin(outcome);
            setState(committed);
            setBannerKey((k) => k + 1);

            if (outcome.tier === 'jackpot') {
              soundEngine.playWin();
              setBurstKey((k) => k + 1);
            } else if (outcome.tier === 'hit' || outcome.tier === 'small-hit') {
              soundEngine.playPerfect();
              setBurstKey((k) => k + 1);
            } else if (outcome.tier === 'mini-hit') {
              soundEngine.playMatch();
            }

            if (committed.isFinished) {
              handleFinishSession(committed.totalPoints);
            }
          }
        }, delay);
        timersRef.current.push(timer);
      });
    } catch (error) {
      console.error('[LuckySlotGame] スピン処理に失敗しました:', error);
    }
  }, [clearTimers, handleFinishSession, isSpinning]);

  const handleRestart = useCallback(() => {
    try {
      clearTimers();
      soundEngine.playClick();
      spinningRef.current = [false, false, false];
      setSpinningReels([false, false, false]);
      const next = engineRef.current.reset();
      setState(next);
      setDisplayReels([...next.currentReels] as [SlotSymbolId, SlotSymbolId, SlotSymbolId]);
    } catch (error) {
      console.error('[LuckySlotGame] リセットに失敗しました:', error);
    }
  }, [clearTimers]);

  const last = state.lastOutcome;

  return (
    <div className="flex flex-col items-center gap-[var(--asobiba-space-md)] w-full">
      {/* ステータスバー */}
      <div className="w-full max-w-[540px] grid grid-cols-4 gap-[var(--asobiba-space-xs)]">
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            のこり回数
          </div>
          <div className="text-[length:var(--asobiba-text-lg)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
            {state.maxSpins - state.spinsUsed}回
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            合計ポイント
          </div>
          <div className="text-[length:var(--asobiba-text-lg)] font-black tabular-nums text-[var(--asobiba-orange-bottom)]">
            <AnimatedNumber value={state.totalPoints} suffix="pt" />
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            当たり回数
          </div>
          <div className="text-[length:var(--asobiba-text-lg)] font-black tabular-nums text-[var(--asobiba-status-success)]">
            <AnimatedNumber value={state.hitCount} suffix="回" />
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            最高記録
          </div>
          <div className="text-[length:var(--asobiba-text-lg)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
            <AnimatedNumber value={bestScore} suffix="pt" />
          </div>
        </div>
      </div>

      {/* スロット筐体本体 */}
      <div className="relative overflow-hidden w-full max-w-[500px] rounded-[var(--asobiba-radius-xl)] border-4 border-[var(--asobiba-outline-brown)] bg-[var(--asobiba-ribbon-purple-bottom)] p-[var(--asobiba-space-lg)] shadow-[var(--asobiba-shadow-featured)] flex flex-col items-center gap-[var(--asobiba-space-md)]">
        {/* WebGL アーケードパルス・シェーダー */}
        <ShaderBackdrop preset="arcade-pulse" opacity={0.2} className="mix-blend-soft-light" />

        {/* 当たり時のパーティクルバースト */}
        <CelebrationBurst triggerKey={burstKey} />

        {/* 上部電飾タイトル */}
        <div className="relative z-10 px-[var(--asobiba-space-lg)] py-[var(--asobiba-space-xxs)] rounded-[var(--asobiba-radius-md)] border-2 border-[var(--asobiba-outline-brown)] bg-[var(--asobiba-ribbon-gold-top)] text-[var(--asobiba-outline-brown)] font-black text-[length:var(--asobiba-text-md)] flex items-center gap-[var(--asobiba-space-xs)]">
          <PixelStarIcon size={18} />
          <span>LUCKY SLOT 777</span>
          <PixelStarIcon size={18} />
        </div>

        {/* 3つのリール窓 */}
        <div className="relative z-10 w-full grid grid-cols-3 gap-[var(--asobiba-space-sm)] p-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-md)] border-4 border-[var(--asobiba-outline-brown)] bg-[var(--asobiba-card-bg-tint)]">
          {displayReels.map((sym, idx) => (
            <motion.div
              key={idx}
              animate={
                reducedMotion
                  ? undefined
                  : spinningReels[idx]
                  ? { y: [0, -3, 3, 0], scale: 0.96 }
                  : { y: [6, 0], scale: [1.06, 1] }
              }
              transition={
                spinningReels[idx]
                  ? { duration: 0.14, repeat: Infinity }
                  : { type: 'spring', stiffness: 460, damping: 20 }
              }
              aria-label={`リール${idx + 1}：${SYMBOL_NAME_JA[sym]}`}
              className={`h-[104px] sm:h-[118px] rounded-[var(--asobiba-radius-sm)] border-3 border-[var(--asobiba-card-border-strong)] bg-[var(--asobiba-card-bg)] flex flex-col items-center justify-center gap-1 ${
                spinningReels[idx] ? 'opacity-85' : ''
              }`}
            >
              <SlotSymbolArt symbol={sym} size={52} />
              <span className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-text-secondary)]">
                {SYMBOL_NAME_JA[sym]}
              </span>
            </motion.div>
          ))}
        </div>

        {/* 当たりランク別リアクションバナー */}
        <div
          key={bannerKey}
          className={`relative z-10 w-full min-h-[54px] rounded-[var(--asobiba-radius-md)] border-2 px-[var(--asobiba-space-md)] py-[var(--asobiba-space-xs)] flex items-center justify-center gap-[var(--asobiba-space-xs)] text-center font-black ${
            isSpinning
              ? 'bg-[var(--asobiba-card-bg)] border-[var(--asobiba-card-border)] text-[var(--asobiba-text-primary)]'
              : last?.tier === 'jackpot'
              ? 'bg-[var(--asobiba-ribbon-gold-top)] border-[var(--asobiba-outline-brown)] text-[var(--asobiba-outline-brown)] asobiba-animate-pop'
              : last && last.points >= 50
              ? 'bg-[var(--asobiba-cat-action-start)] border-[var(--asobiba-cat-action-border)] text-[var(--asobiba-cat-action-title)] asobiba-animate-pop'
              : last && last.points > 0
              ? 'bg-[var(--asobiba-cat-luck-start)] border-[var(--asobiba-cat-luck-border)] text-[var(--asobiba-cat-luck-title)] asobiba-animate-pop'
              : 'bg-[var(--asobiba-card-bg)] border-[var(--asobiba-card-border)] text-[var(--asobiba-text-secondary)]'
          }`}
        >
          {isSpinning ? (
            <span>リール回転中… ドキドキ！</span>
          ) : last ? (
            <>
              {last.points >= 50 && <PixelSparkleIcon size={20} />}
              <span>
                {last.label} {last.points > 0 ? `+${last.points}pt` : '（0pt）'}
              </span>
              {last.points >= 50 && <PixelSparkleIcon size={20} />}
            </>
          ) : (
            <span>ボタンを押して全10回のスロットに挑戦しよう！</span>
          )}
        </div>

        {/* スピンボタン or もう一度遊ぶ */}
        {!state.isFinished ? (
          <button
            type="button"
            disabled={isSpinning}
            onClick={handleSpin}
            className="relative z-10 asobiba-btn asobiba-btn-pink px-[var(--asobiba-space-xxl)] py-[var(--asobiba-space-md)] min-h-[56px] text-[length:var(--asobiba-text-lg)]"
          >
            {isSpinning
              ? '回転中…'
              : `スロットを回す（${state.spinsUsed + 1}/${state.maxSpins}）`}
          </button>
        ) : (
          <div className="relative z-10 w-full rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-card-bg)] border-3 border-[var(--asobiba-card-border-strong)] p-[var(--asobiba-space-md)] text-center flex flex-col items-center gap-[var(--asobiba-space-sm)] asobiba-animate-pop">
            <div className="flex items-center gap-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-lg)] font-black text-[var(--asobiba-text-primary)]">
              <PixelCrownIcon size={24} />
              <span>10回チャレンジ終了！</span>
            </div>
            <p className="text-[length:var(--asobiba-text-md)] font-black text-[var(--asobiba-orange-bottom)] tabular-nums">
              合計 {state.totalPoints} ポイント ／ 当たり {state.hitCount} 回！
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="asobiba-btn asobiba-btn-pink px-[var(--asobiba-space-xl)] py-[var(--asobiba-space-sm)] min-h-[50px] text-[length:var(--asobiba-text-md)]"
            >
              もう一度10回遊ぶ
            </button>
          </div>
        )}
      </div>

      {/* 結果画像シェアパネル（全10回終了時に表示） */}
      {state.isFinished && (
        <div className="w-full max-w-[500px]">
          <GameResultSharePanel
            payload={{
              gameId: GameId.LUCKY_SLOT,
              gameTitle: 'ラッキースロット',
              badgeLabel: state.totalPoints >= 250 ? 'SUPER LUCKY!' : '10 SPINS FINISH!',
              primaryLabel: '獲得ポイント（10回）',
              primaryResult: `${state.totalPoints} pt`,
              stats: [
                { label: '当たり回数', value: `${state.hitCount}回` },
                { label: '最高記録', value: `${bestScore}pt` },
              ],
              comment:
                state.hitCount >= 5
                  ? `絶好調！10回まわして${state.hitCount}回当たり＆合計${state.totalPoints}ポイント獲得！`
                  : `ラッキースロット全10回プレイ完了！合計${state.totalPoints}ポイント（当たり${state.hitCount}回）でした！`,
              hashtags: ['ラッキースロット', '運試し'],
              accentColor: ASOBIBA_THEME.colors.ribbonPurpleBottom,
            }}
          />
        </div>
      )}

      {/* 配点表（換金なしの純粋ポイント制明記） */}
      <div className="w-full max-w-[500px] asobiba-card p-[var(--asobiba-space-md)]">
        <h3 className="text-[length:var(--asobiba-text-sm)] font-black text-[var(--asobiba-text-primary)] mb-[var(--asobiba-space-xs)]">
          役とポイント表（全10回プレイ）
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-secondary)]">
          <div className="rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-card-bg-tint)] p-2">
            星・星・星：<span className="font-black text-[var(--asobiba-orange-bottom)]">100pt</span>
          </div>
          <div className="rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-card-bg-tint)] p-2">
            コイン×3：<span className="font-black text-[var(--asobiba-status-success)]">70pt</span>
          </div>
          <div className="rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-card-bg-tint)] p-2">
            チェリー×3：<span className="font-black text-[var(--asobiba-status-info)]">50pt</span>
          </div>
          <div className="rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-card-bg-tint)] p-2">
            同じ絵柄×2：<span className="font-black text-[var(--asobiba-text-primary)]">20pt</span>
          </div>
          <div className="rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-card-bg-tint)] p-2">
            その他：<span className="font-black text-[var(--asobiba-text-muted)]">0pt</span>
          </div>
        </div>
        <p className="mt-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-text-muted)]">
          ※ スコアを楽しむ純粋なミニゲームです。現金や景品との交換要素はありません。
        </p>
      </div>
    </div>
  );
};
