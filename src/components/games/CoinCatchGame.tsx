/**
 * コインキャッチ（COIN CATCH）プレイ画面コンポーネント
 * PC左右キー＋スマホタッチ／スライド移動に対応し、60秒間でコインを集めて爆弾を避けるアクションゲームを提供します。
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  CoinCatchEngine,
  CoinCatchState,
  FallingItem,
} from '../../games/engines/CoinCatchEngine';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE as P } from '../../theme/theme';
import { PixelCrownIcon } from '../common/PixelArtIcons';
import { PixelWitchSprite } from '../common/PixelScenes';
import { AnimatedNumber, CelebrationBurst } from '../motion/MotionPrimitives';
import { GameResultSharePanel } from '../common/GameResultSharePanel';

export interface CoinCatchGameProps {
  onGamePlayed: () => void;
}

const FallingItemSprite: React.FC<{ item: FallingItem }> = ({ item }) => {
  if (item.kind === 'bomb') {
    return (
      <svg width="42" height="42" viewBox="0 0 32 32" className="pixel-art block" aria-hidden="true">
        {/* 導火線と赤い火花 */}
        <rect x="14" y="4" width="4" height="5" fill={P.woodLight} />
        <polygon points="16,0 20,3 17,6 22,7 17,9 15,5" fill={P.alertRed} />
        <rect x="17" y="2" width="2" height="2" fill={P.goldLight} />
        {/* 黒い爆弾本体 */}
        <circle cx="16" cy="19" r="11" fill={P.catBlack} stroke={P.ink} strokeWidth="2.2" />
        {/* ドクロマーク（コインとの視認性を明確に区別） */}
        <circle cx="12.5" cy="17.5" r="2.3" fill={P.white} />
        <circle cx="19.5" cy="17.5" r="2.3" fill={P.white} />
        <rect x="12" y="22.5" width="8" height="2.6" rx="1" fill={P.white} />
        <rect x="14.5" y="22.5" width="1.2" height="2.6" fill={P.catBlack} />
        <rect x="17" y="22.5" width="1.2" height="2.6" fill={P.catBlack} />
      </svg>
    );
  }

  if (item.kind === 'big-coin') {
    return (
      <svg width="48" height="48" viewBox="0 0 32 32" className="pixel-art block" aria-hidden="true">
        <circle cx="16" cy="16" r="14" fill={P.goldMid} stroke={P.ink} strokeWidth="2.2" />
        <circle cx="16" cy="16" r="10.5" fill={P.goldLight} stroke={P.goldDark} strokeWidth="1.5" />
        <polygon
          points="16,8 18.2,13.2 23.5,13.7 19.4,17.2 20.6,22.5 16,19.7 11.4,22.5 12.6,17.2 8.5,13.7 13.8,13.2"
          fill={P.goldDark}
        />
        <rect x="10" y="9" width="3" height="3" fill={P.white} />
      </svg>
    );
  }

  return (
    <svg width="34" height="34" viewBox="0 0 24 24" className="pixel-art block" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
      <circle cx="12" cy="12" r="7" fill={P.goldLight} />
      <rect x="10.5" y="7" width="3" height="10" fill={P.goldDark} />
      <rect x="7" y="7" width="2" height="2" fill={P.white} />
    </svg>
  );
};

