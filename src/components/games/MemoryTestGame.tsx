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
  MemoryDifficulty,
  MemoryTestEngine,
  MemoryTestState,
} from '../../games/engines/MemoryTestEngine';
import { PixelMemorySymbolIcon, PixelStarIcon } from '../common/PixelArtIcons';
import { RetroButton } from '../common/RetroButton';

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
      mismatchTimerRef.current = window.setTimeout(() => {
        setState(engineRef.current.resolveMismatch());
        mismatchTimerRef.current = null;
      }, 720);
    }
  };

  return (
    <div className="asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-md)]">
      {/* 難易度切り替え＆ステータスHUD */}
      <div className="flex flex-wrap items-center justify-between gap-[var(--asobiba-space-sm)]">
        <div className="flex items-center gap-[var(--asobiba-space-xs)]">
          <RetroButton
            variant={state.difficulty === 'easy' ? 'orange' : 'cream'}
            size="sm"
            onClick={() => handleDifficultyChange('easy')}
          >
            かんたん（12枚）
          </RetroButton>
          <RetroButton
            variant={state.difficulty === 'normal' ? 'orange' : 'cream'}
            size="sm"
            onClick={() => handleDifficultyChange('normal')}
          >
            ふつう（16枚）
          </RetroButton>
        </div>

        <div className="flex items-center gap-[var(--asobiba-space-sm)]">
          <span className="font-bold text-[length:var(--asobiba-text-sm)] tabular-nums">
            手数：{state.moves}回 · ペア：{state.matchedPairs}/{state.totalPairs}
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
        className={`grid gap-[var(--asobiba-space-sm)] max-w-lg mx-auto ${
          state.difficulty === 'easy' ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-4'
        }`}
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
              className={`aspect-square rounded-[var(--asobiba-radius-md)] border-3 flex flex-col items-center justify-center gap-[2px] cursor-pointer transition-transform active:scale-95 ${
                card.isMatched
                  ? 'bg-[var(--asobiba-cat-luck-end)] border-[var(--asobiba-status-success)]'
                  : revealed
                  ? 'bg-[var(--asobiba-card-bg)] border-[var(--asobiba-cat-brain-border)]'
                  : 'bg-[var(--asobiba-ribbon-purple-bottom)] border-[var(--asobiba-card-border)] shadow-[var(--asobiba-shadow-card)] hover:-translate-y-0.5'
              }`}
            >
              {revealed ? (
                <>
                  <PixelMemorySymbolIcon symbol={card.symbolId} size={40} />
                  <span className="text-[length:var(--asobiba-text-xs)] font-extrabold text-[var(--asobiba-text-primary)]">
                    {card.label}
                  </span>
                </>
              ) : (
                <PixelStarIcon size={34} />
              )}
            </button>
          );
        })}
      </div>

      {/* クリアメッセージ */}
      {state.isComplete && (
        <div className="asobiba-animate-pop p-[var(--asobiba-space-md)] rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-cat-luck-start)] border-2 border-[var(--asobiba-cat-luck-border)] text-center space-y-[var(--asobiba-space-sm)]">
          <p className="font-black text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-cat-luck-title)]">
            全ペア発見クリア！！（{state.moves}回で達成）
          </p>
          <RetroButton variant="pink" size="md" onClick={handleReset}>
            もう一度遊ぶ
          </RetroButton>
        </div>
      )}
    </div>
  );
};
