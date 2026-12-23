/**
 * サイコロチャレンジ（DICE CHALLENGE）ゲームコンポーネント
 * 2つの16bitドット絵サイコロの出目合計を予想して連勝＆高得点を狙う運試しゲームです。
 */

import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  DICE_PREDICTION_OPTIONS,
  DiceChallengeEngine,
  DiceChallengeState,
  DicePredictionId,
} from '../../games/engines/DiceChallengeEngine';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE as P } from '../../theme/theme';
import { PixelPlayTriangleIcon } from '../common/PixelArtIcons';
import { RetroButton } from '../common/RetroButton';
import { GameResultSharePanel } from '../common/GameResultSharePanel';

export interface DiceChallengeGameProps {
  onGamePlayed: () => void;
}

const PIP_POSITIONS: Readonly<Record<number, readonly [number, number][]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 25],
    [72, 25],
    [28, 50],
    [72, 50],
    [28, 75],
    [72, 75],
  ],
};

const PixelDieFace: React.FC<{ value: number; isRolling: boolean }> = ({ value, isRolling }) => {
  const pips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1];
  return (
    <svg
      width="104"
      height="104"
      viewBox="0 0 100 100"
      className={`pixel-art transition-transform ${isRolling ? 'scale-95 rotate-6' : 'scale-100'}`}
      role="img"
      aria-label={`サイコロの出目 ${value}`}
    >
      <rect x="6" y="6" width="88" height="88" rx="14" fill={P.diceWhite} stroke={P.ink} strokeWidth="6" />
      <rect x="10" y="80" width="80" height="10" rx="4" fill={P.diceShade} />
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={value === 1 ? 12 : 8.5}
          fill={value === 1 ? P.diceRedDot : P.diceDot}
        />
      ))}
    </svg>
  );
};

