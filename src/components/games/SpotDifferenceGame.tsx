/**
 * 間違い探し（SPOT THE DIFFERENCE）ゲームコンポーネント
 * 3つの16bitドット絵ステージを左右に並べて比較し、5つの違いを探し出します。
 */

import React, { useRef, useState } from 'react';
import { HelpCircle, RotateCcw } from 'lucide-react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  SPOT_STAGES,
  SpotDifferenceEngine,
  SpotDifferenceState,
} from '../../games/engines/SpotDifferenceEngine';
import { PIXEL_ART_PALETTE as P } from '../../theme/theme';
import { RetroButton } from '../common/RetroButton';

export interface SpotDifferenceGameProps {
  onGamePlayed: () => void;
}

interface StageCanvasProps {
  stageIndex: number;
  variant: 'original' | 'modified';
  foundIds: readonly string[];
  activeHintId: string | null;
  onInspect: (x: number, y: number) => void;
}

const StageSceneCanvas: React.FC<StageCanvasProps> = ({
  stageIndex,
  variant,
  foundIds,
  activeHintId,
  onInspect,
}) => {
  const stage = SPOT_STAGES[stageIndex] ?? SPOT_STAGES[0];
  const isDiff = variant === 'modified';

  const handleClick = (event: React.MouseEvent<SVGSVGElement>): void => {
    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((event.clientX - rect.left) / rect.width) * 320;
    const y = ((event.clientY - rect.top) / rect.height) * 220;
    onInspect(x, y);
  };

  return (
    <div className="space-y-[var(--asobiba-space-xxs)]">
      <div className="text-center font-extrabold text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-text-secondary)]">
        {isDiff ? 'まちがいイラスト（B）' : 'もとのイラスト（A）'}
      </div>
      <svg
        viewBox="0 0 320 220"
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label={`${stage.title} ${isDiff ? 'B' : 'A'}`}
        className="w-full h-auto pixel-art rounded-[var(--asobiba-radius-md)] border-3 border-[var(--asobiba-card-border-strong)] cursor-crosshair select-none block"
      >
        {stageIndex === 0 && (
          <>
            {/* ステージ1：草原ハウス */}
            <rect width="320" height="145" fill={P.skyMid} />
            <rect y="145" width="320" height="75" fill={P.grassBright} />
            <rect y="192" width="320" height="28" fill={P.grassMid} />
            {/* 左の雲 */}
            <rect x="28" y="28" width="56" height="16" fill={P.cloud} />
            <rect x="40" y="18" width="32" height="14" fill={P.cloud} />
            {/* 違い1: 右上の雲 (264, 42) */}
            {!isDiff ? (
              <g fill={P.cloud}>
                <rect x="236" y="36" width="54" height="16" />
                <rect x="248" y="26" width="30" height="12" />
              </g>
            ) : (
              <rect x="250" y="38" width="26" height="12" fill={P.cloudShade} />
            )}
            {/* 煙突と違い2: 煙 (185, 58) */}
            <rect x="176" y="68" width="18" height="30" fill={P.woodMid} stroke={P.ink} strokeWidth="2" />
            {!isDiff && (
              <g fill={P.white}>
                <rect x="180" y="54" width="10" height="10" />
                <rect x="186" y="42" width="12" height="10" />
              </g>
            )}
            {/* 家本体 */}
            <polygon points="84,104 148,54 212,104" fill={P.roofRed} stroke={P.ink} strokeWidth="3" />
            <rect x="96" y="104" width="104" height="66" fill={P.wallCream} stroke={P.ink} strokeWidth="3" />
            {/* 違い3: 2階の丸まどの色 (148, 112) */}
            <circle
              cx="148"
              cy="114"
              r="11"
              fill={isDiff ? P.tunicBlue : P.windowGlow}
              stroke={P.ink}
              strokeWidth="2.5"
            />
            <rect x="136" y="138" width="24" height="32" fill={P.woodMid} stroke={P.ink} strokeWidth="2" />
            <rect x="108" y="136" width="18" height="18" fill={P.windowGlow} stroke={P.ink} strokeWidth="2" />
            <rect x="170" y="136" width="18" height="18" fill={P.windowGlow} stroke={P.ink} strokeWidth="2" />
            {/* 左の木 */}
            <rect x="34" y="128" width="14" height="34" fill={P.woodDark} />
            <rect x="18" y="96" width="46" height="36" fill={P.leafDark} />
            <rect x="24" y="88" width="34" height="28" fill={P.leafLight} />
            {/* 違い4: 左下の花 (52, 188) */}
            <rect x="49" y="190" width="5" height="12" fill={P.grassDark} />
            <rect x="44" y="182" width="15" height="10" fill={isDiff ? P.flowerYellow : P.flowerPink} />
            <rect x="49" y="185" width="5" height="4" fill={P.white} />
            {/* 違い5: 庭のねこちゃん (254, 176) */}
            {!isDiff ? (
              <g transform="translate(242, 162)">
                <rect x="4" y="2" width="4" height="5" fill={P.catBlack} />
                <rect x="16" y="2" width="4" height="5" fill={P.catBlack} />
                <rect x="4" y="6" width="16" height="14" fill={P.catBlack} />
                <rect x="7" y="11" width="10" height="9" fill={P.white} />
                <rect x="7" y="9" width="3" height="3" fill={P.goldLight} />
                <rect x="14" y="9" width="3" height="3" fill={P.goldLight} />
                <rect x="6" y="20" width="12" height="6" fill={P.catBlack} />
              </g>
            ) : (
              <g transform="translate(244, 170)">
                <rect x="2" y="10" width="16" height="6" fill={P.grassDark} />
              </g>
            )}
          </>
        )}

        {stageIndex === 1 && (
          <>
            {/* ステージ2：まほうのお城と滝 */}
            <rect width="320" height="150" fill={P.skyTop} />
            <rect y="150" width="320" height="70" fill={P.grassBright} />
            {/* 滝 */}
            <rect x="236" y="108" width="52" height="112" fill={P.waterfall} />
            <rect x="252" y="108" width="14" height="112" fill={P.waterfallFoam} />
            {/* 違い2: 左上の太陽 (52, 44) */}
            <circle cx="52" cy="44" r={isDiff ? 14 : 20} fill={P.goldLight} stroke={P.goldDark} strokeWidth="2.5" />
            {/* お城 */}
            <rect x="106" y="92" width="108" height="68" fill={P.castleWall} stroke={P.ink} strokeWidth="2.5" />
            <rect x="114" y="62" width="26" height="40" fill={P.castleWall} stroke={P.ink} strokeWidth="2.5" />
            <rect x="180" y="62" width="26" height="40" fill={P.castleWall} stroke={P.ink} strokeWidth="2.5" />
            <rect x="144" y="50" width="32" height="52" fill={P.castleWall} stroke={P.ink} strokeWidth="2.5" />
            <polygon points="110,64 127,42 144,64" fill={P.castleRoof} stroke={P.ink} strokeWidth="2" />
            <polygon points="176,64 193,42 210,64" fill={P.castleRoof} stroke={P.ink} strokeWidth="2" />
            <polygon points="140,52 160,26 180,52" fill={P.castleRoof} stroke={P.ink} strokeWidth="2" />
            {/* 違い1: 中央の塔の旗 (160, 36) */}
            <rect x="159" y="14" width="3" height="16" fill={P.ink} />
            <rect x="162" y="14" width="16" height="10" fill={isDiff ? P.goldLight : P.castleFlag} />
            {/* 違い3: お城の門 (160, 140) */}
            <rect
              x="148"
              y="122"
              width="24"
              height="38"
              fill={isDiff ? P.witchPurple : P.woodDark}
              stroke={P.ink}
              strokeWidth="2"
            />
            {/* 違い4: 滝の上の小鳥 (266, 92) */}
            {!isDiff && (
              <g transform="translate(254, 84)">
                <rect x="4" y="4" width="14" height="10" fill={P.goldLight} stroke={P.ink} strokeWidth="1.5" />
                <rect x="18" y="6" width="5" height="4" fill={P.goldDark} />
                <rect x="12" y="6" width="2" height="2" fill={P.ink} />
              </g>
            )}
            {/* 違い5: 手前の宝箱 (74, 182) */}
            <rect x="52" y="166" width="44" height="32" fill={P.woodMid} stroke={P.ink} strokeWidth="2.5" />
            <rect x="52" y="178" width="44" height="5" fill={P.goldMid} />
            <rect
              x="69"
              y="175"
              width="10"
              height="12"
              fill={isDiff ? P.gemCyan : P.goldLight}
              stroke={P.ink}
              strokeWidth="1.5"
            />
          </>
        )}

        {stageIndex === 2 && (
          <>
            {/* ステージ3：ひみつの森の広場 */}
            <rect width="320" height="135" fill={P.skyLight} />
            <rect y="135" width="320" height="85" fill={P.grassBright} />
            {/* 違い2: 空のキラキラ星 (164, 38) */}
            {!isDiff && (
              <g transform="translate(152, 26)">
                <rect x="10" y="0" width="4" height="24" fill={P.goldMid} />
                <rect x="0" y="10" width="24" height="4" fill={P.goldMid} />
                <rect x="8" y="8" width="8" height="8" fill={P.white} />
              </g>
            )}
            {/* 大きな木 */}
            <rect x="58" y="108" width="26" height="60" fill={P.woodDark} stroke={P.ink} strokeWidth="2" />
            <rect x="24" y="48" width="94" height="66" fill={P.leafDark} stroke={P.ink} strokeWidth="2.5" />
            <rect x="34" y="40" width="74" height="54" fill={P.leafLight} />
            {/* 違い1: 木のりんご (70, 84) */}
            <circle cx="54" cy="70" r="7" fill={P.roofRed} stroke={P.ink} strokeWidth="1.5" />
            {!isDiff && <circle cx="74" cy="84" r="7" fill={P.roofRed} stroke={P.ink} strokeWidth="1.5" />}
            {/* 違い3: 木の看板 (160, 146) */}
            <rect x="155" y="156" width="10" height="32" fill={P.woodDark} />
            <rect x="130" y="128" width="60" height="32" fill={P.woodLight} stroke={P.ink} strokeWidth="2.5" />
            <polygon
              points={isDiff ? '174,144 148,136 148,152' : '146,144 172,136 172,152'}
              fill={P.cream}
            />
            {/* 違い4: 右下の赤きのこ (262, 184) */}
            <rect x="256" y="186" width="12" height="16" fill={P.cream} stroke={P.ink} strokeWidth="2" />
            <path
              d="M 244 188 C 244 168 280 168 280 188 Z"
              fill={isDiff ? P.witchPurple : P.roofRed}
              stroke={P.ink}
              strokeWidth="2"
            />
            <circle cx="256" cy="179" r="3" fill={P.white} />
            <circle cx="268" cy="181" r="3" fill={P.white} />
            {/* 違い5: 右上のちょうちょ (256, 74) */}
            <g transform="translate(242, 62)">
              <rect x="12" y="6" width="4" height="14" fill={P.ink} />
              <rect x="2" y="4" width="10" height="10" fill={isDiff ? P.hairBlueLight : P.flowerPink} />
              <rect x="16" y="4" width="10" height="10" fill={isDiff ? P.hairBlueLight : P.flowerPink} />
              <rect x="4" y="14" width="8" height="7" fill={P.goldLight} />
              <rect x="16" y="14" width="8" height="7" fill={P.goldLight} />
            </g>
          </>
        )}

        {/* 発見済みの赤丸マーカー */}
        {stage.spots.map((spot) => {
          const isFound = foundIds.includes(spot.id);
          const isHint = activeHintId === spot.id && !isFound;
          if (!isFound && !isHint) return null;
          return (
            <circle
              key={spot.id}
              cx={spot.x}
              cy={spot.y}
              r={spot.radius}
              fill="none"
              stroke={isFound ? P.alertRed : P.goldMid}
              strokeWidth={isFound ? '4.5' : '4'}
              strokeDasharray={isHint ? '6 4' : undefined}
            />
          );
        })}
      </svg>
    </div>
  );
};

