/**
 * じゃんけん王（JANKEN KING）プレイ画面コンポーネント
 * ドット絵のグー・チョキ・パーと王冠スライム対戦相手による分かりやすい勝敗表示＆連勝記録保存を提供します。
 */

import React, { useCallback, useRef, useState } from 'react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  JANKEN_HANDS,
  JankenHand,
  JankenKingEngine,
  JankenKingState,
} from '../../games/engines/JankenKingEngine';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE as P } from '../../theme/theme';
import { PixelCrownIcon, PixelSparkleIcon } from '../common/PixelArtIcons';
import { AnimatedNumber, CelebrationBurst } from '../motion/MotionPrimitives';
import { GameResultSharePanel } from '../common/GameResultSharePanel';

export interface JankenKingGameProps {
  onGamePlayed: () => void;
}

const PixelHandArt: React.FC<{ hand: JankenHand | null; size?: number }> = ({
  hand,
  size = 64,
}) => {
  if (!hand) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className="pixel-art" aria-hidden="true">
        <circle cx="16" cy="16" r="13" fill={P.wallCream} stroke={P.ink} strokeWidth="2" />
        <text x="16" y="22" textAnchor="middle" fill={P.woodMid} fontSize="16" fontWeight="900">
          ?
        </text>
      </svg>
    );
  }

  if (hand === 'rock') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className="pixel-art" aria-hidden="true">
        <rect x="7" y="10" width="18" height="15" rx="5" fill={P.skinLight} stroke={P.ink} strokeWidth="2.2" />
        <rect x="9" y="8" width="4" height="6" rx="1.5" fill={P.skinLight} stroke={P.ink} strokeWidth="1.6" />
        <rect x="14" y="7" width="4" height="7" rx="1.5" fill={P.skinLight} stroke={P.ink} strokeWidth="1.6" />
        <rect x="19" y="8" width="4" height="6" rx="1.5" fill={P.skinLight} stroke={P.ink} strokeWidth="1.6" />
        <rect x="8" y="16" width="9" height="4.5" rx="2" fill={P.skinShade} stroke={P.ink} strokeWidth="1.5" />
      </svg>
    );
  }

  if (hand === 'scissors') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className="pixel-art" aria-hidden="true">
        {/* 2本の指 */}
        <rect x="10" y="4" width="4.5" height="14" rx="2" fill={P.skinLight} stroke={P.ink} strokeWidth="1.8" />
        <rect x="17.5" y="4" width="4.5" height="14" rx="2" fill={P.skinLight} stroke={P.ink} strokeWidth="1.8" />
        {/* 手のひら */}
        <rect x="8" y="15" width="16" height="12" rx="4" fill={P.skinLight} stroke={P.ink} strokeWidth="2.2" />
        <rect x="10" y="18" width="8" height="4" rx="1.5" fill={P.skinShade} stroke={P.ink} strokeWidth="1.4" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="pixel-art" aria-hidden="true">
      {/* 5本の指 */}
      <rect x="5" y="11" width="4" height="9" rx="1.8" fill={P.skinLight} stroke={P.ink} strokeWidth="1.6" />
      <rect x="9.5" y="5" width="4" height="13" rx="1.8" fill={P.skinLight} stroke={P.ink} strokeWidth="1.6" />
      <rect x="14" y="3.5" width="4" height="14.5" rx="1.8" fill={P.skinLight} stroke={P.ink} strokeWidth="1.6" />
      <rect x="18.5" y="5" width="4" height="13" rx="1.8" fill={P.skinLight} stroke={P.ink} strokeWidth="1.6" />
      <rect x="23" y="8" width="4" height="11" rx="1.8" fill={P.skinLight} stroke={P.ink} strokeWidth="1.6" />
      {/* 手のひら */}
      <rect x="8" y="15" width="16" height="12" rx="4" fill={P.skinLight} stroke={P.ink} strokeWidth="2.2" />
    </svg>
  );
};

const PixelCrownedSlimeRival: React.FC<{ mood: 'idle' | 'win' | 'draw' | 'lose' }> = ({ mood }) => (
  <svg width="74" height="68" viewBox="0 0 40 36" className="pixel-art" aria-hidden="true">
    {/* 金の王冠 */}
    <polygon
      points="11,11 13,4 17,8 20,2 23,8 27,4 29,11"
      fill={P.goldMid}
      stroke={P.ink}
      strokeWidth="1.6"
    />
    {/* スライム本体 */}
    <rect x="6" y="12" width="28" height="20" rx="9" fill={P.skyTop} stroke={P.ink} strokeWidth="2.2" />
    <rect x="10" y="15" width="5" height="3" rx="1" fill={P.white} />
    {/* 目と口（勝敗で表情が変わる） */}
    {mood === 'win' ? (
      <>
        <line x1="12" y1="20" x2="16" y2="23" stroke={P.ink} strokeWidth="2" />
        <line x1="16" y1="20" x2="12" y2="23" stroke={P.ink} strokeWidth="2" />
        <line x1="24" y1="20" x2="28" y2="23" stroke={P.ink} strokeWidth="2" />
        <line x1="28" y1="20" x2="24" y2="23" stroke={P.ink} strokeWidth="2" />
        <rect x="17" y="26" width="6" height="2.2" fill={P.ink} />
      </>
    ) : (
      <>
        <rect x="13" y="19" width="3.5" height="4.5" fill={P.ink} />
        <rect x="23.5" y="19" width="3.5" height="4.5" fill={P.ink} />
        <rect x="14" y="19.5" width="1.2" height="1.2" fill={P.white} />
        <rect x="24.5" y="19.5" width="1.2" height="1.2" fill={P.white} />
        <rect x="16" y="25.5" width="8" height="2.5" rx="1" fill={P.roofRed} />
      </>
    )}
  </svg>
);

