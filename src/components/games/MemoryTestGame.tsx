/**
 * 記憶力テスト（MEMORY TEST）ゲームコンポーネント
 * ドット絵アイコンが描かれたカードを記憶してペアを揃える神経衰弱ゲームです。
 */

import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  MEMORY_DIFFICULTY_LIST,
  MemoryDifficulty,
  MemoryTestEngine,
  MemoryTestState,
} from '../../games/engines/MemoryTestEngine';
import { PixelMemorySymbolIcon, PixelStarIcon } from '../common/PixelArtIcons';
import { RetroButton } from '../common/RetroButton';
import { GameResultSharePanel } from '../common/GameResultSharePanel';
import { ASOBIBA_THEME } from '../../theme/theme';

export interface MemoryTestGameProps {
  onGamePlayed: () => void;
}

export const MemoryTestGame: React.FC<MemoryTestGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<MemoryTestEngine>(new MemoryTestEngine('easy'));
  const mismatchTimerRef = useRef<number | null>(null);
  const countedRef = useRef<boolean>(false);

  const [state, setState] = useState<MemoryTestState>(() => engineRef.current.getState());
  const [bestMoves, setBestMoves] = useState<number | null>(() =>
    storageService.getBestMoves(`${GameId.MEMORY_TEST}_easy`)
  );

  const activeConfig = MemoryTestEngine.getDifficultyConfig(state.difficulty);

  useEffect(() => {
    return () => {
      if (mismatchTimerRef.current !== null) {
        window.clearTimeout(mismatchTimerRef.current);
      }
    };
  }, []);

  const handleDifficultyChange = (difficulty: MemoryDifficulty): void => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    soundEngine.playClick();
    countedRef.current = false;
    setState(engineRef.current.setDifficulty(difficulty));
    setBestMoves(storageService.getBestMoves(`${GameId.MEMORY_TEST}_${difficulty}`));
  };

  const handleReset = (): void => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    soundEngine.playClick();
    countedRef.current = false;
    setState(engineRef.current.reset());
  };

  const handleFlip = (uid: string): void => {
    const res = engineRef.current.flipCard(uid);
    if (res.outcome === 'ignored') return;

    if (!countedRef.current) {
      countedRef.current = true;
      storageService.incrementPlayCount(GameId.MEMORY_TEST);
      onGamePlayed();
    }

    setState(res.state);

    if (res.outcome === 'first') {
      soundEngine.playFlip();
    } else if (res.outcome === 'match') {
      soundEngine.playWin();
    } else if (res.outcome === 'complete') {
      soundEngine.playSuperWin();
      const nextBest = storageService.recordBestMoves(
        `${GameId.MEMORY_TEST}_${res.state.difficulty}`,
        res.state.moves
      );
      setBestMoves(nextBest);
    } else if (res.outcome === 'mismatch') {
      soundEngine.playFlip();
      const delayMs = MemoryTestEngine.getDifficultyConfig(res.state.difficulty).mismatchDelayMs;
      mismatchTimerRef.current = window.setTimeout(() => {
        setState(engineRef.current.resolveMismatch());
        mismatchTimerRef.current = null;
      }, delayMs);
    }
  };

  const isCompactGrid = state.difficulty === 'hard' || state.difficulty === 'expert';
  const gridLayoutClass =
    state.difficulty === 'easy'
      ? 'grid-cols-3 sm:grid-cols-4 max-w-lg'
      : state.difficulty === 'normal'
      ? 'grid-cols-4 max-w-lg'
      : 'grid-cols-4 sm:grid-cols-6 max-w-2xl';
  const symbolIconSize =
    state.difficulty === 'expert' ? 28 : state.difficulty === 'hard' ? 32 : 40;
  const backStarSize =
    state.difficulty === 'expert' ? 24 : state.difficulty === 'hard' ? 28 : 34;

  return (
    <div className="asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-md)]">
      {/* 難易度切り替え（4段階）＆ステータスHUD */}
      <div className="flex flex-col gap-[var(--asobiba-space-sm)]">
        <div className="flex flex-wrap items-center gap-[var(--asobiba-space-xs)]">
          {MEMORY_DIFFICULTY_LIST.map((diff) => (
            <RetroButton
              key={diff.id}
              variant={state.difficulty === diff.id ? 'orange' : 'cream'}
              size="sm"
              onClick={() => handleDifficultyChange(diff.id)}
            >
              {diff.label}
            </RetroButton>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-[var(--asobiba-space-sm)] p-[var(--asobiba-space-xs)] sm:px-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border border-[var(--asobiba-card-border)]">
          <span className="font-bold text-[length:var(--asobiba-text-sm)] tabular-nums">
            レベル：{activeConfig.shortLabel} · 手数：{state.moves}回 · ペア：{state.matchedPairs}/{state.totalPairs}
            {bestMoves !== null ? ` · ベスト：${bestMoves}回` : ''}
          </span>
          <RetroButton
            variant="cream"
            size="sm"
            onClick={handleReset}
            iconLeft={<RotateCcw size={15} />}
          >
            シャッフル
          </RetroButton>
        </div>
      </div>

      {/* カードグリッド */}
      <div
        className={`grid mx-auto ${
          isCompactGrid ? 'gap-[var(--asobiba-space-xs)]' : 'gap-[var(--asobiba-space-sm)]'
        } ${gridLayoutClass}`}
      >
        {state.cards.map((card) => {
          const revealed = card.isFlipped || card.isMatched;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(card.uid)}
              disabled={revealed || state.isCheckingMismatch}
              aria-label={revealed ? `${card.label}のカード` : '伏せられたカード'}
              className={`aspect-square rounded-[var(--asobiba-radius-md)] border-3 flex flex-col items-center justify-center gap-[2px] p-[2px] cursor-pointer transition-transform active:scale-95 ${
                card.isMatched
                  ? 'bg-[var(--asobiba-cat-luck-end)] border-[var(--asobiba-status-success)]'
                  : revealed
                  ? 'bg-[var(--asobiba-card-bg)] border-[var(--asobiba-cat-brain-border)]'
                  : 'bg-[var(--asobiba-ribbon-purple-bottom)] border-[var(--asobiba-card-border)] shadow-[var(--asobiba-shadow-card)] hover:-translate-y-0.5'
              }`}
            >
              {revealed ? (
                <>
                  <PixelMemorySymbolIcon symbol={card.symbolId} size={symbolIconSize} />
                  <span
                    className={`font-extrabold text-[var(--asobiba-text-primary)] leading-tight truncate max-w-full ${
                      isCompactGrid
                        ? 'text-[10px] sm:text-[length:var(--asobiba-text-xs)]'
                        : 'text-[length:var(--asobiba-text-xs)]'
                    }`}
                  >
                    {card.label}
                  </span>
                </>
              ) : (
                <PixelStarIcon size={backStarSize} />
              )}
            </button>
          );
        })}
      </div>

      {/* クリアメッセージ */}
      {state.isComplete && (
        <div className="space-y-[var(--asobiba-space-md)]">
          <div className="asobiba-animate-pop p-[var(--asobiba-space-md)] rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-cat-luck-start)] border-2 border-[var(--asobiba-cat-luck-border)] text-center space-y-[var(--asobiba-space-sm)]">
            <p className="font-black text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-cat-luck-title)]">
              {activeConfig.label} 全ペア発見クリア！！（{state.moves}回で達成）
            </p>
            <RetroButton variant="pink" size="md" onClick={handleReset}>
              もう一度遊ぶ
            </RetroButton>
          </div>

          <GameResultSharePanel
            payload={{
              gameId: GameId.MEMORY_TEST,
              gameTitle: '記憶力テスト',
              badgeLabel: 'ALL PAIRS CLEAR!',
              primaryLabel: 'クリア手数',
              primaryResult: `${state.moves}回`,
              stats: [
                { label: '難易度', value: activeConfig.shortLabel },
                { label: 'ペア数', value: `${state.totalPairs}ペア` },
                {
                  label: 'ベスト手数',
                  value: bestMoves !== null ? `${bestMoves}回` : `${state.moves}回`,
                },
              ],
              comment: `${activeConfig.label}を${state.moves}回で全ペア発見！記憶力テストをクリアしました！`,
              hashtags: ['記憶力テスト', '神経衰弱'],
              accentColor: ASOBIBA_THEME.colors.ribbonPurpleBottom,
            }}
          />
        </div>
      )}
    </div>
  );
};
