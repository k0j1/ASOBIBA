/**
 * 数字パズル（NUMBER PUZZLE）ゲームコンポーネント
 * 3×3（8パズル）と4×4（15パズル）の2モードで遊べるスライドパズルです。
 */

import React, { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  NumberPuzzleEngine,
  NumberPuzzleState,
  PuzzleBoardSize,
} from '../../games/engines/NumberPuzzleEngine';
import { ASOBIBA_THEME } from '../../theme/theme';
import { RetroButton } from '../common/RetroButton';
import { GameResultSharePanel } from '../common/GameResultSharePanel';

export interface NumberPuzzleGameProps {
  onGamePlayed: () => void;
}

export const NumberPuzzleGame: React.FC<NumberPuzzleGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<NumberPuzzleEngine>(new NumberPuzzleEngine(3));
  const countedRef = useRef<boolean>(false);

  const [state, setState] = useState<NumberPuzzleState>(() => engineRef.current.getState());
  const [bestMoves, setBestMoves] = useState<number | null>(() =>
    storageService.getBestMoves(`${GameId.NUMBER_PUZZLE}_3`)
  );

  const handleSizeChange = (size: PuzzleBoardSize): void => {
    soundEngine.playClick();
    countedRef.current = false;
    setState(engineRef.current.setSize(size));
    setBestMoves(storageService.getBestMoves(`${GameId.NUMBER_PUZZLE}_${size}`));
  };

  const handleReset = (): void => {
    soundEngine.playClick();
    countedRef.current = false;
    setState(engineRef.current.reset());
  };

  const handleTileClick = (index: number): void => {
    const res = engineRef.current.slideTile(index);
    if (!res.moved) return;

    if (!countedRef.current) {
      countedRef.current = true;
      storageService.incrementPlayCount(GameId.NUMBER_PUZZLE);
      onGamePlayed();
    }

    setState(res.state);

    if (res.state.isSolved) {
      soundEngine.playSuperWin();
      const nextBest = storageService.recordBestMoves(
        `${GameId.NUMBER_PUZZLE}_${res.state.size}`,
        res.state.moves
      );
      setBestMoves(nextBest);
    } else {
      soundEngine.playClick();
    }
  };

  return (
    <div className="asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-xl)] flex flex-col items-center gap-[var(--asobiba-space-md)]">
      {/* サイズ切替＆手数HUD */}
      <div className="w-full max-w-md flex flex-wrap items-center justify-between gap-[var(--asobiba-space-sm)]">
        <div className="flex items-center gap-[var(--asobiba-space-xs)]">
          <RetroButton
            variant={state.size === 3 ? 'orange' : 'cream'}
            size="sm"
            onClick={() => handleSizeChange(3)}
          >
            3×3（かんたん）
          </RetroButton>
          <RetroButton
            variant={state.size === 4 ? 'orange' : 'cream'}
            size="sm"
            onClick={() => handleSizeChange(4)}
          >
            4×4（むずかしい）
          </RetroButton>
        </div>

        <RetroButton
          variant="cream"
          size="sm"
          onClick={handleReset}
          iconLeft={<RotateCcw size={15} />}
        >
          シャッフル
        </RetroButton>
      </div>

      <div className="font-bold text-[length:var(--asobiba-text-sm)] tabular-nums text-[var(--asobiba-text-secondary)]">
        スライド手数：{state.moves}回
        {bestMoves !== null ? ` · 自己ベスト：${bestMoves}回` : ''}
      </div>

      {/* パズルボード */}
      <div
        className="w-full max-w-[340px] aspect-square p-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-md)] border-4 border-[var(--asobiba-outline-brown)]"
        style={{ backgroundColor: ASOBIBA_THEME.colors.tileBoardBg }}
      >
        <div
          className="grid gap-[var(--asobiba-space-xs)] w-full h-full"
          style={{
            gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${state.size}, minmax(0, 1fr))`,
          }}
        >
          {state.tiles.map((num, idx) => {
            if (num === 0) {
              return (
                <div
                  key={`empty-${idx}`}
                  aria-hidden="true"
                  className="rounded-[var(--asobiba-radius-sm)] border-2 border-dashed border-[var(--asobiba-outline-brown)]/30"
                  style={{ backgroundColor: ASOBIBA_THEME.colors.tileEmptyBg }}
                />
              );
            }
            const movable = engineRef.current.canMove(idx);
            const isCorrectSpot = num === idx + 1;
            const segColor =
              ASOBIBA_THEME.colors.wheelSegments[(num - 1) % ASOBIBA_THEME.colors.wheelSegments.length];

            return (
              <button
                key={num}
                type="button"
                onClick={() => handleTileClick(idx)}
                disabled={!movable}
                className={`rounded-[var(--asobiba-radius-sm)] border-3 font-pixel tabular-nums font-black text-[length:var(--asobiba-text-xl)] text-[var(--asobiba-text-inverse)] flex items-center justify-center transition-transform ${
                  movable ? 'cursor-pointer hover:scale-[1.03] active:scale-95' : 'cursor-default'
                }`}
                style={{
                  backgroundColor: segColor,
                  borderColor: isCorrectSpot
                    ? ASOBIBA_THEME.colors.wheelGoldRimInner
                    : ASOBIBA_THEME.colors.textOutlineBrown,
                  boxShadow: ASOBIBA_THEME.shadows.ribbon,
                }}
              >
                {num}
              </button>
            );
          })}
        </div>
      </div>

      {state.isSolved && (
        <div className="w-full max-w-xl flex flex-col items-center gap-[var(--asobiba-space-md)]">
          <div className="asobiba-animate-pop w-full max-w-md p-[var(--asobiba-space-md)] rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-cat-luck-start)] border-2 border-[var(--asobiba-cat-luck-border)] text-center space-y-[var(--asobiba-space-sm)]">
            <p className="font-black text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-cat-luck-title)]">
              パーフェクトクリア！！（{state.moves}回で完成）
            </p>
            <RetroButton variant="pink" size="md" onClick={handleReset}>
              もう一度チャレンジ
            </RetroButton>
          </div>

          <GameResultSharePanel
            payload={{
              gameId: GameId.NUMBER_PUZZLE,
              gameTitle: '数字パズル',
              badgeLabel: 'PERFECT CLEAR!',
              primaryLabel: '完成手数',
              primaryResult: `${state.moves}回`,
              stats: [
                { label: 'モード', value: `${state.size}×${state.size}` },
                {
                  label: '自己ベスト',
                  value: bestMoves !== null ? `${bestMoves}回` : `${state.moves}回`,
                },
              ],
              comment: `${state.size}×${state.size}スライドパズルを${state.moves}回でパーフェクト完成！`,
              hashtags: ['数字パズル', 'スライドパズル'],
              accentColor: ASOBIBA_THEME.colors.blueBtnBottom,
            }}
          />
        </div>
      )}
    </div>
  );
};