export const SpotDifferenceGame: React.FC<SpotDifferenceGameProps> = ({ onGamePlayed }) => {
  const engineRef = useRef<SpotDifferenceEngine>(new SpotDifferenceEngine(0));
  const countedRef = useRef<boolean>(false);

  const [state, setState] = useState<SpotDifferenceState>(() => engineRef.current.getState());
  const [feedback, setFeedback] = useState<string>('2つの絵を見比べて、違う場所をタップしてね！');

  const stage = engineRef.current.getCurrentStage();

  const handleStageSelect = (idx: number): void => {
    soundEngine.playClick();
    countedRef.current = false;
    setState(engineRef.current.selectStage(idx));
    setFeedback(`${SPOT_STAGES[idx].title}に挑戦！5つの違いを見つけよう！`);
  };

  const handleInspect = (x: number, y: number): void => {
    const res = engineRef.current.inspectPoint(x, y);
    if (!countedRef.current) {
      countedRef.current = true;
      storageService.incrementPlayCount(GameId.SPOT_DIFFERENCE);
      onGamePlayed();
    }

    setState(res.state);

    if (res.result === 'found' && res.spot) {
      soundEngine.playWin();
      setFeedback(`みつけた！「${res.spot.label}」（${res.state.foundIds.length}/${stage.spots.length}）`);
    } else if (res.result === 'clear') {
      soundEngine.playSuperWin();
      setFeedback(`ステージクリア！！全${stage.spots.length}か所をすべて見つけました！`);
    } else if (res.result === 'miss') {
      soundEngine.playMiss();
      setFeedback('ここは同じみたい！別の場所をよく見比べてみよう。');
    }
  };

  const handleHint = (): void => {
    soundEngine.playRetryHint();
    const res = engineRef.current.revealHint();
    setState(res.state);
    if (res.spot) {
      setFeedback(`ヒント：黄色い点線のあたり（${res.spot.label}）をチェックしてみよう！`);
    }
  };

  const handleReset = (): void => {
    soundEngine.playClick();
    setState(engineRef.current.reset());
    setFeedback('もう一度最初からチャレンジ！5つの違いを探そう！');
  };

  return (
    <div className="asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-md)]">
      {/* ステージ切り替え＆進捗バー */}
      <div className="flex flex-wrap items-center justify-between gap-[var(--asobiba-space-sm)]">
        <div className="flex flex-wrap items-center gap-[var(--asobiba-space-xs)]">
          {SPOT_STAGES.map((st) => (
            <RetroButton
              key={st.stageIndex}
              variant={state.stageIndex === st.stageIndex ? 'orange' : 'cream'}
              size="sm"
              onClick={() => handleStageSelect(st.stageIndex)}
            >
              ステージ{st.stageIndex + 1}
            </RetroButton>
          ))}
        </div>

        <div className="flex items-center gap-[var(--asobiba-space-xs)]">
          <RetroButton
            variant="blue"
            size="sm"
            onClick={handleHint}
            disabled={state.isStageClear}
            iconLeft={<HelpCircle size={15} />}
          >
            ヒントを見る
          </RetroButton>
          <RetroButton
            variant="cream"
            size="sm"
            onClick={handleReset}
            iconLeft={<RotateCcw size={15} />}
          >
            やり直す
          </RetroButton>
        </div>
      </div>

      {/* 進捗＆フィードバック */}
      <div className="p-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border border-[var(--asobiba-card-border)] flex flex-col sm:flex-row items-center justify-between gap-[var(--asobiba-space-xs)]">
        <p className="font-extrabold text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-primary)]">
          {feedback}
        </p>
        <span className="font-pixel tabular-nums text-[length:var(--asobiba-text-sm)] font-black text-[var(--asobiba-orange-bottom)] shrink-0">
          発見：{state.foundIds.length} / {stage.spots.length} · お手つき：{state.mistakes}
        </span>
      </div>

      {/* 2枚のイラスト比較ビュー */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--asobiba-space-md)]">
        <StageSceneCanvas
          stageIndex={state.stageIndex}
          variant="original"
          foundIds={state.foundIds}
          activeHintId={state.activeHintId}
          onInspect={handleInspect}
        />
        <StageSceneCanvas
          stageIndex={state.stageIndex}
          variant="modified"
          foundIds={state.foundIds}
          activeHintId={state.activeHintId}
          onInspect={handleInspect}
        />
      </div>

      {/* クリア時の次ステージ案内 */}
      {state.isStageClear && (
        <div className="asobiba-animate-pop p-[var(--asobiba-space-md)] rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-cat-luck-start)] border-2 border-[var(--asobiba-cat-luck-border)] text-center space-y-[var(--asobiba-space-sm)]">
          <p className="font-black text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-cat-luck-title)]">
            {stage.title} クリアおめでとう！！
          </p>
          <div className="flex flex-wrap justify-center gap-[var(--asobiba-space-sm)]">
            {state.stageIndex < SPOT_STAGES.length - 1 && (
              <RetroButton
                variant="pink"
                size="md"
                onClick={() => handleStageSelect(state.stageIndex + 1)}
              >
                次のステージへ進む
              </RetroButton>
            )}
            <RetroButton variant="orange" size="md" onClick={handleReset}>
              このステージをもう一度
            </RetroButton>
          </div>
        </div>
      )}
    </div>
  );
};
