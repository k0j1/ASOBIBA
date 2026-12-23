/**
 * ジャストストップ（JUST STOP）プレイ画面コンポーネント
 * 動くゲージマーカーをクリック・タップ・スペースキーで中央に止めるタイミングゲームUIです。
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  JUST_STOP_THRESHOLDS,
  JustStopEngine,
  JustStopState,
  StopJudgment,
} from '../../games/engines/JustStopEngine';
import { PixelCrownIcon, PixelSparkleIcon } from '../common/PixelArtIcons';
import { MagicStatusOrb, MagicOrbState } from '../motion/MagicStatusOrb';
import { AnimatedNumber, CelebrationBurst } from '../motion/MotionPrimitives';
import { GameResultSharePanel } from '../common/GameResultSharePanel';
import { ASOBIBA_THEME } from '../../theme/theme';

export interface JustStopGameProps {
  onGamePlayed: () => void;
}

const JUDGMENT_STYLE: Record<
  StopJudgment,
  { label: string; colorVar: string; message: string }
> = {
  PERFECT: {
    label: 'PERFECT!!',
    colorVar: 'var(--asobiba-gauge-perfect)',
    message: 'ど真ん中！完璧なタイミング！ +100点',
  },
  GREAT: {
    label: 'GREAT!',
    colorVar: 'var(--asobiba-gauge-great)',
    message: 'すごい！中央すぐそば！ +70点',
  },
  GOOD: {
    label: 'GOOD',
    colorVar: 'var(--asobiba-gauge-good)',
    message: 'ナイスキャッチ！ +40点',
  },
  MISS: {
    label: 'MISS...',
    colorVar: 'var(--asobiba-gauge-miss)',
    message: '大きく外れてしまった… 0点',
  },
};

export const JustStopGame: React.FC<JustStopGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<JustStopEngine>(new JustStopEngine());
  const [state, setState] = useState<JustStopState>(() => engineRef.current.getState());
  const [bestScore, setBestScore] = useState<number>(() =>
    storageService.getHighScore(GameId.JUST_STOP)
  );
  const [sparkleKey, setSparkleKey] = useState<number>(0);

  const handleFinishSave = useCallback(
    (finalScore: number) => {
      try {
        const { bestScore: nextBest } = storageService.recordGameScore(
          GameId.JUST_STOP,
          finalScore
        );
        setBestScore(nextBest);
        onGamePlayed();
      } catch (error) {
        console.error('[JustStopGame] スコア保存に失敗しました:', error);
      }
    },
    [onGamePlayed]
  );

  // マーカーの滑らかな往復アニメーション
  useEffect(() => {
    if (state.phase !== 'MOVING') {
      return;
    }
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dtSec = (now - lastTime) / 1000;
      lastTime = now;
      setState(engineRef.current.step(dtSec));
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.phase]);

  const handleAction = useCallback(() => {
    try {
      const current = engineRef.current.getState();
      if (current.phase === 'IDLE' || current.phase === 'FINISHED') {
        soundEngine.playClick();
        setState(engineRef.current.startGame());
        return;
      }
      if (current.phase === 'MOVING') {
        const { state: next, record, finished } = engineRef.current.stopMarker();
        setState(next);
        if (record) {
          if (record.judgment === 'PERFECT') {
            soundEngine.playPerfect();
            setSparkleKey((k) => k + 1);
          } else if (record.judgment === 'GREAT' || record.judgment === 'GOOD') {
            soundEngine.playMatch();
            setSparkleKey((k) => k + 1);
          } else {
            soundEngine.playError();
          }
        }
        if (finished) {
          handleFinishSave(next.totalScore);
        }
        return;
      }
      if (current.phase === 'ROUND_RESULT') {
        soundEngine.playClick();
        setState(engineRef.current.nextRound());
      }
    } catch (error) {
      console.error('[JustStopGame] 操作処理でエラーが発生しました:', error);
    }
  }, [handleFinishSave]);

  // スペースキーで停止・次へ進行
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAction]);

  // 正確なゾーン幅（合計100%）
  const missW = 50 - JUST_STOP_THRESHOLDS.good; // 28%
  const goodW = JUST_STOP_THRESHOLDS.good - JUST_STOP_THRESHOLDS.great; // 10%
  const greatW = JUST_STOP_THRESHOLDS.great - JUST_STOP_THRESHOLDS.perfect; // 7.5%
  const perfectW = JUST_STOP_THRESHOLDS.perfect * 2; // 9%

  const lastRecord = state.lastRecord;
  const lastMeta = lastRecord ? JUDGMENT_STYLE[lastRecord.judgment] : null;
  const showSparkle =
    lastRecord !== null &&
    (state.phase === 'ROUND_RESULT' || state.phase === 'FINISHED') &&
    lastRecord.judgment !== 'MISS';

  const orbState: MagicOrbState =
    state.phase === 'MOVING'
      ? 'active'
      : lastRecord?.judgment === 'PERFECT' || lastRecord?.judgment === 'GREAT'
      ? 'victory'
      : lastRecord?.judgment === 'MISS'
      ? 'danger'
      : 'idle';
  const orbLabel =
    state.phase === 'MOVING'
      ? 'タイミング計測中！'
      : state.phase === 'FINISHED'
      ? '全5回チャレンジ終了！'
      : lastMeta
      ? `判定：${lastMeta.label}`
      : 'スタンバイ完了';

  return (
    <div className="flex flex-col items-center gap-[var(--asobiba-space-md)] w-full">
      {/* ステータスバー */}
      <div className="w-full max-w-[540px] grid grid-cols-3 gap-[var(--asobiba-space-xs)]">
        <div className="asobiba-card p-[var(--asobiba-space-sm)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            チャレンジ回数
          </div>
          <div className="text-[length:var(--asobiba-text-xl)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
            {state.currentRound} / {state.totalRounds}
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-sm)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            合計得点
          </div>
          <div className="text-[length:var(--asobiba-text-xl)] font-black tabular-nums text-[var(--asobiba-orange-bottom)]">
            <AnimatedNumber value={state.totalScore} suffix="点" />
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-sm)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            最高記録
          </div>
          <div className="text-[length:var(--asobiba-text-xl)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
            <AnimatedNumber value={bestScore} suffix="点" />
          </div>
        </div>
      </div>

      {/* ゲージメインパネル */}
      <div className="relative w-full max-w-[540px] asobiba-card p-[var(--asobiba-space-lg)] flex flex-col items-center gap-[var(--asobiba-space-md)] overflow-hidden">
        {/* PERFECT / GREAT 達成時のパーティクルバースト */}
        <CelebrationBurst triggerKey={sparkleKey} />

        {/* ライブステータスオーブ＆速度段階表示 */}
        <MagicStatusOrb
          state={orbState}
          label={orbLabel}
          detail={state.currentSpeedLabel}
          size="sm"
        />

        {/* 成功時キラキラ光エフェクト */}
        {showSparkle && (
          <div
            key={sparkleKey}
            aria-hidden="true"
            className="flex items-center gap-[var(--asobiba-space-md)] asobiba-animate-pop"
          >
            <PixelSparkleIcon size={24} />
            <span
              className="text-[length:var(--asobiba-text-xxl)] font-black tracking-wider"
              style={{ color: lastMeta?.colorVar }}
            >
              {lastMeta?.label}
            </span>
            <PixelSparkleIcon size={24} />
          </div>
        )}

        {lastRecord && lastRecord.judgment === 'MISS' && (state.phase === 'ROUND_RESULT' || state.phase === 'FINISHED') && (
          <div className="text-[length:var(--asobiba-text-xxl)] font-black text-[var(--asobiba-status-error)] asobiba-animate-shake">
            MISS...
          </div>
        )}

        {/* 横長タイミングゲージ＋移動マーカー */}
        <div className="w-full pt-10 pb-2 relative">
          {/* 中央ターゲット目印 */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-1/2 -translate-x-1/2 text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-status-success)] whitespace-nowrap"
          >
            ▼ PERFECT ゾーン ▼
          </div>

          {/* 移動マーカー */}
          <div
            style={{ left: `${state.markerPosition}%` }}
            className="absolute top-4 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center"
          >
            <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[14px] border-l-transparent border-r-transparent border-t-[var(--asobiba-outline-brown)]" />
            <div className="w-[4px] h-[48px] bg-[var(--asobiba-text-inverse)] border border-[var(--asobiba-outline-brown)] -mt-0.5" />
          </div>

          {/* 色分けゲージバー（判定しきい値と完全一致） */}
          <div className="w-full h-[42px] rounded-[var(--asobiba-radius-xl)] border-4 border-[var(--asobiba-outline-brown)] overflow-hidden flex shadow-[var(--asobiba-shadow-card)]">
            <div style={{ width: `${missW}%`, backgroundColor: 'var(--asobiba-gauge-miss)' }} />
            <div style={{ width: `${goodW}%`, backgroundColor: 'var(--asobiba-gauge-good)' }} />
            <div style={{ width: `${greatW}%`, backgroundColor: 'var(--asobiba-gauge-great)' }} />
            <div style={{ width: `${perfectW}%`, backgroundColor: 'var(--asobiba-gauge-perfect)' }} />
            <div style={{ width: `${greatW}%`, backgroundColor: 'var(--asobiba-gauge-great)' }} />
            <div style={{ width: `${goodW}%`, backgroundColor: 'var(--asobiba-gauge-good)' }} />
            <div style={{ width: `${missW}%`, backgroundColor: 'var(--asobiba-gauge-miss)' }} />
          </div>

          {/* 凡例 */}
          <div className="mt-[var(--asobiba-space-xs)] flex flex-wrap items-center justify-center gap-[var(--asobiba-space-sm)] text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-secondary)]">
            <span>PERFECT: 100点</span>
            <span>GREAT: 70点</span>
            <span>GOOD: 40点</span>
            <span>MISS: 0点</span>
          </div>
        </div>

        {/* 判定メッセージ */}
        <p className="text-[length:var(--asobiba-text-sm)] font-extrabold text-[var(--asobiba-text-primary)] text-center min-h-[24px]">
          {state.phase === 'IDLE'
            ? 'ボタンを押すかスペースキーでスタート！中央を狙って止めよう！'
            : state.phase === 'MOVING'
            ? '中央の緑ゾーンでピタッと止めよう！（タップ / スペースキー）'
            : lastMeta?.message}
        </p>

        {/* メインアクションボタン */}
        <button
          type="button"
          onClick={handleAction}
          className={`asobiba-btn px-[var(--asobiba-space-xxl)] py-[var(--asobiba-space-md)] min-h-[58px] text-[length:var(--asobiba-text-lg)] ${
            state.phase === 'MOVING'
              ? 'asobiba-btn-pink'
              : state.phase === 'ROUND_RESULT'
              ? 'asobiba-btn-orange'
              : 'asobiba-btn-pink'
          }`}
        >
          {state.phase === 'IDLE'
            ? 'スタート！'
            : state.phase === 'MOVING'
            ? 'ストップ！！'
            : state.phase === 'ROUND_RESULT'
            ? `第 ${state.currentRound + 1} 回へすすむ`
            : 'もう一度チャレンジ！'}
        </button>
      </div>

      {/* 各ラウンド履歴 */}
      {state.history.length > 0 && (
        <div className="w-full max-w-[540px] asobiba-card p-[var(--asobiba-space-md)]">
          <div className="flex items-center justify-between mb-[var(--asobiba-space-xs)]">
            <h3 className="text-[length:var(--asobiba-text-sm)] font-black text-[var(--asobiba-text-primary)] flex items-center gap-[var(--asobiba-space-xxs)]">
              {state.phase === 'FINISHED' && <PixelCrownIcon size={18} />}
              <span>{state.phase === 'FINISHED' ? '最終結果・判定回数' : 'チャレンジ履歴'}</span>
            </h3>
            <span className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
              満点：500点
            </span>
          </div>

          <div className="grid grid-cols-4 gap-[var(--asobiba-space-xs)] mb-[var(--asobiba-space-sm)]">
            {(['PERFECT', 'GREAT', 'GOOD', 'MISS'] as const).map((key) => (
              <div
                key={key}
                className="rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border border-[var(--asobiba-card-border)] p-[var(--asobiba-space-xs)] text-center"
              >
                <div
                  className="text-[length:var(--asobiba-text-xs)] font-black"
                  style={{ color: JUDGMENT_STYLE[key].colorVar }}
                >
                  {key}
                </div>
                <div className="text-[length:var(--asobiba-text-md)] font-black tabular-nums text-[var(--asobiba-text-primary)]">
                  {state.counts[key]}回
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-[var(--asobiba-space-xs)]">
            {state.history.map((item) => (
              <div
                key={item.round}
                className="px-[var(--asobiba-space-sm)] py-[var(--asobiba-space-xxs)] rounded-[var(--asobiba-radius-sm)] border-2 border-[var(--asobiba-card-border)] bg-[var(--asobiba-card-bg)] text-[length:var(--asobiba-text-xs)] font-bold tabular-nums"
              >
                #{item.round}：{item.judgment}（+{item.points}点）
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 結果画像シェアパネル（全5回チャレンジ終了後に表示） */}
      {state.phase === 'FINISHED' && (
        <div className="w-full max-w-[540px]">
          <GameResultSharePanel
            payload={{
              gameId: GameId.JUST_STOP,
              gameTitle: 'ジャストストップ',
              badgeLabel: state.totalScore >= 400 ? 'GOD TIMING!' : '5 ROUNDS FINISH!',
              primaryLabel: '合計得点（満点500）',
              primaryResult: `${state.totalScore}点`,
              stats: [
                { label: 'PERFECT', value: `${state.counts.PERFECT}回` },
                { label: 'GREAT', value: `${state.counts.GREAT}回` },
                { label: '最高記録', value: `${bestScore}点` },
              ],
              comment:
                state.counts.PERFECT >= 3
                  ? `神タイミング炸裂！PERFECTを${state.counts.PERFECT}回達成して${state.totalScore}点獲得！`
                  : `全5回チャレンジ完了！合計${state.totalScore}点（PERFECT ${state.counts.PERFECT}回）でした！`,
              hashtags: ['ジャストストップ', 'タイミングゲーム'],
              accentColor: ASOBIBA_THEME.colors.gaugePerfect,
            }}
          />
        </div>
      )}
    </div>
  );
};
