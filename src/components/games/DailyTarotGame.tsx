/**
 * 今日のタロット占い（DAILY TAROT）プレイ画面コンポーネント
 * 紫×金の神秘的な空間で伏せカードから1枚を選び、魔法の光＆3Dカードフリップ演出で
 * 大アルカナ22枚×正逆44通りの本格鑑定を表示します。
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import { DailyTarotEngine, DailyTarotState } from '../../games/engines/DailyTarotEngine';
import { PixelCrystalBallIcon, PixelSparkleIcon, PixelStarIcon } from '../common/PixelArtIcons';
import { PixelWitchSprite } from '../common/PixelScenes';
import { MagicStatusOrb } from '../motion/MagicStatusOrb';
import { CelebrationBurst } from '../motion/MotionPrimitives';
import { ShaderBackdrop } from '../motion/ShaderBackdrop';
import { TarotCardBackArt, TarotCardFrontArt } from './TarotCardIllustration';
import { GameResultSharePanel } from '../common/GameResultSharePanel';
import { ASOBIBA_THEME } from '../../theme/theme';

export interface DailyTarotGameProps {
  onGamePlayed: () => void;
}

export const DailyTarotGame: React.FC<DailyTarotGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<DailyTarotEngine>(new DailyTarotEngine());
  const [state, setState] = useState<DailyTarotState>(() => engineRef.current.getState());
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [burstKey, setBurstKey] = useState<number>(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const handleSelectCard = useCallback(
    (slotIndex: number) => {
      try {
        if (engineRef.current.getState().phase !== 'SELECTING') {
          return;
        }
        clearTimers();
        soundEngine.playTarotMagic();
        setIsFlipped(false);
        const next = engineRef.current.selectCard(slotIndex);
        setState(next);

        // 魔法の光を溜めてから3Dフリップ開始
        const flipTimer = window.setTimeout(() => {
          setIsFlipped(true);
        }, 320);

        // フリップ完了後に星＆光エフェクトと鑑定結果を展開
        const doneTimer = window.setTimeout(() => {
          const revealed = engineRef.current.completeReveal();
          setState(revealed);
          setBurstKey((k) => k + 1);
          soundEngine.playWin();
          storageService.incrementPlayCount(GameId.DAILY_TAROT);
          onGamePlayed();
        }, 1050);

        timersRef.current.push(flipTimer, doneTimer);
      } catch (error) {
        console.error('[DailyTarotGame] タロット抽選に失敗しました:', error);
      }
    },
    [clearTimers, onGamePlayed]
  );

  const handleReset = useCallback(() => {
    try {
      clearTimers();
      soundEngine.playClick();
      setIsFlipped(false);
      setHoveredSlot(null);
      setState(engineRef.current.reset());
    } catch (error) {
      console.error('[DailyTarotGame] 占いのリセットに失敗しました:', error);
    }
  }, [clearTimers]);

  const draw = state.drawResult;
  const isReversed = draw?.orientation === 'reversed';

  const orbState =
    state.phase === 'REVEALING'
      ? 'charging'
      : state.phase === 'RESULT'
      ? 'victory'
      : 'idle';
  const orbLabel =
    state.phase === 'REVEALING'
      ? '魔力共鳴・リーディング中…'
      : state.phase === 'RESULT'
      ? '鑑定完了！メッセージが届きました'
      : '星々のオーブ待機中';
  const orbDetail =
    state.phase === 'REVEALING'
      ? 'カードに宿る運勢を読み解いています'
      : state.phase === 'RESULT'
      ? `${draw?.card.roman} ${draw?.card.nameJa}（${isReversed ? '逆位置' : '正位置'}）`
      : '気になるカードを1枚選んでタップ';

  return (
    <div className="asobiba-tarot-stage relative overflow-hidden w-full p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-xl)] flex flex-col items-center gap-[var(--asobiba-space-lg)]">
      {/* WebGL リアルタイム星雲シェーダー背景 */}
      <ShaderBackdrop preset="tarot-nebula" opacity={0.76} />

      {/* 鑑定完了時の光のパーティクルバースト */}
      <CelebrationBurst triggerKey={burstKey} />

      {/* ヘッダー帯（神秘のタイトル＋魔法使いガイド） */}
      <div className="relative z-10 w-full flex flex-col sm:flex-row items-center justify-center gap-[var(--asobiba-space-sm)] text-center sm:text-left">
        <div className="shrink-0">
          <PixelWitchSprite size={74} className="asobiba-animate-float" />
        </div>
        <div>
          <div className="inline-flex items-center gap-[var(--asobiba-space-xxs)] text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-tarot-gold)] tracking-widest">
            <PixelCrystalBallIcon size={18} />
            <span>ASOBIBA ARCANA READING</span>
          </div>
          <h3 className="text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-tarot-text)] mt-0.5">
            {state.phase === 'SELECTING'
              ? '直感でカードを1枚えらんでね'
              : state.phase === 'REVEALING'
              ? '星々のメッセージを読み解いています…'
              : `今日のカード：${draw?.card.roman} ${draw?.card.nameJa}`}
          </h3>
          <p className="text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-tarot-text-muted)] mt-1">
            大アルカナ全22枚（正位置・逆位置の全44通り）から今日の運勢を占います
          </p>
        </div>
      </div>

      {/* ライブ水晶ステータスオーブ（orbui.dev 参考のRPG状態ビジュアル） */}
      <div className="relative z-10">
        <MagicStatusOrb state={orbState} label={orbLabel} detail={orbDetail} tone="dark" />
      </div>

      {/* フェーズ1：伏せられたカード選択画面 */}
      {state.phase === 'SELECTING' && (
        <div className="relative z-10 w-full flex flex-col items-center gap-[var(--asobiba-space-md)]">
          <div
            className="w-full max-w-[660px] grid grid-cols-3 sm:grid-cols-7 gap-[var(--asobiba-space-sm)] justify-items-center"
            role="group"
            aria-label="タロットカード選択"
          >
            {Array.from({ length: state.spreadCount }).map((_, idx) => {
              const isHovered = hoveredSlot === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectCard(idx)}
                  onMouseEnter={() => setHoveredSlot(idx)}
                  onMouseLeave={() => setHoveredSlot(null)}
                  aria-label={`${idx + 1}番目のタロットカードを引く`}
                  className={`w-[86px] sm:w-[82px] aspect-[2/3] rounded-[var(--asobiba-radius-md)] cursor-pointer transition-transform duration-200 focus:outline-none focus:ring-4 focus:ring-[var(--asobiba-tarot-gold)] ${
                    isHovered ? '-translate-y-3 scale-105 asobiba-tarot-glow' : 'hover:-translate-y-2'
                  }`}
                >
                  <TarotCardBackArt />
                </button>
              );
            })}
          </div>
          <p className="text-[length:var(--asobiba-text-sm)] font-bold text-[var(--asobiba-tarot-gold-soft)] text-center">
            深呼吸して、いちばん気になるカードをタップしよう！
          </p>
        </div>
      )}

      {/* フェーズ2・3：3Dカードフリップ＆鑑定結果表示 */}
      {(state.phase === 'REVEALING' || state.phase === 'RESULT') && draw && (
        <div className="relative z-10 w-full flex flex-col items-center gap-[var(--asobiba-space-lg)]">
          {/* 3Dフリップカード本体＋周囲の星・光エフェクト */}
          <div className="relative flex items-center justify-center py-[var(--asobiba-space-xs)]">
            {state.phase === 'RESULT' && (
              <>
                <span className="absolute -left-10 top-6 asobiba-animate-float" aria-hidden="true">
                  <PixelSparkleIcon size={24} />
                </span>
                <span className="absolute -right-10 top-12 asobiba-animate-float" aria-hidden="true">
                  <PixelStarIcon size={22} />
                </span>
                <span className="absolute -left-8 bottom-10 asobiba-animate-float" aria-hidden="true">
                  <PixelStarIcon size={18} />
                </span>
                <span className="absolute -right-8 bottom-6 asobiba-animate-float" aria-hidden="true">
                  <PixelSparkleIcon size={22} />
                </span>
              </>
            )}

            <div className="asobiba-tarot-flip-scene w-[168px] sm:w-[192px] aspect-[2/3]">
              <div
                className={`asobiba-tarot-flip-inner asobiba-tarot-glow rounded-[var(--asobiba-radius-md)] ${
                  isFlipped ? 'is-flipped' : ''
                }`}
              >
                <div className="asobiba-tarot-face">
                  <TarotCardBackArt />
                </div>
                <div className="asobiba-tarot-face asobiba-tarot-face-front">
                  <TarotCardFrontArt
                    cardNumber={draw.card.number}
                    roman={draw.card.roman}
                    nameJa={draw.card.nameJa}
                    reversed={isReversed}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 結果詳細パネル */}
          {state.phase === 'RESULT' && (
            <div className="w-full max-w-[680px] flex flex-col gap-[var(--asobiba-space-md)] asobiba-animate-pop">
              {/* カード名・正位置/逆位置・キーワード・星評価 */}
              <div className="asobiba-tarot-panel p-[var(--asobiba-space-md)] text-center">
                <div className="flex flex-wrap items-center justify-center gap-[var(--asobiba-space-xs)]">
                  <span className="px-[var(--asobiba-space-sm)] py-0.5 rounded-[var(--asobiba-radius-xs)] bg-[var(--asobiba-tarot-gold)] text-[var(--asobiba-tarot-bg-deep)] text-[length:var(--asobiba-text-xs)] font-black">
                    {draw.card.roman}. {draw.card.nameEn}
                  </span>
                  <span
                    className={`px-[var(--asobiba-space-sm)] py-0.5 rounded-[var(--asobiba-radius-xs)] text-[length:var(--asobiba-text-xs)] font-black border ${
                      isReversed
                        ? 'bg-[var(--asobiba-ribbon-purple-bottom)] text-[var(--asobiba-tarot-text)] border-[var(--asobiba-tarot-gold-soft)]'
                        : 'bg-[var(--asobiba-ribbon-gold-bottom)] text-[var(--asobiba-tarot-bg-deep)] border-[var(--asobiba-tarot-gold)]'
                    }`}
                  >
                    {isReversed ? '逆位置（リバース）' : '正位置（アップライト）'}
                  </span>
                </div>

                <h4 className="mt-[var(--asobiba-space-xs)] text-[length:var(--asobiba-text-xl)] font-black text-[var(--asobiba-tarot-gold-soft)]">
                  {draw.card.nameJa}
                </h4>
                <p className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-tarot-text-muted)]">
                  キーワード：{draw.reading.keyword}
                </p>

                <div
                  className="mt-[var(--asobiba-space-xs)] flex items-center justify-center gap-1"
                  aria-label={`今日の総合運 5段階中${draw.reading.stars}`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={i < draw.reading.stars ? 'opacity-100' : 'opacity-25'}>
                      <PixelStarIcon size={20} />
                    </span>
                  ))}
                </div>
              </div>

              {/* 総合運 */}
              <div className="asobiba-tarot-panel p-[var(--asobiba-space-md)]">
                <div className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-tarot-gold)] mb-1">
                  ★ 総合運
                </div>
                <p className="text-[length:var(--asobiba-text-sm)] font-bold leading-relaxed text-[var(--asobiba-tarot-text)]">
                  {draw.reading.overall}
                </p>
              </div>

              {/* 恋愛運・仕事勉強運・金運の3カード */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-[var(--asobiba-space-sm)]">
                <div className="asobiba-tarot-panel p-[var(--asobiba-space-md)]">
                  <div className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-tarot-gold)] mb-1">
                    ♥ 恋愛運
                  </div>
                  <p className="text-[length:var(--asobiba-text-xs)] font-medium leading-relaxed text-[var(--asobiba-tarot-text)]">
                    {draw.reading.love}
                  </p>
                </div>
                <div className="asobiba-tarot-panel p-[var(--asobiba-space-md)]">
                  <div className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-tarot-gold)] mb-1">
                    ✎ 仕事・勉強運
                  </div>
                  <p className="text-[length:var(--asobiba-text-xs)] font-medium leading-relaxed text-[var(--asobiba-tarot-text)]">
                    {draw.reading.workStudy}
                  </p>
                </div>
                <div className="asobiba-tarot-panel p-[var(--asobiba-space-md)]">
                  <div className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-tarot-gold)] mb-1">
                    ◆ 金運
                  </div>
                  <p className="text-[length:var(--asobiba-text-xs)] font-medium leading-relaxed text-[var(--asobiba-tarot-text)]">
                    {draw.reading.money}
                  </p>
                </div>
              </div>

              {/* ラッキーアイテム＆今日のアドバイス */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--asobiba-space-sm)]">
                <div className="asobiba-tarot-panel p-[var(--asobiba-space-md)]">
                  <div className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-tarot-gold)] mb-1">
                    ✦ ラッキーアイテム
                  </div>
                  <div className="text-[length:var(--asobiba-text-md)] font-black text-[var(--asobiba-tarot-gold-soft)]">
                    {draw.reading.luckyItem}
                  </div>
                </div>
                <div className="asobiba-tarot-panel p-[var(--asobiba-space-md)]">
                  <div className="text-[length:var(--asobiba-text-xs)] font-black text-[var(--asobiba-tarot-gold)] mb-1">
                    ☽ 今日のアドバイス
                  </div>
                  <p className="text-[length:var(--asobiba-text-xs)] font-bold leading-relaxed text-[var(--asobiba-tarot-text)]">
                    {draw.reading.advice}
                  </p>
                </div>
              </div>

              {/* 結果画像シェアパネル（神秘タロット専用ダークデザイン） */}
              <GameResultSharePanel
                tone="dark"
                payload={{
                  gameId: GameId.DAILY_TAROT,
                  gameTitle: '今日のタロット占い',
                  badgeLabel: `${draw.card.roman}. ${draw.card.nameEn}（${isReversed ? '逆位置' : '正位置'}）`,
                  primaryLabel: '今日引いたカード',
                  primaryResult: draw.card.nameJa,
                  stats: [
                    { label: '総合運', value: `${'★'.repeat(draw.reading.stars)}${'☆'.repeat(5 - draw.reading.stars)}` },
                    { label: 'キーワード', value: draw.reading.keyword },
                    { label: 'ラッキーアイテム', value: draw.reading.luckyItem },
                  ],
                  comment: draw.reading.advice,
                  hashtags: ['今日のタロット占い', 'タロット占い', draw.card.nameJa],
                  themeVariant: 'tarot',
                  accentColor: ASOBIBA_THEME.colors.tarotGold,
                }}
              />

              {/* もう一度占うボタン */}
              <div className="flex justify-center pt-[var(--asobiba-space-xs)]">
                <button
                  type="button"
                  onClick={handleReset}
                  className="asobiba-btn asobiba-btn-pink px-[var(--asobiba-space-xxl)] py-[var(--asobiba-space-sm)] min-h-[54px] text-[length:var(--asobiba-text-md)]"
                >
                  もう一度占う
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