export const DiceChallengeGame: React.FC<DiceChallengeGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<DiceChallengeEngine>(new DiceChallengeEngine());
  const rollIntervalRef = useRef<number | null>(null);
  const rollTimeoutRef = useRef<number | null>(null);

  const [state, setState] = useState<DiceChallengeState>(() => engineRef.current.getState());
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [hasRolled, setHasRolled] = useState<boolean>(false);
  const [displayDice, setDisplayDice] = useState<[number, number]>([5, 2]);
  const [bestScore, setBestScore] = useState<number>(() =>
    storageService.getHighScore(GameId.DICE_CHALLENGE)
  );

  useEffect(() => {
    return () => {
      if (rollIntervalRef.current !== null) window.clearInterval(rollIntervalRef.current);
      if (rollTimeoutRef.current !== null) window.clearTimeout(rollTimeoutRef.current);
    };
  }, []);

  const handleSelectPrediction = (id: DicePredictionId): void => {
    if (isRolling) return;
    soundEngine.playClick();
    setState(engineRef.current.selectPrediction(id));
  };

  const handleRoll = (): void => {
    if (isRolling) return;

    setIsRolling(true);
    soundEngine.playDice();

    rollIntervalRef.current = window.setInterval(() => {
      setDisplayDice([
        Math.floor(Math.random() * 6) + 1,
        Math.floor(Math.random() * 6) + 1,
      ]);
    }, 80);

    rollTimeoutRef.current = window.setTimeout(() => {
      if (rollIntervalRef.current !== null) {
        window.clearInterval(rollIntervalRef.current);
        rollIntervalRef.current = null;
      }

      const res = engineRef.current.roll();
      setDisplayDice([res.state.dieA, res.state.dieB]);
      setState(res.state);
      setIsRolling(false);
      setHasRolled(true);

      storageService.incrementPlayCount(GameId.DICE_CHALLENGE);
      onGamePlayed();

      if (res.state.score > bestScore) {
        const nextBest = storageService.recordHighScore(GameId.DICE_CHALLENGE, res.state.score);
        setBestScore(nextBest);
      }

      if (res.isLuckySeven) {
        soundEngine.playSuperWin();
      } else if (res.won) {
        soundEngine.playWin();
      } else {
        soundEngine.playMiss();
      }
    }, 680);
  };

  const handleReset = (): void => {
    if (isRolling) return;
    soundEngine.playClick();
    const next = engineRef.current.reset();
    setState(next);
    setDisplayDice([next.dieA, next.dieB]);
    setHasRolled(false);
  };

  return (
    <div className="asobiba-featured-frame p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-lg)]">
      {/* スコア・連勝HUD */}
      <div className="flex flex-wrap items-center justify-between gap-[var(--asobiba-space-sm)]">
        <div className="flex flex-wrap items-center gap-[var(--asobiba-space-sm)] font-bold text-[length:var(--asobiba-text-sm)] tabular-nums">
          <span className="px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xxs)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg)] border-2 border-[var(--asobiba-card-border)]">
            スコア：{state.score}点
          </span>
          <span className="px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xxs)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg)] border-2 border-[var(--asobiba-card-border)]">
            現在連勝：{state.streak}連勝（最大 {state.maxStreak}）
          </span>
          <span className="px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xxs)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg)] border-2 border-[var(--asobiba-card-border)] text-[var(--asobiba-orange-bottom)]">
            ベスト：{bestScore}点
          </span>
        </div>

        <RetroButton
          variant="cream"
          size="sm"
          onClick={handleReset}
          disabled={isRolling}
          iconLeft={<RotateCcw size={15} />}
        >
          リセット
        </RetroButton>
      </div>

      {/* サイコロ表示ステージ */}
      <div className="asobiba-featured-sky p-[var(--asobiba-space-lg)] flex flex-col items-center gap-[var(--asobiba-space-md)]">
        <div className="flex items-center justify-center gap-[var(--asobiba-space-lg)]">
          <PixelDieFace value={displayDice[0]} isRolling={isRolling} />
          <PixelDieFace value={displayDice[1]} isRolling={isRolling} />
        </div>

        <div className="font-pixel tabular-nums font-black text-[length:var(--asobiba-text-xl)] text-[var(--asobiba-outline-indigo)]">
          {isRolling ? 'コロコロ…！' : `合計：${displayDice[0] + displayDice[1]}`}
        </div>

        <p
          aria-live="polite"
          className="font-black text-[length:var(--asobiba-text-base)] text-center text-[var(--asobiba-text-primary)]"
        >
          {state.lastMessage}
        </p>
      </div>

      {/* 予想選択ボタン群 */}
      <div className="space-y-[var(--asobiba-space-sm)]">
        <p className="text-center font-extrabold text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-secondary)]">
          1. 出目の予想をえらぼう
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-[var(--asobiba-space-xs)]">
          {DICE_PREDICTION_OPTIONS.map((opt) => {
            const active = state.selectedPrediction === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isRolling}
                onClick={() => handleSelectPrediction(opt.id)}
                className={`p-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-sm)] border-2 text-center cursor-pointer transition-transform ${
                  active
                    ? 'asobiba-nav-item-active scale-[1.02]'
                    : 'bg-[var(--asobiba-card-bg)] border-[var(--asobiba-card-border)] text-[var(--asobiba-text-primary)] hover:-translate-y-0.5'
                }`}
              >
                <div className="font-black text-[length:var(--asobiba-text-sm)]">{opt.label}</div>
                <div className="text-[length:var(--asobiba-text-xs)] opacity-90 font-bold">
                  {opt.conditionText}
                </div>
                <div className="font-pixel text-[length:var(--asobiba-text-xs)] mt-[2px]">
                  +{opt.basePoints}pt〜
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* サイコロを振るボタン */}
      <div className="flex justify-center">
        <RetroButton
          variant="pink"
          size="lg"
          disabled={isRolling}
          onClick={handleRoll}
          iconLeft={<PixelPlayTriangleIcon size={16} />}
          className="min-w-[230px]"
        >
          {isRolling ? '転がっています…' : 'サイコロを振る！'}
        </RetroButton>
      </div>

      {/* 結果画像シェアパネル（サイコロを振った後に表示） */}
      {hasRolled && !isRolling && (
        <GameResultSharePanel
          payload={{
            gameId: GameId.DICE_CHALLENGE,
            gameTitle: 'サイコロチャレンジ',
            badgeLabel: state.streak > 0 ? `${state.streak}連勝中！` : 'DICE RESULT',
            primaryLabel: '現在のスコア',
            primaryResult: `${state.score}点`,
            stats: [
              { label: '出目合計', value: `${displayDice[0] + displayDice[1]}` },
              { label: '最大連勝', value: `${state.maxStreak}連勝` },
              { label: 'ベスト記録', value: `${bestScore}点` },
            ],
            comment: state.lastMessage,
            hashtags: ['サイコロチャレンジ', '運試し'],
            accentColor: ASOBIBA_THEME.colors.ribbonGoldBottom,
          }}
        />
      )}
    </div>
  );
};