export const CoinCatchGame: React.FC<CoinCatchGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<CoinCatchEngine>(new CoinCatchEngine());
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<CoinCatchState>(() => engineRef.current.getState());
  const [bestScore, setBestScore] = useState<number>(() =>
    storageService.getHighScore(GameId.COIN_CATCH)
  );
  const [burstKey, setBurstKey] = useState<number>(0);

  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const pointerActiveRef = useRef<boolean>(false);
  const lastPlayerXRef = useRef<number>(50);
  const [moveTiltDeg, setMoveTiltDeg] = useState<number>(0);

  const handleGameFinish = useCallback(
    (finalScore: number, reason: 'time-up' | 'no-life' | null) => {
      try {
        if (reason === 'time-up') {
          soundEngine.playWin();
          setBurstKey((k) => k + 1);
        } else {
          soundEngine.playError();
        }
        const { bestScore: nextBest } = storageService.recordGameScore(
          GameId.COIN_CATCH,
          finalScore
        );
        setBestScore(nextBest);
        onGamePlayed();
      } catch (error) {
        console.error('[CoinCatchGame] 結果保存に失敗しました:', error);
      }
    },
    [onGamePlayed]
  );

  const handleStart = useCallback(() => {
    try {
      soundEngine.playClick();
      keysRef.current = { left: false, right: false };
      pointerActiveRef.current = false;
      setState(engineRef.current.startGame());
    } catch (error) {
      console.error('[CoinCatchGame] ゲーム開始に失敗しました:', error);
    }
  }, []);

  // PC左右キー・A/Dキー操作
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (engineRef.current.getState().phase === 'PLAYING') {
          e.preventDefault();
        }
        keysRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (engineRef.current.getState().phase === 'PLAYING') {
          e.preventDefault();
        }
        keysRef.current.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // requestAnimationFrame ゲームループ
  useEffect(() => {
    if (state.phase !== 'PLAYING') {
      return;
    }
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dtSec = (now - lastTime) / 1000;
      lastTime = now;

      let dir: -1 | 0 | 1 = 0;
      if (keysRef.current.left && !keysRef.current.right) dir = -1;
      else if (keysRef.current.right && !keysRef.current.left) dir = 1;

      const { state: nextState, events } = engineRef.current.step(dtSec, dir);
      const dx = nextState.playerX - lastPlayerXRef.current;
      lastPlayerXRef.current = nextState.playerX;
      setMoveTiltDeg(Math.abs(dx) < 0.05 ? 0 : dx > 0 ? 7 : -7);
      setState(nextState);

      if (events.caughtBigCoin) {
        soundEngine.playCoin(true);
        setBurstKey((k) => k + 1);
      } else if (events.caughtCoin) {
        soundEngine.playCoin(false);
      }
      if (events.hitBomb) {
        soundEngine.playBomb();
      }
      if (events.finishedNow) {
        setMoveTiltDeg(0);
        handleGameFinish(nextState.score, nextState.finishReason);
        return;
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.phase, handleGameFinish]);

  const updateTargetFromClientX = useCallback((clientX: number) => {
    try {
      const el = stageRef.current;
      if (!el || engineRef.current.getState().phase !== 'PLAYING') {
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) {
        return;
      }
      const percent = ((clientX - rect.left) / rect.width) * 100;
      setState(engineRef.current.setTargetX(percent));
    } catch (error) {
      console.error('[CoinCatchGame] 移動目標位置の計算に失敗しました:', error);
    }
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (state.phase !== 'PLAYING') {
      return;
    }
    try {
      pointerActiveRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      updateTargetFromClientX(e.clientX);
    } catch (error) {
      console.error('[CoinCatchGame] タッチ開始処理に失敗しました:', error);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerActiveRef.current || state.phase !== 'PLAYING') {
      return;
    }
    updateTargetFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    pointerActiveRef.current = false;
  };

  return (
    <div className="flex flex-col items-center gap-[var(--asobiba-space-md)] w-full">
      {/* HUD ステータスバー */}
      <div className="w-full max-w-[520px] grid grid-cols-4 gap-[var(--asobiba-space-xs)]">
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            スコア
          </div>
          <div className="text-[length:var(--asobiba-text-lg)] font-black tabular-nums text-[var(--asobiba-orange-bottom)]">
            <AnimatedNumber value={state.score} durationMs={180} />
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            のこり時間
          </div>
          <div
            className={`text-[length:var(--asobiba-text-lg)] font-black tabular-nums ${
              state.timeLeft <= 10 && state.phase === 'PLAYING'
                ? 'text-[var(--asobiba-status-error)]'
                : 'text-[var(--asobiba-text-primary)]'
            }`}
          >
            {Math.ceil(state.timeLeft)}秒
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            ライフ
          </div>
          <div
            className="text-[length:var(--asobiba-text-lg)] font-black text-[var(--asobiba-status-error)]"
            aria-label={`ライフ ${state.lives} / 3`}
          >
            {'♥'.repeat(state.lives)}
            <span className="opacity-25">{'♥'.repeat(3 - state.lives)}</span>
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-xs)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            最高記録
          </div>
          <div className="text-[length:var(--asobiba-text-lg)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
            <AnimatedNumber value={bestScore} />
          </div>
        </div>
      </div>

      {/* アクションプレイステージ */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-full max-w-[520px] h-[380px] sm:h-[420px] rounded-[var(--asobiba-radius-lg)] border-4 border-[var(--asobiba-card-border-strong)] overflow-hidden select-none touch-none shadow-[var(--asobiba-shadow-featured)] ${
          state.hitFlashTimer > 0 ? 'asobiba-animate-shake' : ''
        }`}
        style={{
          background:
            'linear-gradient(180deg, var(--asobiba-featured-sky-top) 0%, var(--asobiba-featured-sky-bottom) 82%, var(--asobiba-footer-grass) 82%, var(--asobiba-footer-grass-dark) 100%)',
        }}
      >
        {/* スピード段階インジケーター */}
        {state.phase === 'PLAYING' && (
          <div className="absolute top-2 left-2 z-10 px-2.5 py-1 rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg)] border-2 border-[var(--asobiba-card-border-strong)] text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-text-primary)]">
            スピード Lv.{state.speedLevel} ／ コイン {state.coinsCollected}枚
          </div>
        )}

        {/* 被弾フラッシュ */}
        {state.hitFlashTimer > 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-35 bg-[var(--asobiba-status-error)]"
          />
        )}

        {/* 落下アイテム群 */}
        {state.items.map((item) => (
          <div
            key={item.id}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute pointer-events-none will-change-transform"
          >
            <FallingItemSprite item={item} />
          </div>
        ))}

        {/* キャッチ／被弾ポップアップ */}
        {state.popups.map((popup) => (
          <div
            key={popup.id}
            style={{
              left: `${popup.x}%`,
              top: `${popup.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className={`absolute pointer-events-none font-black text-[length:var(--asobiba-text-md)] whitespace-nowrap drop-shadow ${
              popup.tone === 'bomb'
                ? 'text-[var(--asobiba-status-error)]'
                : popup.tone === 'big-coin'
                ? 'text-[var(--asobiba-orange-bottom)]'
                : 'text-[var(--asobiba-text-primary)]'
            }`}
          >
            {popup.text}
          </div>
        ))}

        {/* タップ移動の目標地点インジケーター */}
        {state.phase === 'PLAYING' && state.targetX !== null && (
          <div
            aria-hidden="true"
            style={{
              left: `${state.targetX}%`,
              top: '91%',
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute pointer-events-none w-5 h-5 rounded-full border-2 border-[var(--asobiba-text-inverse)] bg-[var(--asobiba-orange-top)]/60"
          />
        )}

        {/* 大コイン獲得・タイムアップ時のパーティクル演出 */}
        <CelebrationBurst triggerKey={burstKey} />

        {/* プレイヤーキャラクター（進行方向に応じて軽やかに傾くアニメーション付き） */}
        <div
          style={{
            left: `${state.playerX}%`,
            top: '85%',
            transform: `translate(-50%, -50%) rotate(${moveTiltDeg}deg)`,
          }}
          className={`absolute pointer-events-none transition-opacity ${
            state.hitFlashTimer > 0 ? 'opacity-65' : 'opacity-100'
          }`}
        >
          <PixelWitchSprite size={68} />
        </div>

        {/* スタート前 / 終了後オーバーレイ */}
        {state.phase !== 'PLAYING' && (
          <div className="absolute inset-0 bg-[var(--asobiba-card-bg)]/90 flex flex-col items-center justify-center p-[var(--asobiba-space-lg)] text-center gap-[var(--asobiba-space-sm)]">
            {state.phase === 'IDLE' ? (
              <>
                <h3 className="text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-text-primary)]">
                  コインを集めて爆弾を避けよう！
                </h3>
                <div className="flex flex-wrap items-center justify-center gap-[var(--asobiba-space-md)] text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-secondary)]">
                  <span>コイン：+10点</span>
                  <span>大コイン：+30点</span>
                  <span className="text-[var(--asobiba-status-error)]">ドクロ爆弾：ライフ -1</span>
                </div>
                <p className="text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-text-muted)]">
                  PC：← → キー（または A / D） ／ スマホ：画面をタッチ＆スライド
                </p>
                <button
                  type="button"
                  onClick={handleStart}
                  className="asobiba-btn asobiba-btn-pink px-[var(--asobiba-space-xl)] py-[var(--asobiba-space-sm)] min-h-[52px] text-[length:var(--asobiba-text-md)] mt-[var(--asobiba-space-xs)]"
                >
                  60秒チャレンジ開始！
                </button>
              </>
            ) : (
              <div className="w-full max-w-[360px] flex flex-col items-center gap-[var(--asobiba-space-sm)] asobiba-animate-pop">
                <div className="flex items-center gap-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-text-primary)]">
                  <PixelCrownIcon size={26} />
                  <span>
                    {state.finishReason === 'no-life' ? 'ライフがなくなりました！' : 'タイムアップ！'}
                  </span>
                </div>
                <div className="w-full grid grid-cols-3 gap-[var(--asobiba-space-xs)]">
                  <div className="rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border-2 border-[var(--asobiba-card-border)] p-[var(--asobiba-space-xs)]">
                    <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
                      合計得点
                    </div>
                    <div className="text-[length:var(--asobiba-text-lg)] font-black tabular-nums text-[var(--asobiba-orange-bottom)]">
                      {state.score}点
                    </div>
                  </div>
                  <div className="rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border-2 border-[var(--asobiba-card-border)] p-[var(--asobiba-space-xs)]">
                    <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
                      獲得コイン
                    </div>
                    <div className="text-[length:var(--asobiba-text-lg)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
                      {state.coinsCollected}枚
                    </div>
                  </div>
                  <div className="rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-cat-luck-start)] border-2 border-[var(--asobiba-cat-luck-border)] p-[var(--asobiba-space-xs)]">
                    <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-cat-luck-title)]">
                      最高記録
                    </div>
                    <div className="text-[length:var(--asobiba-text-lg)] font-black tabular-nums text-[var(--asobiba-cat-luck-title)]">
                      {bestScore}点
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleStart}
                  className="asobiba-btn asobiba-btn-pink px-[var(--asobiba-space-xl)] py-[var(--asobiba-space-sm)] min-h-[50px] text-[length:var(--asobiba-text-md)]"
                >
                  もう一度あそぶ
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* スマホ向け補助移動ボタン */}
      <div className="w-full max-w-[520px] grid grid-cols-2 gap-[var(--asobiba-space-sm)]">
        <button
          type="button"
          disabled={state.phase !== 'PLAYING'}
          onPointerDown={() => {
            keysRef.current.left = true;
          }}
          onPointerUp={() => {
            keysRef.current.left = false;
          }}
          onPointerLeave={() => {
            keysRef.current.left = false;
          }}
          className="asobiba-btn asobiba-btn-blue min-h-[52px] text-[length:var(--asobiba-text-md)] select-none"
        >
          ◀ ひだりへ
        </button>
        <button
          type="button"
          disabled={state.phase !== 'PLAYING'}
          onPointerDown={() => {
            keysRef.current.right = true;
          }}
          onPointerUp={() => {
            keysRef.current.right = false;
          }}
          onPointerLeave={() => {
            keysRef.current.right = false;
          }}
          className="asobiba-btn asobiba-btn-blue min-h-[52px] text-[length:var(--asobiba-text-md)] select-none"
        >
          みぎへ ▶
        </button>
      </div>

      {/* 結果画像シェアパネル（プレイ終了時に表示） */}
      {state.phase === 'FINISHED' && (
        <div className="w-full max-w-[520px]">
          <GameResultSharePanel
            payload={{
              gameId: GameId.COIN_CATCH,
              gameTitle: 'コインキャッチ',
              badgeLabel: state.finishReason === 'time-up' ? '60秒完走！' : 'CHALLENGE FINISH',
              primaryLabel: '合計得点',
              primaryResult: `${state.score}点`,
              stats: [
                { label: '獲得コイン', value: `${state.coinsCollected}枚` },
                { label: '最高記録', value: `${bestScore}点` },
                { label: '到達スピード', value: `Lv.${state.speedLevel}` },
              ],
              comment:
                state.finishReason === 'time-up'
                  ? `60秒間しっかり生き残ってコインを${state.coinsCollected}枚キャッチ！`
                  : `爆弾をかわしながらコインを${state.coinsCollected}枚ゲット！次はさらに高得点を目指そう！`,
              hashtags: ['コインキャッチ', '反射神経ゲーム'],
              accentColor: ASOBIBA_THEME.colors.ribbonGoldBottom,
            }}
          />
        </div>
      )}
    </div>
  );
};
