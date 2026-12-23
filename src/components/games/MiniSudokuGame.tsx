/**
 * ミニ数独（MINI SUDOKU）プレイ画面コンポーネント
 * 4×4・6×6切替、初級/中級/上級、スマホ対応数字パッド＆キーボード入力、ミス表示、ヒント機能を提供します。
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  MiniSudokuEngine,
  MiniSudokuState,
  SUDOKU_DIFFICULTY_META,
  SudokuBoardSize,
  SudokuDifficulty,
} from '../../games/engines/MiniSudokuEngine';
import { PixelCrownIcon, PixelSparkleIcon } from '../common/PixelArtIcons';
import { AnimatedNumber, CelebrationBurst } from '../motion/MotionPrimitives';
import { GameResultSharePanel } from '../common/GameResultSharePanel';
import { ASOBIBA_THEME } from '../../theme/theme';

export interface MiniSudokuGameProps {
  onGamePlayed: () => void;
}

const formatTime = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const MiniSudokuGame: React.FC<MiniSudokuGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<MiniSudokuEngine>(new MiniSudokuEngine(4, 'easy'));
  const [state, setState] = useState<MiniSudokuState>(() => engineRef.current.getState());
  const [bestScore, setBestScore] = useState<number>(() =>
    storageService.getHighScore(GameId.MINI_SUDOKU)
  );
  const [shakeBoard, setShakeBoard] = useState<boolean>(false);
  const [burstKey, setBurstKey] = useState<number>(0);

  const handleVictorySave = useCallback(
    (score: number) => {
      try {
        soundEngine.playWin();
        setBurstKey((k) => k + 1);
        const { bestScore: nextBest } = storageService.recordGameScore(GameId.MINI_SUDOKU, score);
        setBestScore(nextBest);
        onGamePlayed();
      } catch (error) {
        console.error('[MiniSudokuGame] クリア記録の保存に失敗しました:', error);
      }
    },
    [onGamePlayed]
  );

  // 1秒ごとのクリアタイム計測
  useEffect(() => {
    if (state.isCleared) {
      return;
    }
    const timer = window.setInterval(() => {
      setState(engineRef.current.tickSecond());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.isCleared]);

  const handleStartConfig = useCallback((size: SudokuBoardSize, difficulty: SudokuDifficulty) => {
    try {
      soundEngine.playClick();
      const next = engineRef.current.generateNewPuzzle(size, difficulty);
      setState(next);
    } catch (error) {
      console.error('[MiniSudokuGame] 問題生成に失敗しました:', error);
    }
  }, []);

  const handleInputNumber = useCallback(
    (num: number) => {
      try {
        const result = engineRef.current.inputNumber(num);
        setState(result.state);
        if (result.outcome === 'victory') {
          handleVictorySave(result.state.score);
        } else if (result.outcome === 'mistake') {
          soundEngine.playError();
          setShakeBoard(true);
          window.setTimeout(() => setShakeBoard(false), 300);
        } else if (result.outcome === 'correct' || result.outcome === 'cleared-cell') {
          soundEngine.playClick();
        }
      } catch (error) {
        console.error('[MiniSudokuGame] 数字入力処理でエラーが発生しました:', error);
      }
    },
    [handleVictorySave]
  );

  const handleHint = useCallback(() => {
    try {
      const result = engineRef.current.applyHint();
      if (!result.applied) {
        return;
      }
      setState(result.state);
      if (result.victory) {
        handleVictorySave(result.state.score);
      } else {
        soundEngine.playMatch();
      }
    } catch (error) {
      console.error('[MiniSudokuGame] ヒント処理でエラーが発生しました:', error);
    }
  }, [handleVictorySave]);

  // PCキーボード入力（数字キー・Backspace・矢印キー移動）
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (state.isCleared) {
        return;
      }
      const key = event.key;
      if (key >= '1' && key <= String(state.size)) {
        event.preventDefault();
        handleInputNumber(Number(key));
        return;
      }
      if (key === 'Backspace' || key === 'Delete' || key === '0') {
        event.preventDefault();
        handleInputNumber(0);
        return;
      }
      if (!state.selectedCell) {
        return;
      }
      const { row, col } = state.selectedCell;
      if (key === 'ArrowUp') {
        event.preventDefault();
        setState(engineRef.current.selectCell((row + state.size - 1) % state.size, col));
      } else if (key === 'ArrowDown') {
        event.preventDefault();
        setState(engineRef.current.selectCell((row + 1) % state.size, col));
      } else if (key === 'ArrowLeft') {
        event.preventDefault();
        setState(engineRef.current.selectCell(row, (col + state.size - 1) % state.size));
      } else if (key === 'ArrowRight') {
        event.preventDefault();
        setState(engineRef.current.selectCell(row, (col + 1) % state.size));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleInputNumber, state.isCleared, state.selectedCell, state.size]);

  const digits = Array.from({ length: state.size }, (_, idx) => idx + 1);
  const selectedVal =
    state.selectedCell && state.cells[state.selectedCell.row]?.[state.selectedCell.col]?.value
      ? state.cells[state.selectedCell.row][state.selectedCell.col].value
      : 0;

  return (
    <div className="flex flex-col items-center gap-[var(--asobiba-space-md)] w-full">
      {/* 盤面サイズ・難易度セレクト */}
      <div className="w-full max-w-[540px] flex flex-wrap items-center justify-between gap-[var(--asobiba-space-xs)]">
        <div className="flex items-center gap-[var(--asobiba-space-xxs)]" role="group" aria-label="盤面サイズ">
          {([4, 6] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => handleStartConfig(sz, state.difficulty)}
              className={`asobiba-btn px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xxs)] min-h-[40px] text-[length:var(--asobiba-text-sm)] ${
                state.size === sz ? 'asobiba-btn-orange' : 'asobiba-btn-cream'
              }`}
            >
              {sz}×{sz}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-[var(--asobiba-space-xxs)]" role="group" aria-label="難易度">
          {(['easy', 'medium', 'hard'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => handleStartConfig(state.size, diff)}
              className={`asobiba-btn px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xxs)] min-h-[40px] text-[length:var(--asobiba-text-sm)] ${
                state.difficulty === diff ? 'asobiba-btn-blue' : 'asobiba-btn-cream'
              }`}
            >
              {SUDOKU_DIFFICULTY_META[diff].label}
            </button>
          ))}
        </div>
      </div>

      {/* ステータスバー */}
      <div className="w-full max-w-[540px] grid grid-cols-4 gap-[var(--asobiba-space-xs)]">
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            タイム
          </div>
          <div className="text-[length:var(--asobiba-text-md)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
            {formatTime(state.elapsedSeconds)}
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            ミス回数
          </div>
          <div
            className={`text-[length:var(--asobiba-text-md)] font-black tabular-nums ${
              state.mistakes > 0
                ? 'text-[var(--asobiba-status-error)]'
                : 'text-[var(--asobiba-text-primary)]'
            }`}
          >
            {state.mistakes}回
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            ヒント
          </div>
          <div className="text-[length:var(--asobiba-text-md)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
            {state.hintsUsed}回
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            最高スコア
          </div>
          <div className="text-[length:var(--asobiba-text-md)] font-black tabular-nums text-[var(--asobiba-orange-bottom)]">
            <AnimatedNumber value={bestScore} />
          </div>
        </div>
      </div>

      {/* 数独盤面 */}
      <div
        className={`relative overflow-hidden w-full max-w-[400px] p-[var(--asobiba-space-xs)] rounded-[var(--asobiba-radius-md)] border-4 border-[var(--asobiba-outline-brown)] bg-[var(--asobiba-card-bg)] shadow-[var(--asobiba-shadow-card)] ${
          shakeBoard ? 'asobiba-animate-shake' : ''
        }`}
      >
        <CelebrationBurst triggerKey={burstKey} />
        <div
          className="grid w-full aspect-square"
          style={{ gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))` }}
          role="grid"
          aria-label={`${state.size}×${state.size}ミニ数独盤面`}
        >
          {state.cells.map((rowArr, r) =>
            rowArr.map((cell, c) => {
              const isSelected =
                state.selectedCell?.row === r && state.selectedCell?.col === c;
              const isRelated =
                state.selectedCell !== null &&
                (state.selectedCell.row === r || state.selectedCell.col === c);
              const isSameDigit = selectedVal > 0 && cell.value === selectedVal;

              const thickRight = (c + 1) % state.boxCols === 0 && c !== state.size - 1;
              const thickBottom = (r + 1) % state.boxRows === 0 && r !== state.size - 1;

              let bgClass = 'bg-[var(--asobiba-card-bg)]';
              if (cell.isError) {
                bgClass = 'bg-[var(--asobiba-simon-red-glow)]';
              } else if (isSelected) {
                bgClass = 'bg-[var(--asobiba-featured-sky-top)]';
              } else if (isSameDigit) {
                bgClass = 'bg-[var(--asobiba-cat-luck-start)]';
              } else if (isRelated) {
                bgClass = 'bg-[var(--asobiba-card-bg-tint)]';
              } else if (cell.fixed) {
                bgClass = 'bg-[var(--asobiba-page-bg-subtle)]';
              }

              let textClass = 'text-[var(--asobiba-status-info)]';
              if (cell.isError) {
                textClass = 'text-[var(--asobiba-status-error)]';
              } else if (cell.fixed) {
                textClass = 'text-[var(--asobiba-text-primary)]';
              } else if (cell.isHinted) {
                textClass = 'text-[var(--asobiba-status-success)]';
              }

              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setState(engineRef.current.selectCell(r, c));
                  }}
                  aria-label={`${r + 1}行${c + 1}列 ${cell.value === 0 ? '空欄' : cell.value}${
                    cell.fixed ? ' 固定' : ''
                  }${cell.isError ? ' ミス' : ''}`}
                  className={`relative flex items-center justify-center font-black tabular-nums cursor-pointer select-none transition-colors border border-[var(--asobiba-card-border)] ${
                    thickRight ? 'border-r-[3px] border-r-[var(--asobiba-outline-brown)]' : ''
                  } ${
                    thickBottom ? 'border-b-[3px] border-b-[var(--asobiba-outline-brown)]' : ''
                  } ${bgClass} ${textClass} ${
                    state.size === 4
                      ? 'text-[length:var(--asobiba-text-xxl)]'
                      : 'text-[length:var(--asobiba-text-xl)]'
                  }`}
                >
                  {cell.value !== 0 ? cell.value : ''}
                  {cell.isError && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0.5 right-1 text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-status-error)]"
                    >
                      !
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* メッセージ＆クリア表示 */}
      <div
        className={`w-full max-w-[540px] rounded-[var(--asobiba-radius-md)] border-2 p-[var(--asobiba-space-sm)] text-center font-bold text-[length:var(--asobiba-text-sm)] ${
          state.isCleared
            ? 'bg-[var(--asobiba-cat-luck-start)] border-[var(--asobiba-cat-luck-border)] text-[var(--asobiba-cat-luck-title)] asobiba-animate-pop'
            : 'bg-[var(--asobiba-card-bg-tint)] border-[var(--asobiba-card-border)] text-[var(--asobiba-text-primary)]'
        }`}
      >
        <div className="flex items-center justify-center gap-[var(--asobiba-space-xs)]">
          {state.isCleared && <PixelCrownIcon size={22} />}
          <span>{state.statusMessage}</span>
        </div>
        {state.isCleared && (
          <div className="mt-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-text-secondary)]">
            クリアタイム：{formatTime(state.elapsedSeconds)} ／ ミス：{state.mistakes}回 ／ ヒント：
            {state.hintsUsed}回
          </div>
        )}
      </div>

      {/* 結果画像シェアパネル（クリア時に表示） */}
      {state.isCleared && (
        <div className="w-full max-w-[540px]">
          <GameResultSharePanel
            payload={{
              gameId: GameId.MINI_SUDOKU,
              gameTitle: 'ミニ数独',
              badgeLabel: 'SUDOKU CLEAR!',
              primaryLabel: 'クリアスコア',
              primaryResult: `${state.score.toLocaleString()} pt`,
              stats: [
                {
                  label: '盤面 / 難易度',
                  value: `${state.size}×${state.size} ${SUDOKU_DIFFICULTY_META[state.difficulty].label}`,
                },
                { label: 'タイム', value: formatTime(state.elapsedSeconds) },
                { label: 'ミス回数', value: `${state.mistakes}回` },
              ],
              comment:
                state.mistakes === 0
                  ? `${state.size}×${state.size}ミニ数独（${SUDOKU_DIFFICULTY_META[state.difficulty].label}）をノーミス・${formatTime(state.elapsedSeconds)}でクリア！`
                  : `${state.size}×${state.size}ミニ数独（${SUDOKU_DIFFICULTY_META[state.difficulty].label}）を${formatTime(state.elapsedSeconds)}でクリア！最高記録：${bestScore}pt`,
              hashtags: ['ミニ数独', '数独', '脳トレ'],
              accentColor: ASOBIBA_THEME.colors.ribbonIndigoBottom,
            }}
          />
        </div>
      )}

      {/* スマホでも押しやすい数字入力パッド */}
      <div className="w-full max-w-[540px] flex flex-col gap-[var(--asobiba-space-xs)]">
        <div
          className="grid gap-[var(--asobiba-space-xs)]"
          style={{ gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))` }}
        >
          {digits.map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={state.isCleared}
              onClick={() => handleInputNumber(digit)}
              className="asobiba-btn asobiba-btn-orange min-h-[52px] text-[length:var(--asobiba-text-xl)] font-black tabular-nums"
            >
              {digit}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-[var(--asobiba-space-xs)]">
          <button
            type="button"
            disabled={state.isCleared}
            onClick={() => handleInputNumber(0)}
            className="asobiba-btn asobiba-btn-cream min-h-[46px] text-[length:var(--asobiba-text-sm)]"
          >
            消す
          </button>
          <button
            type="button"
            disabled={state.isCleared}
            onClick={handleHint}
            className="asobiba-btn asobiba-btn-blue min-h-[46px] text-[length:var(--asobiba-text-sm)]"
          >
            <PixelSparkleIcon size={16} />
            <span>ヒント</span>
          </button>
          <button
            type="button"
            onClick={() => handleStartConfig(state.size, state.difficulty)}
            className="asobiba-btn asobiba-btn-pink min-h-[46px] text-[length:var(--asobiba-text-sm)]"
          >
            新しい問題
          </button>
        </div>
      </div>
    </div>
  );
};
