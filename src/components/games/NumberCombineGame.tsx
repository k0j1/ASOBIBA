/**
 * 数字合成（NUMBER COMBINE）ゲームコンポーネント
 * 矢印キー・スワイプ・画面内方向ボタンで4×4パネルを合体させます。
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  MoveDirection,
  NumberCombineEngine,
  NumberCombineState,
} from '../../games/engines/NumberCombineEngine';
import { ASOBIBA_THEME } from '../../theme/theme';
import { RetroButton } from '../common/RetroButton';
import { GameResultSharePanel } from '../common/GameResultSharePanel';

export interface NumberCombineGameProps {
  onGamePlayed: () => void;
}

export const NumberCombineGame: React.FC<NumberCombineGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<NumberCombineEngine>(new NumberCombineEngine());
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const countedRef = useRef<boolean>(false);
  const pruneTimerRef = useRef<number | null>(null);

  const [state, setState] = useState<NumberCombineState>(() => engineRef.current.getState());
  const [bestScore, setBestScore] = useState<number>(() =>
    storageService.getHighScore(GameId.NUMBER_COMBINE)
  );

  const clearPruneTimer = useCallback((): void => {
    if (pruneTimerRef.current !== null) {
      window.clearTimeout(pruneTimerRef.current);
      pruneTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPruneTimer();
    };
  }, [clearPruneTimer]);

  const handleMove = useCallback(
    (direction: MoveDirection): void => {
      try {
        clearPruneTimer();
        const res = engineRef.current.move(direction);
        if (!res.moved) return;

        if (!countedRef.current) {
          countedRef.current = true;
          storageService.incrementPlayCount(GameId.NUMBER_COMBINE);
          onGamePlayed();
        }

        if (res.mergedMaxValue > 0) {
          soundEngine.playMerge(res.mergedMaxValue);
        } else {
          soundEngine.playClick();
        }

        setState(res.state);

        // スライドアニメーション完了後に合体元の旧タイルを安全に削除
        if (res.state.tiles.some((t) => t.isDying)) {
          pruneTimerRef.current = window.setTimeout(() => {
            setState(engineRef.current.pruneDyingTiles());
            pruneTimerRef.current = null;
          }, 190);
        }

        if (res.state.score > bestScore) {
          const nextBest = storageService.recordHighScore(GameId.NUMBER_COMBINE, res.state.score);
          setBestScore(nextBest);
        }

        if (res.state.isGameOver) {
          soundEngine.playMiss();
        }
      } catch (error) {
        console.error('[NumberCombineGame] タイルの移動処理に失敗しました:', error);
      }
    },
    [bestScore, clearPruneTimer, onGamePlayed]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const keyMap: Record<string, MoveDirection | undefined> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      };
      const dir = keyMap[event.key];
      if (!dir) return;
      event.preventDefault();
      handleMove(dir);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove]);

  const handleReset = (): void => {
    clearPruneTimer();
    soundEngine.playClick();
    countedRef.current = false;
    setState(engineRef.current.reset());
  };

  const handleTouchStart = (e: React.TouchEvent): void => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent): void => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const threshold = 24;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      handleMove(dx > 0 ? 'right' : 'left');
    } else {
      handleMove(dy > 0 ? 'down' : 'up');
    }
    touchStartRef.current = null;
  };

  const getTileStyle = (value: number): { backgroundColor: string; color: string } => {
    const palette = ASOBIBA_THEME.colors.tileColors[value] ?? ASOBIBA_THEME.colors.tileColors[2048];
    return {
      backgroundColor: palette.bg,
      color: palette.text,
    };
  };

  return (
    <div className="asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-xl)] flex flex-col items-center gap-[var(--asobiba-space-md)]">
      {/* スコアHUD */}
      <div className="w-full max-w-md flex items-center justify-between gap-[var(--asobiba-space-sm)]">
        <div className="flex items-center gap-[var(--asobiba-space-sm)]">
          <div className="px-[var(--asobiba-space-md)] py-[var(--asobiba-space-xs)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border-2 border-[var(--asobiba-card-border)] text-center">
            <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
              スコア
            </div>
            <div className="font-pixel tabular-nums font-black text-[length:var(--asobiba-text-lg)]">
              {state.score}
            </div>
          </div>

          <div className="px-[var(--asobiba-space-md)] py-[var(--asobiba-space-xs)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border-2 border-[var(--asobiba-card-border)] text-center">
            <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
              ベスト
            </div>
            <div className="font-pixel tabular-nums font-black text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-orange-bottom)]">
              {bestScore}
            </div>
          </div>
        </div>

        <RetroButton
          variant="cream"
          size="sm"
          onClick={handleReset}
          iconLeft={<RotateCcw size={16} />}
        >
          やり直す
        </RetroButton>
      </div>

      {state.reached2048 && (
        <div className="px-[var(--asobiba-space-md)] py-[var(--asobiba-space-xs)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-cat-luck-start)] border-2 border-[var(--asobiba-cat-luck-border)] font-black text-[length:var(--asobiba-text-sm)]">
          2048達成おめでとう！さらにハイスコアを目指そう！
        </div>
      )}

      {/* 4x4 パズル盤面（背景スロット＋スライドアニメーション対応タイルレイヤー） */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full max-w-[360px] aspect-square p-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-md)] border-4 border-[var(--asobiba-outline-brown)] touch-none select-none"
        style={{ backgroundColor: ASOBIBA_THEME.colors.tileBoardBg }}
      >
        <div className="relative w-full h-full">
          {/* 固定の16マス背景スロット */}
          <div className="grid grid-cols-4 grid-rows-4 gap-[var(--asobiba-space-xs)] w-full h-full">
            {Array.from({ length: NumberCombineEngine.GRID_SIZE * NumberCombineEngine.GRID_SIZE }).map(
              (_, idx) => (
                <div
                  key={`bg-${idx}`}
                  aria-hidden="true"
                  className="rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-outline-brown)]/25"
                  style={{ backgroundColor: ASOBIBA_THEME.colors.tileEmptyBg }}
                />
              )
            )}
          </div>

          {/* GPU transform で滑らかにスライドするタイルレイヤー */}
          <div className="absolute inset-0 pointer-events-none">
            {state.tiles.map((tile) => {
              const animClass = tile.isMerged
                ? 'asobiba-tile-merge'
                : tile.isNew
                ? 'asobiba-tile-spawn'
                : '';
              const zIndexValue = tile.isMerged ? 3 : tile.isDying ? 1 : 2;
              return (
                <div
                  key={tile.id}
                  className="asobiba-combine-tile-pos"
                  style={{
                    zIndex: zIndexValue,
                    transform: `translate3d(calc(${tile.col} * (100% + var(--asobiba-space-xs))), calc(${tile.row} * (100% + var(--asobiba-space-xs))), 0)`,
                  }}
                >
                  <div
                    className={`w-full h-full rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-outline-brown)]/35 flex items-center justify-center font-pixel tabular-nums font-black ${animClass}`}
                    style={{
                      ...getTileStyle(tile.value),
                      fontSize:
                        tile.value >= 1024 ? '1.1rem' : tile.value >= 128 ? '1.35rem' : '1.65rem',
                    }}
                  >
                    {tile.value}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {state.isGameOver && (
          <div className="absolute inset-0 z-10 rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-outline-brown)]/80 flex flex-col items-center justify-center gap-[var(--asobiba-space-md)] p-[var(--asobiba-space-md)] text-center">
            <p className="asobiba-ribbon-text font-black text-[length:var(--asobiba-text-xl)]">
              ゲームオーバー！
            </p>
            <p className="text-[var(--asobiba-text-inverse)] font-bold text-[length:var(--asobiba-text-base)] tabular-nums">
              今回のスコア：{state.score}点（最大パネル：{state.highestTile}）
            </p>
            <RetroButton variant="pink" size="md" onClick={handleReset}>
              もう一度挑戦する
            </RetroButton>
          </div>
        )}
      </div>

      {/* スマホ・マウスでも遊べる方向キーパッド */}
      <div className="grid grid-cols-3 gap-[var(--asobiba-space-xs)] w-[184px]" aria-label="方向操作ボタン">
        <div />
        <RetroButton
          variant="orange"
          size="sm"
          onClick={() => handleMove('up')}
          aria-label="上へスライド"
        >
          <ArrowUp size={20} />
        </RetroButton>
        <div />
        <RetroButton
          variant="orange"
          size="sm"
          onClick={() => handleMove('left')}
          aria-label="左へスライド"
        >
          <ArrowLeft size={20} />
        </RetroButton>
        <RetroButton
          variant="orange"
          size="sm"
          onClick={() => handleMove('down')}
          aria-label="下へスライド"
        >
          <ArrowDown size={20} />
        </RetroButton>
        <RetroButton
          variant="orange"
          size="sm"
          onClick={() => handleMove('right')}
          aria-label="右へスライド"
        >
          <ArrowRight size={20} />
        </RetroButton>
      </div>
      {/* 結果画像シェアパネル（ゲームオーバーまたは2048達成時に表示） */}
      {(state.isGameOver || state.reached2048) && (
        <div className="w-full max-w-xl">
          <GameResultSharePanel
            payload={{
              gameId: GameId.NUMBER_COMBINE,
              gameTitle: '数字合成（2048）',
              badgeLabel: state.reached2048 ? '2048 ACHIEVED!' : 'GAME OVER',
              primaryLabel: '最終スコア',
              primaryResult: `${state.score.toLocaleString()} pt`,
              stats: [
                { label: '最大パネル', value: `${state.highestTile}` },
                { label: 'ベストスコア', value: `${bestScore.toLocaleString()} pt` },
              ],
              comment: state.reached2048
                ? `ついに2048パネルを達成！最大パネル${state.highestTile}まで合体できました！`
                : `最大パネル「${state.highestTile}」まで到達！次はさらなるハイスコアに挑戦！`,
              hashtags: ['数字合成', '2048パズル'],
              accentColor: ASOBIBA_THEME.colors.orangeBtnBottom,
            }}
          />
        </div>
      )}
    </div>
  );
};