export const JankenKingGame: React.FC<JankenKingGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<JankenKingEngine>(new JankenKingEngine());
  const [state, setState] = useState<JankenKingState>(() => engineRef.current.getState());
  const [bestStreak, setBestStreak] = useState<number>(() =>
    storageService.getHighScore(GameId.JANKEN_KING)
  );
  const [battleKey, setBattleKey] = useState<number>(0);
  const [winBurstKey, setWinBurstKey] = useState<number>(0);

  const handleChooseHand = useCallback(
    (hand: JankenHand) => {
      try {
        const { state: next, outcome, finalStreak } = engineRef.current.playHand(hand);
        setState(next);
        setBattleKey((k) => k + 1);

        if (outcome === 'win') {
          soundEngine.playMatch();
          setWinBurstKey((k) => k + 1);
          if (finalStreak > bestStreak) {
            const updatedBest = storageService.recordHighScore(GameId.JANKEN_KING, finalStreak);
            setBestStreak(updatedBest);
          }
        } else if (outcome === 'draw') {
          soundEngine.playClick();
        } else {
          soundEngine.playError();
          const { bestScore } = storageService.recordGameScore(GameId.JANKEN_KING, finalStreak);
          setBestStreak(bestScore);
          onGamePlayed();
        }
      } catch (error) {
        console.error('[JankenKingGame] じゃんけん判定に失敗しました:', error);
      }
    },
    [bestStreak, onGamePlayed]
  );

  const handleRestart = useCallback(() => {
    try {
      soundEngine.playClick();
      setState(engineRef.current.reset());
    } catch (error) {
      console.error('[JankenKingGame] リセットに失敗しました:', error);
    }
  }, []);

  const getHandLabel = (h: JankenHand | null): string =>
    JANKEN_HANDS.find((item) => item.id === h)?.label ?? '？';

  return (
    <div className="flex flex-col items-center gap-[var(--asobiba-space-md)] w-full">
      {/* 連勝カウンター */}
      <div className="w-full max-w-[520px] grid grid-cols-2 gap-[var(--asobiba-space-sm)]">
        <div className="asobiba-card p-[var(--asobiba-space-sm)] text-center">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)]">
            {state.isGameOver ? '今回の連勝数' : '現在の連勝数'}
          </div>
          <div className="text-[length:var(--asobiba-text-xxl)] font-black tabular-nums text-[var(--asobiba-orange-bottom)]">
            <AnimatedNumber
              value={state.isGameOver ? state.lastRunStreak : state.currentStreak}
              suffix=" 連勝"
            />
          </div>
        </div>
        <div className="asobiba-card p-[var(--asobiba-space-sm)] text-center bg-[var(--asobiba-cat-luck-start)]">
          <div className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-cat-luck-title)] flex items-center justify-center gap-1">
            <PixelCrownIcon size={16} />
            <span>最高連勝記録</span>
          </div>
          <div className="text-[length:var(--asobiba-text-xxl)] font-black tabular-nums text-[var(--asobiba-cat-luck-title)]">
            <AnimatedNumber value={bestStreak} suffix=" 連勝" />
          </div>
        </div>
      </div>

      {/* 対戦アリーナ */}
      <div className="relative overflow-hidden w-full max-w-[520px] asobiba-card p-[var(--asobiba-space-lg)] flex flex-col items-center gap-[var(--asobiba-space-md)]">
        <CelebrationBurst triggerKey={winBurstKey} />
        <div className="flex items-center gap-[var(--asobiba-space-sm)]">
          <PixelCrownedSlimeRival mood={state.outcome} />
          <div>
            <div className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-text-muted)]">
              ライバル
            </div>
            <div className="text-[length:var(--asobiba-text-md)] font-black text-[var(--asobiba-text-primary)]">
              じゃんけん大王スライム
            </div>
          </div>
        </div>

        {/* 手の対決表示 */}
        <div
          key={battleKey}
          className="w-full grid grid-cols-3 items-center gap-[var(--asobiba-space-xs)] py-[var(--asobiba-space-sm)] px-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-card-bg-tint)] border-2 border-[var(--asobiba-card-border)]"
        >
          <div className="flex flex-col items-center gap-1">
            <span className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-status-info)]">
              あなた
            </span>
            <div className={state.outcome !== 'idle' ? 'asobiba-animate-pop' : ''}>
              <PixelHandArt hand={state.playerHand} size={68} />
            </div>
            <span className="text-[length:var(--asobiba-text-sm)] font-black text-[var(--asobiba-text-primary)]">
              {getHandLabel(state.playerHand)}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center text-center">
            {state.outcome === 'win' && (
              <div className="flex flex-col items-center asobiba-animate-pop">
                <PixelSparkleIcon size={22} />
                <span className="text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-status-success)]">
                  かち！
                </span>
              </div>
            )}
            {state.outcome === 'draw' && (
              <span className="text-[length:var(--asobiba-text-lg)] font-black text-[var(--asobiba-status-warning)] asobiba-animate-pop">
                あいこ！
              </span>
            )}
            {state.outcome === 'lose' && (
              <span className="text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-status-error)] asobiba-animate-shake">
                まけ…
              </span>
            )}
            {state.outcome === 'idle' && (
              <span className="text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-text-muted)]">
                VS
              </span>
            )}
          </div>

          <div className="flex flex-col items-center gap-1">
            <span className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-status-error)]">
              コンピューター
            </span>
            <div className={state.outcome !== 'idle' ? 'asobiba-animate-pop' : ''}>
              <PixelHandArt hand={state.cpuHand} size={68} />
            </div>
            <span className="text-[length:var(--asobiba-text-sm)] font-black text-[var(--asobiba-text-primary)]">
              {getHandLabel(state.cpuHand)}
            </span>
          </div>
        </div>

        {/* 結果メッセージ */}
        <p className="text-[length:var(--asobiba-text-sm)] font-extrabold text-[var(--asobiba-text-primary)] text-center">
          {state.message}
        </p>

        {/* 3つの手ボタン or もう一度挑戦 */}
        {!state.isGameOver ? (
          <div className="w-full grid grid-cols-3 gap-[var(--asobiba-space-sm)]">
            {JANKEN_HANDS.map((hand) => (
              <button
                key={hand.id}
                type="button"
                onClick={() => handleChooseHand(hand.id)}
                className="asobiba-btn asobiba-btn-orange flex-col py-[var(--asobiba-space-sm)] min-h-[104px]"
              >
                <PixelHandArt hand={hand.id} size={50} />
                <span className="text-[length:var(--asobiba-text-md)] font-black">{hand.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={handleRestart}
            className="asobiba-btn asobiba-btn-pink px-[var(--asobiba-space-xl)] py-[var(--asobiba-space-sm)] min-h-[54px] text-[length:var(--asobiba-text-md)]"
          >
            もう一度連勝にチャレンジ！
          </button>
        )}
      </div>

      {/* 結果画像シェアパネル（連勝チャレンジ終了時に表示） */}
      {state.isGameOver && (
        <div className="w-full max-w-[520px]">
          <GameResultSharePanel
            payload={{
              gameId: GameId.JANKEN_KING,
              gameTitle: 'じゃんけん王',
              badgeLabel: state.lastRunStreak >= 5 ? 'JANKEN MASTER!' : 'CHALLENGE RESULT',
              primaryLabel: '今回の連勝記録',
              primaryResult: `${state.lastRunStreak} 連勝`,
              stats: [
                { label: '最高連勝記録', value: `${bestStreak}連勝` },
                { label: '最後の勝負', value: `${getHandLabel(state.playerHand)} vs ${getHandLabel(state.cpuHand)}` },
              ],
              comment:
                state.lastRunStreak >= 3
                  ? `じゃんけん大王スライム相手に${state.lastRunStreak}連勝達成！（最高記録：${bestStreak}連勝）`
                  : `じゃんけん大王スライムに挑戦して${state.lastRunStreak}連勝！次は連勝記録更新を狙うぞ！`,
              hashtags: ['じゃんけん王', '連勝チャレンジ'],
              accentColor: ASOBIBA_THEME.colors.ribbonRedBottom,
            }}
          />
        </div>
      )}

      {/* 直近の対戦履歴 */}
      {state.history.length > 0 && (
        <div className="w-full max-w-[520px] asobiba-card p-[var(--asobiba-space-md)]">
          <h3 className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-text-muted)] mb-[var(--asobiba-space-xs)]">
            直近の勝負ログ
          </h3>
          <div className="flex flex-wrap gap-[var(--asobiba-space-xs)]">
            {state.history.map((log) => (
              <span
                key={log.id}
                className="px-[var(--asobiba-space-xs)] py-[var(--asobiba-space-xxs)] rounded-[var(--asobiba-radius-xs)] border border-[var(--asobiba-card-border)] bg-[var(--asobiba-card-bg-tint)] text-[length:var(--asobiba-text-xs)] font-bold"
              >
                {getHandLabel(log.playerHand)} vs {getHandLabel(log.cpuHand)}：
                {log.outcome === 'win' ? '勝' : log.outcome === 'draw' ? '分' : '負'}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
