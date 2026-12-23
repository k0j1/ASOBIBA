/**
 * カラー記憶ゲーム（COLOR MEMORY）プレイ画面コンポーネント
 * スマホでも押しやすい4色の大型ボタン、再生中の完全入力ブロック、明確なミス表示を提供します。
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  COLOR_PADS,
  ColorMemoryEngine,
  ColorMemoryState,
  ColorPadId,
} from '../../games/engines/ColorMemoryEngine';
import { PixelCrownIcon } from '../common/PixelArtIcons';
import { MagicOrbState, MagicStatusOrb } from '../motion/MagicStatusOrb';
import { CelebrationBurst } from '../motion/MotionPrimitives';
import { GameResultSharePanel } from '../common/GameResultSharePanel';
import { ASOBIBA_THEME } from '../../theme/theme';

export interface ColorMemoryGameProps {
  onGamePlayed: () => void;
}

const PAD_COLOR_VARS: Record<ColorPadId, { base: string; glow: string }> = {
  red: { base: 'var(--asobiba-simon-red)', glow: 'var(--asobiba-simon-red-glow)' },
  blue: { base: 'var(--asobiba-simon-blue)', glow: 'var(--asobiba-simon-blue-glow)' },
  green: { base: 'var(--asobiba-simon-green)', glow: 'var(--asobiba-simon-green-glow)' },
  yellow: { base: 'var(--asobiba-simon-yellow)', glow: 'var(--asobiba-simon-yellow-glow)' },
};

export const ColorMemoryGame: React.FC<ColorMemoryGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<ColorMemoryEngine>(new ColorMemoryEngine());
  const [state, setState] = useState<ColorMemoryState>(() => engineRef.current.getState());
  const [litPad, setLitPad] = useState<ColorPadId | null>(null);
  const [bestStage, setBestStage] = useState<number>(() =>
    storageService.getHighScore(GameId.COLOR_MEMORY)
  );
  const [burstKey, setBurstKey] = useState<number>(0);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  /**
   * 現在のシーケンスを順番に光らせて再生します（再生中は操作を完全に無効化）。
   */
  const playSequence = useCallback(
    (sequence: readonly ColorPadId[]) => {
      clearAllTimers();
      setLitPad(null);
      const { litMs, gapMs } = engineRef.current.getPlaybackTiming();
      let cursor = 380;

      sequence.forEach((padId) => {
        const padMeta = COLOR_PADS.find((p) => p.id === padId);
        const onTimer = window.setTimeout(() => {
          setLitPad(padId);
          if (padMeta) {
            soundEngine.playColorNote(padMeta.index);
          }
        }, cursor);

        const offTimer = window.setTimeout(() => {
          setLitPad(null);
        }, cursor + litMs);

        timersRef.current.push(onTimer, offTimer);
        cursor += litMs + gapMs;
      });

      const doneTimer = window.setTimeout(() => {
        setLitPad(null);
        setState(engineRef.current.beginInputPhase());
      }, cursor + 60);
      timersRef.current.push(doneTimer);
    },
    [clearAllTimers]
  );

  const handleStart = useCallback(() => {
    try {
      soundEngine.playClick();
      const next = engineRef.current.startGame();
      setState(next);
      playSequence(next.sequence);
    } catch (error) {
      console.error('[ColorMemoryGame] ゲーム開始に失敗しました:', error);
    }
  }, [playSequence]);

  const handlePadPress = useCallback(
    (padId: ColorPadId) => {
      try {
        // 光っている再生中は入力を受け付けない
        if (engineRef.current.getState().phase !== 'INPUT') {
          return;
        }
        const padMeta = COLOR_PADS.find((p) => p.id === padId);
        const outcome = engineRef.current.submitInput(padId);
        if (outcome.result === 'ignored') {
          return;
        }

        setState(outcome.state);

        if (outcome.result === 'mistake') {
          soundEngine.playError();
          setLitPad(null);
          const reachedStage = outcome.state.stage;
          const { bestScore } = storageService.recordGameScore(
            GameId.COLOR_MEMORY,
            reachedStage
          );
          setBestStage(bestScore);
          onGamePlayed();
          return;
        }

        if (padMeta) {
          soundEngine.playColorNote(padMeta.index);
        }
        setLitPad(padId);
        const flashTimer = window.setTimeout(() => setLitPad(null), 180);
        timersRef.current.push(flashTimer);

        if (outcome.result === 'stage-clear') {
          setBurstKey((k) => k + 1);
          const nextTimer = window.setTimeout(() => {
            soundEngine.playMatch();
            const advanced = engineRef.current.advanceStage();
            setState(advanced);
            playSequence(advanced.sequence);
          }, 720);
          timersRef.current.push(nextTimer);
        }
      } catch (error) {
        console.error('[ColorMemoryGame] パネル入力処理でエラーが発生しました:', error);
      }
    },
    [onGamePlayed, playSequence]
  );

  // PCキーボードショートカット（1〜4キー）
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (state.phase !== 'INPUT') {
        return;
      }
      const matched = COLOR_PADS.find((pad) => pad.shortcutKey === event.key);
      if (matched) {
        event.preventDefault();
        handlePadPress(matched.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePadPress, state.phase]);

  const isInputLocked = state.phase !== 'INPUT';
  const expectedLabel =
    COLOR_PADS.find((p) => p.id === state.expectedPad)?.label ?? '';
  const wrongLabel =
    COLOR_PADS.find((p) => p.id === state.wrongPad)?.label ?? '';

  const orbState: MagicOrbState =
    state.phase === 'SHOWING'
      ? 'charging'
      : state.phase === 'INPUT'
      ? 'active'
      : state.phase === 'STAGE_CLEAR'
      ? 'victory'
      : state.phase === 'GAME_OVER'
      ? 'danger'
      : 'idle';
  const orbLabel =
    state.phase === 'SHOWING'
      ? 'おてほん再生中…'
      : state.phase === 'INPUT'
      ? 'あなたの番！順番にタップ'
      : state.phase === 'STAGE_CLEAR'
      ? `ステージ ${state.stage} クリア！`
      : state.phase === 'GAME_OVER'
      ? 'おしい！チャレンジ終了'
      : 'スタンバイ中';

  return (
    <div className="flex flex-col items-center gap-[var(--asobiba-space-md)] w-full">
      {/* ステージ・進捗・最高記録 */}
      <div className="w-full max-w-[460px] grid grid-cols-3 gap-[var(--asobiba-space-xs)]">
        <div className="asobiba-card p-[var(--asobiba-space-sm)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            ステージ
          </div>
          <div className="text-[length:var(--asobiba-text-xl)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
            {state.stage > 0 ? `Lv.${state.stage}` : '-'}
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-sm)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            入力進捗
          </div>
          <div className="text-[length:var(--asobiba-text-xl)] font-black tabular-nums text-[var(--asobiba-status-info)]">
            {state.stage > 0 ? `${state.inputIndex} / ${state.sequence.length}` : '0 / 0'}
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-sm)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            最高到達
          </div>
          <div className="text-[length:var(--asobiba-text-xl)] font-black tabular-nums text-[var(--asobiba-orange-bottom)]">
            {bestStage > 0 ? `Lv.${bestStage}` : '-'}
          </div>
        </div>
      </div>

      {/* ライブフェーズオーブ（再生中・入力中・クリアを直感的に表示） */}
      <MagicStatusOrb state={orbState} label={orbLabel} detail={state.statusMessage} size="sm" />

      {/* 4色の大型カラーボタン（2×2グリッド） */}
      <div
        className={`relative w-full max-w-[380px] grid grid-cols-2 gap-[var(--asobiba-space-md)] p-[var(--asobiba-space-md)] rounded-[var(--asobiba-radius-lg)] border-4 border-[var(--asobiba-card-border-strong)] bg-[var(--asobiba-card-bg)] shadow-[var(--asobiba-shadow-card)] overflow-hidden ${
          state.phase === 'GAME_OVER' ? 'asobiba-animate-shake' : ''
        }`}
      >
        <CelebrationBurst triggerKey={burstKey} />
        {COLOR_PADS.map((pad) => {
          const isLit = litPad === pad.id;
          const isExpectedOnError =
            state.phase === 'GAME_OVER' && state.expectedPad === pad.id;
          const isWrongOnError =
            state.phase === 'GAME_OVER' && state.wrongPad === pad.id;
          const vars = PAD_COLOR_VARS[pad.id];

          return (
            <button
              key={pad.id}
              type="button"
              disabled={isInputLocked}
              onClick={() => handlePadPress(pad.id)}
              aria-label={`${pad.label}（キー${pad.shortcutKey}）`}
              style={{
                backgroundColor: isLit ? vars.glow : vars.base,
                boxShadow: isLit
                  ? `0 0 26px ${vars.glow}, inset 0 0 14px var(--asobiba-text-inverse)`
                  : 'var(--asobiba-shadow-card)',
                transform: isLit ? 'scale(1.05)' : 'scale(1)',
              }}
              className={`relative aspect-square min-h-[120px] rounded-[var(--asobiba-radius-lg)] border-4 flex flex-col items-center justify-center gap-[var(--asobiba-space-xxs)] text-[var(--asobiba-text-inverse)] font-black select-none transition-all duration-100 ${
                isExpectedOnError
                  ? 'border-[var(--asobiba-text-inverse)] ring-4 ring-[var(--asobiba-status-success)]'
                  : isWrongOnError
                  ? 'border-[var(--asobiba-outline-brown)] opacity-70'
                  : 'border-[var(--asobiba-outline-brown)]'
              } ${isInputLocked ? 'cursor-default' : 'cursor-pointer active:scale-95'}`}
            >
              <span className="text-[length:var(--asobiba-text-xxl)] leading-none drop-shadow">
                {pad.symbol}
              </span>
              <span className="text-[length:var(--asobiba-text-md)] tracking-wider drop-shadow">
                {pad.label}
              </span>
              <span className="text-[length:var(--asobiba-text-xs)] opacity-90">
                [{pad.shortcutKey}]
              </span>

              {isExpectedOnError && (
                <span className="absolute -top-3 px-2 py-0.5 rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-status-success)] text-[var(--asobiba-text-inverse)] text-[length:var(--asobiba-text-xs)] font-black">
                  正解はコレ
                </span>
              )}
              {isWrongOnError && (
                <span className="absolute -top-3 px-2 py-0.5 rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-status-error)] text-[var(--asobiba-text-inverse)] text-[length:var(--asobiba-text-xs)] font-black">
                  ミス！
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ゲームオーバー結果サマリー */}
      {state.phase === 'GAME_OVER' && (
        <div className="w-full max-w-[460px] asobiba-card p-[var(--asobiba-space-md)] text-center asobiba-animate-pop">
          <div className="flex items-center justify-center gap-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-lg)] font-black text-[var(--asobiba-text-primary)]">
            <PixelCrownIcon size={24} />
            <span>チャレンジ結果</span>
          </div>
          <p className="mt-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-sm)] font-bold text-[var(--asobiba-text-secondary)]">
            押した色：「{wrongLabel}」 ／ 正しい色：「{expectedLabel}」
          </p>
          <div className="mt-[var(--asobiba-space-sm)] grid grid-cols-2 gap-[var(--asobiba-space-sm)]">
            <div className="rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border-2 border-[var(--asobiba-card-border)] p-[var(--asobiba-space-sm)]">
              <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
                到達ステージ
              </div>
              <div className="text-[length:var(--asobiba-text-xl)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
                ステージ {state.stage}
              </div>
            </div>
            <div className="rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-cat-luck-start)] border-2 border-[var(--asobiba-cat-luck-border)] p-[var(--asobiba-space-sm)]">
              <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-cat-luck-title)]">
                最高記録
              </div>
              <div className="text-[length:var(--asobiba-text-xl)] font-black tabular-nums text-[var(--asobiba-cat-luck-title)]">
                ステージ {bestStage}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 結果画像シェアパネル（ゲームオーバー時に表示） */}
      {state.phase === 'GAME_OVER' && (
        <div className="w-full max-w-[460px]">
          <GameResultSharePanel
            payload={{
              gameId: GameId.COLOR_MEMORY,
              gameTitle: 'カラー記憶ゲーム',
              badgeLabel: state.stage >= 8 ? 'MEMORY MASTER!' : 'CHALLENGE RESULT',
              primaryLabel: '到達ステージ',
              primaryResult: `ステージ ${state.stage}`,
              stats: [
                { label: '最高到達記録', value: `ステージ ${bestStage}` },
                { label: '記憶した色数', value: `${Math.max(0, state.stage - 1)}色クリア` },
              ],
              comment:
                state.stage >= 6
                  ? `光る色の順番を覚えてステージ${state.stage}まで到達！（最高記録：ステージ${bestStage}）`
                  : `カラー記憶ゲームでステージ${state.stage}に到達！次はさらに上のステージに挑戦！`,
              hashtags: ['カラー記憶ゲーム', '記憶力トレーニング'],
              accentColor: ASOBIBA_THEME.colors.simonBlue,
            }}
          />
        </div>
      )}

      {/* スタート / もう一度遊ぶボタン */}
      <button
        type="button"
        onClick={handleStart}
        disabled={state.phase === 'SHOWING' || state.phase === 'STAGE_CLEAR'}
        className="asobiba-btn asobiba-btn-pink px-[var(--asobiba-space-xl)] py-[var(--asobiba-space-sm)] min-h-[52px] text-[length:var(--asobiba-text-md)]"
      >
        {state.phase === 'IDLE' ? 'ゲームスタート！' : '最初からもう一度'}
      </button>
    </div>
  );
};
