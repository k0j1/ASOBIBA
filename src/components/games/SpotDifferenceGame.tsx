/**
 * 間違い探し（SPOT THE DIFFERENCE）ゲームコンポーネント
 * 3つの16bitドット絵ステージそれぞれ12か所の候補から毎回ランダムで5か所の間違いを生成し、
 * 2枚のイラストを比較して探し出します（1ステージ792通り・全2,376通り）。
 */

import React, { useRef, useState } from 'react';
import { HelpCircle, Shuffle } from 'lucide-react';
import { GameId } from '../../core/AppConfig';
import { soundEngine } from '../../core/SoundEngine';
import { storageService } from '../../core/StorageService';
import {
  DifferenceSpot,
  SPOT_STAGES,
  SpotDifferenceEngine,
  SpotDifferenceState,
} from '../../games/engines/SpotDifferenceEngine';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE as P } from '../../theme/theme';
import { RetroButton } from '../common/RetroButton';
import { GameResultSharePanel } from '../common/GameResultSharePanel';

export interface SpotDifferenceGameProps {
  onGamePlayed: () => void;
}

interface StageCanvasProps {
  stageIndex: number;
  variant: 'original' | 'modified';
  activeSpots: readonly DifferenceSpot[];
  activeSpotIds: readonly string[];
  foundIds: readonly string[];
  activeHintId: string | null;
  onInspect: (x: number, y: number) => void;
}

const StageSceneCanvas: React.FC<StageCanvasProps> = ({
  stageIndex,
  variant,
  activeSpots,
  activeSpotIds,
  foundIds,
  activeHintId,
  onInspect,
}) => {
  const stage = SPOT_STAGES[stageIndex] ?? SPOT_STAGES[0];
  const isModifiedSide = variant === 'modified';
  const activeSet = new Set(activeSpotIds);

  /**
   * 指定スポットIDが「今回ランダム選出された違い」かつ「まちがい側（B）」であるか判定します。
   */
  const hasDiff = (spotId: string): boolean => isModifiedSide && activeSet.has(spotId);

  const handleClick = (event: React.MouseEvent<SVGSVGElement>): void => {
    try {
      const svg = event.currentTarget;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 320;
      const y = ((event.clientY - rect.top) / rect.height) * 220;
      onInspect(x, y);
    } catch (error) {
      console.error('[SpotDifferenceGame] クリック座標の計算に失敗しました:', error);
    }
  };

  return (
    <div className="space-y-[var(--asobiba-space-xxs)]">
      <div className="text-center font-extrabold text-[length:var(--asobiba-text-xs)] text-[var(--asobiba-text-secondary)]">
        {isModifiedSide ? 'まちがいイラスト（B）' : 'もとのイラスト（A）'}
      </div>
      <svg
        viewBox="0 0 320 220"
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label={`${stage.title} ${isModifiedSide ? 'B' : 'A'}`}
        className="w-full h-auto pixel-art rounded-[var(--asobiba-radius-md)] border-3 border-[var(--asobiba-card-border-strong)] cursor-crosshair select-none block"
      >
        {stageIndex === 0 && (
          <>
            {/* ステージ1：あそびばの草原ハウス（12か所のランダム違い候補） */}
            <rect width="320" height="145" fill={P.skyMid} />
            <rect y="145" width="320" height="75" fill={P.grassBright} />
            <rect y="192" width="320" height="28" fill={P.grassMid} />

            {/* 候補1: 左上の雲 (56, 30) */}
            {!hasDiff('s1-left-cloud') ? (
              <g fill={P.cloud}>
                <rect x="28" y="28" width="56" height="16" />
                <rect x="40" y="18" width="32" height="14" />
              </g>
            ) : (
              <rect x="40" y="30" width="28" height="10" fill={P.cloudShade} />
            )}

            {/* 候補2: 空のキラキラ星 (148, 26) */}
            {!hasDiff('s1-sky-star') && (
              <g transform="translate(138, 16)">
                <rect x="8" y="0" width="4" height="20" fill={P.goldLight} />
                <rect x="0" y="8" width="20" height="4" fill={P.goldLight} />
                <rect x="7" y="7" width="6" height="6" fill={P.white} />
              </g>
            )}

            {/* 候補3: 右上の雲 (264, 38) */}
            {!hasDiff('s1-right-cloud') ? (
              <g fill={P.cloud}>
                <rect x="236" y="34" width="54" height="16" />
                <rect x="248" y="24" width="30" height="12" />
              </g>
            ) : (
              <rect x="250" y="36" width="26" height="12" fill={P.cloudShade} />
            )}

            {/* 煙突 & 候補4: 煙突のけむり (188, 56) */}
            <rect x="178" y="68" width="18" height="30" fill={P.woodMid} stroke={P.ink} strokeWidth="2" />
            {!hasDiff('s1-chimney') && (
              <g fill={P.white}>
                <rect x="182" y="54" width="10" height="10" />
                <rect x="188" y="42" width="12" height="10" />
              </g>
            )}

            {/* 家本体 */}
            <polygon points="84,104 148,54 212,104" fill={P.roofRed} stroke={P.ink} strokeWidth="3" />
            <rect x="96" y="104" width="104" height="66" fill={P.wallCream} stroke={P.ink} strokeWidth="3" />

            {/* 候補6: 2階の丸まどの色 (148, 114) */}
            <circle
              cx="148"
              cy="114"
              r="11"
              fill={hasDiff('s1-round-window') ? P.tunicBlue : P.windowGlow}
              stroke={P.ink}
              strokeWidth="2.5"
            />

            {/* 玄関ドア */}
            <rect x="136" y="138" width="24" height="32" fill={P.woodMid} stroke={P.ink} strokeWidth="2" />
            <circle cx="154" cy="154" r="2" fill={P.goldLight} />

            {/* 候補7: 1階の左まど (115, 145) */}
            <rect
              x="106"
              y="136"
              width="18"
              height="18"
              fill={hasDiff('s1-left-window') ? P.woodDark : P.windowGlow}
              stroke={P.ink}
              strokeWidth="2"
            />

            {/* 候補8: 1階の右まど (181, 145) */}
            <rect
              x="172"
              y="136"
              width="18"
              height="18"
              fill={hasDiff('s1-right-window') ? P.gemCyan : P.windowGlow}
              stroke={P.ink}
              strokeWidth="2"
            />

            {/* 左の木 & 候補5: 左の木の赤い実 (41, 108) */}
            <rect x="34" y="128" width="14" height="34" fill={P.woodDark} />
            <rect x="18" y="96" width="46" height="36" fill={P.leafDark} />
            <rect x="24" y="88" width="34" height="28" fill={P.leafLight} />
            {hasDiff('s1-tree-fruit') && (
              <>
                <circle cx="33" cy="106" r="4.5" fill={P.roofRed} stroke={P.ink} strokeWidth="1.2" />
                <circle cx="49" cy="112" r="4.5" fill={P.roofRed} stroke={P.ink} strokeWidth="1.2" />
              </>
            )}

            {/* 候補9: 家の横の郵便ポスト (226, 144) */}
            <rect x="223" y="148" width="6" height="22" fill={P.woodDark} />
            <rect
              x="216"
              y="134"
              width="20"
              height="15"
              rx="2"
              fill={hasDiff('s1-mailbox') ? P.tunicBlue : P.roofRed}
              stroke={P.ink}
              strokeWidth="2"
            />
            <rect x="220" y="139" width="12" height="3" fill={P.white} />

            {/* 候補10: 左下の花 (52, 188) */}
            <rect x="49" y="190" width="5" height="12" fill={P.grassDark} />
            <rect
              x="44"
              y="182"
              width="15"
              height="10"
              fill={hasDiff('s1-flower-left') ? P.flowerYellow : P.flowerPink}
            />
            <rect x="49" y="185" width="5" height="4" fill={P.white} />

            {/* 候補11: 玄関前の飛び石 (148, 196) */}
            <rect x="134" y="178" width="28" height="8" rx="2" fill={P.pathLight} stroke={P.woodMid} strokeWidth="1.5" />
            {!hasDiff('s1-stone-path') ? (
              <rect x="130" y="192" width="36" height="10" rx="2" fill={P.pathLight} stroke={P.woodMid} strokeWidth="1.5" />
            ) : (
              <rect x="136" y="192" width="24" height="10" rx="2" fill={P.castleShade} stroke={P.ink} strokeWidth="1.5" />
            )}

            {/* 候補12: 庭のねこちゃん (268, 180) */}
            {!hasDiff('s1-cat') ? (
              <g transform="translate(256, 166)">
                <rect x="4" y="2" width="4" height="5" fill={P.catBlack} />
                <rect x="16" y="2" width="4" height="5" fill={P.catBlack} />
                <rect x="4" y="6" width="16" height="14" fill={P.catBlack} />
                <rect x="7" y="11" width="10" height="9" fill={P.white} />
                <rect x="7" y="9" width="3" height="3" fill={P.goldLight} />
                <rect x="14" y="9" width="3" height="3" fill={P.goldLight} />
                <rect x="6" y="20" width="12" height="6" fill={P.catBlack} />
              </g>
            ) : (
              <g transform="translate(258, 174)">
                <rect x="2" y="10" width="16" height="6" fill={P.grassDark} />
              </g>
            )}
          </>
        )}

        {stageIndex === 1 && (
          <>
            {/* ステージ2：まほうのお城と滝（12か所のランダム違い候補） */}
            <rect width="320" height="150" fill={P.skyTop} />
            <rect y="150" width="320" height="70" fill={P.grassBright} />

            {/* 滝 */}
            <rect x="236" y="108" width="52" height="112" fill={P.waterfall} />
            <rect x="252" y="108" width="14" height="112" fill={P.waterfallFoam} />

            {/* 候補1: 左上の太陽 (48, 40) */}
            <circle
              cx="48"
              cy="40"
              r={hasDiff('s2-sun') ? 13 : 20}
              fill={P.goldLight}
              stroke={P.goldDark}
              strokeWidth="2.5"
            />

            {/* 候補3: 右上の白い雲 (266, 36) */}
            {!hasDiff('s2-cloud-right') && (
              <g fill={P.cloud}>
                <rect x="238" y="30" width="54" height="16" />
                <rect x="250" y="20" width="30" height="12" />
              </g>
            )}

            {/* お城本体 */}
            <rect x="106" y="92" width="108" height="68" fill={P.castleWall} stroke={P.ink} strokeWidth="2.5" />
            <rect x="114" y="62" width="26" height="40" fill={P.castleWall} stroke={P.ink} strokeWidth="2.5" />
            <rect x="180" y="62" width="26" height="40" fill={P.castleWall} stroke={P.ink} strokeWidth="2.5" />
            <rect x="144" y="50" width="32" height="52" fill={P.castleWall} stroke={P.ink} strokeWidth="2.5" />

            {/* 候補4: 左の塔の屋根 (127, 56) */}
            <polygon
              points="110,64 127,42 144,64"
              fill={hasDiff('s2-tower-left') ? P.witchPurple : P.castleRoof}
              stroke={P.ink}
              strokeWidth="2"
            />
            {/* 候補5: 右の塔の屋根 (193, 56) */}
            <polygon
              points="176,64 193,42 210,64"
              fill={hasDiff('s2-tower-right') ? P.roofRed : P.castleRoof}
              stroke={P.ink}
              strokeWidth="2"
            />
            {/* 中央の塔の屋根 */}
            <polygon points="140,52 160,26 180,52" fill={P.castleRoof} stroke={P.ink} strokeWidth="2" />

            {/* 候補2: 中央の塔の旗 (166, 22) */}
            <rect x="159" y="14" width="3" height="16" fill={P.ink} />
            <rect
              x="162"
              y="14"
              width="16"
              height="10"
              fill={hasDiff('s2-flag-center') ? P.goldLight : P.castleFlag}
            />

            {/* 候補8: お城の左まど (124, 118) */}
            <rect
              x="117"
              y="110"
              width="14"
              height="16"
              fill={hasDiff('s2-castle-win') ? P.windowGlow : P.castleRoof}
              stroke={P.ink}
              strokeWidth="2"
            />
            <rect x="189" y="110" width="14" height="16" fill={P.castleRoof} stroke={P.ink} strokeWidth="2" />

            {/* 候補9: お城の門 (160, 140) */}
            <rect
              x="148"
              y="122"
              width="24"
              height="38"
              fill={hasDiff('s2-gate') ? P.witchPurple : P.woodDark}
              stroke={P.ink}
              strokeWidth="2"
            />

            {/* 候補7: 左の茂みの花 (42, 128) */}
            <rect x="20" y="124" width="46" height="28" rx="6" fill={P.leafDark} stroke={P.ink} strokeWidth="2" />
            <rect x="26" y="120" width="34" height="18" rx="4" fill={P.leafLight} />
            {!hasDiff('s2-bush-left') && (
              <>
                <circle cx="34" cy="132" r="4" fill={P.flowerPink} />
                <circle cx="50" cy="130" r="4" fill={P.flowerPink} />
              </>
            )}

            {/* 候補6: 滝の上の小鳥 (264, 92) */}
            {!hasDiff('s2-bird') && (
              <g transform="translate(252, 84)">
                <rect x="4" y="4" width="14" height="10" fill={P.goldLight} stroke={P.ink} strokeWidth="1.5" />
                <rect x="18" y="6" width="5" height="4" fill={P.goldDark} />
                <rect x="12" y="6" width="2" height="2" fill={P.ink} />
              </g>
            )}

            {/* 候補10: 手前の宝箱 (74, 182) */}
            <rect x="52" y="166" width="44" height="32" fill={P.woodMid} stroke={P.ink} strokeWidth="2.5" />
            <rect x="52" y="178" width="44" height="5" fill={P.goldMid} />
            <rect
              x="69"
              y="175"
              width="10"
              height="12"
              fill={hasDiff('s2-chest') ? P.gemCyan : P.goldLight}
              stroke={P.ink}
              strokeWidth="1.5"
            />

            {/* 候補11: 草原のまほう水晶 (176, 192) */}
            <polygon
              points="176,174 186,192 176,208 166,192"
              fill={hasDiff('s2-crystal') ? P.flowerPink : P.gemCyan}
              stroke={P.ink}
              strokeWidth="2"
            />

            {/* 候補12: 滝つぼのきらめき (262, 186) */}
            {!hasDiff('s2-lilypad') && (
              <g transform="translate(250, 176)">
                <ellipse cx="12" cy="12" rx="14" ry="7" fill={P.cloverMid} stroke={P.ink} strokeWidth="1.5" />
                <circle cx="12" cy="9" r="4" fill={P.flowerPink} />
              </g>
            )}
          </>
        )}

        {stageIndex === 2 && (
          <>
            {/* ステージ3：ひみつの森の広場（12か所のランダム違い候補） */}
            <rect width="320" height="135" fill={P.skyLight} />
            <rect y="135" width="320" height="85" fill={P.grassBright} />

            {/* 候補1: 左上の雲 (52, 26) */}
            {!hasDiff('s3-cloud-left') && (
              <g fill={P.cloud}>
                <rect x="28" y="20" width="48" height="14" />
                <rect x="38" y="12" width="28" height="10" />
              </g>
            )}

            {/* 候補2: 空のキラキラ星 (164, 34) */}
            {!hasDiff('s3-star') && (
              <g transform="translate(152, 22)">
                <rect x="10" y="0" width="4" height="24" fill={P.goldMid} />
                <rect x="0" y="10" width="24" height="4" fill={P.goldMid} />
                <rect x="8" y="8" width="8" height="8" fill={P.white} />
              </g>
            )}

            {/* 大きな木 */}
            <rect x="58" y="108" width="26" height="60" fill={P.woodDark} stroke={P.ink} strokeWidth="2" />
            <rect x="24" y="48" width="94" height="66" fill={P.leafDark} stroke={P.ink} strokeWidth="2.5" />
            <rect x="34" y="40" width="74" height="54" fill={P.leafLight} />

            {/* 候補4: 木の上のりんごの色 (54, 70) */}
            <circle
              cx="54"
              cy="70"
              r="7.5"
              fill={hasDiff('s3-apple-top') ? P.goldLight : P.roofRed}
              stroke={P.ink}
              strokeWidth="1.5"
            />

            {/* 候補5: 木の右の赤いりんご (90, 92) */}
            {!hasDiff('s3-apple-low') && (
              <circle cx="90" cy="92" r="7.5" fill={P.roofRed} stroke={P.ink} strokeWidth="1.5" />
            )}

            {/* 候補6: 枝の上の青い小鳥 (128, 64) */}
            <rect x="116" y="72" width="24" height="5" fill={P.woodMid} />
            {!hasDiff('s3-owl') && (
              <g transform="translate(120, 56)">
                <rect x="2" y="2" width="14" height="14" fill={P.tunicBlue} stroke={P.ink} strokeWidth="1.5" />
                <rect x="16" y="6" width="4" height="4" fill={P.goldMid} />
                <rect x="10" y="5" width="2.5" height="2.5" fill={P.white} />
              </g>
            )}

            {/* 候補3: 右上のちょうちょ (258, 66) */}
            <g transform="translate(244, 54)">
              <rect x="12" y="6" width="4" height="14" fill={P.ink} />
              <rect
                x="2"
                y="4"
                width="10"
                height="10"
                fill={hasDiff('s3-butterfly') ? P.hairBlueLight : P.flowerPink}
              />
              <rect
                x="16"
                y="4"
                width="10"
                height="10"
                fill={hasDiff('s3-butterfly') ? P.hairBlueLight : P.flowerPink}
              />
              <rect x="4" y="14" width="8" height="7" fill={P.goldLight} />
              <rect x="16" y="14" width="8" height="7" fill={P.goldLight} />
            </g>

            {/* 候補8: 右の茂みの花 (276, 126) */}
            <rect x="252" y="114" width="50" height="28" rx="6" fill={P.leafDark} stroke={P.ink} strokeWidth="2" />
            <rect x="258" y="110" width="38" height="18" rx="4" fill={P.leafLight} />
            {!hasDiff('s3-bush-right') && (
              <>
                <circle cx="268" cy="124" r="4.5" fill={P.flowerYellow} />
                <circle cx="284" cy="122" r="4.5" fill={P.flowerYellow} />
              </>
            )}

            {/* 候補7: 木の看板の矢印 (160, 144) */}
            <rect x="155" y="156" width="10" height="32" fill={P.woodDark} />
            <rect x="130" y="128" width="60" height="32" fill={P.woodLight} stroke={P.ink} strokeWidth="2.5" />
            <polygon
              points={hasDiff('s3-sign-arrow') ? '174,144 148,136 148,152' : '146,144 172,136 172,152'}
              fill={P.cream}
            />

            {/* 候補9: 左下の切り株 (48, 178) */}
            <rect x="34" y="176" width="28" height="18" fill={P.woodMid} stroke={P.ink} strokeWidth="2" />
            <ellipse cx="48" cy="176" rx="14" ry="5" fill={P.pathLight} stroke={P.ink} strokeWidth="1.5" />
            {!hasDiff('s3-stump') && (
              <g transform="translate(42, 162)">
                <rect x="4" y="8" width="4" height="6" fill={P.cream} />
                <path d="M 0 9 C 0 2 12 2 12 9 Z" fill={P.roofRed} stroke={P.ink} strokeWidth="1.2" />
              </g>
            )}

            {/* 候補10: 中央下の花 (118, 190) */}
            <rect x="115" y="192" width="5" height="12" fill={P.grassDark} />
            <rect
              x="110"
              y="184"
              width="15"
              height="10"
              fill={hasDiff('s3-flower-mid') ? P.flowerYellow : P.flowerPink}
            />
            <rect x="115" y="187" width="5" height="4" fill={P.white} />

            {/* 候補11: 広場の金貨 (196, 192) */}
            {!hasDiff('s3-coin') && (
              <g transform="translate(186, 182)">
                <circle cx="10" cy="10" r="9" fill={P.goldMid} stroke={P.ink} strokeWidth="2" />
                <rect x="8.5" y="5" width="3" height="10" fill={P.goldLight} />
              </g>
            )}

            {/* 候補12: 右下のきのこ (262, 182) */}
            <rect x="256" y="186" width="12" height="16" fill={P.cream} stroke={P.ink} strokeWidth="2" />
            <path
              d="M 244 188 C 244 168 280 168 280 188 Z"
              fill={hasDiff('s3-mushroom') ? P.witchPurple : P.roofRed}
              stroke={P.ink}
              strokeWidth="2"
            />
            <circle cx="256" cy="179" r="3" fill={P.white} />
            <circle cx="268" cy="181" r="3" fill={P.white} />
          </>
        )}

        {/* 発見済みの赤丸マーカー＆ヒント点線 */}
        {activeSpots.map((spot) => {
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
  const [feedback, setFeedback] = useState<string>(
    '毎回ランダムで5か所が変化！2つの絵を見比べて違う場所をタップしてね！'
  );

  const stage = engineRef.current.getCurrentStage();
  const totalAllStagePatterns = SpotDifferenceEngine.getTotalPlatformPatterns();

  const handleStageSelect = (idx: number): void => {
    soundEngine.playClick();
    countedRef.current = false;
    const nextState = engineRef.current.selectStage(idx);
    setState(nextState);
    setFeedback(
      `${SPOT_STAGES[idx].title}（問題 ${nextState.patternCode}）に挑戦！5つの違いを見つけよう！`
    );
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
      setFeedback(
        `みつけた！「${res.spot.label}」（${res.state.foundIds.length}/${res.state.activeSpots.length}）`
      );
    } else if (res.result === 'clear') {
      soundEngine.playSuperWin();
      setFeedback(
        `ステージクリア！！全${res.state.activeSpots.length}か所をすべて見つけました！`
      );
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

  const handleNewRandomProblem = (): void => {
    soundEngine.playClick();
    countedRef.current = false;
    const nextState = engineRef.current.reset();
    setState(nextState);
    setFeedback(`新しいランダム問題（${nextState.patternCode}）を出題しました！5つの違いを探そう！`);
  };

  return (
    <div className="asobiba-card p-[var(--asobiba-space-md)] sm:p-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-md)]">
      {/* ステージ切り替え＆ランダム再出題バー */}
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
            onClick={handleNewRandomProblem}
            iconLeft={<Shuffle size={15} />}
          >
            別の問題にする
          </RetroButton>
        </div>
      </div>

      {/* 出題パターン情報＆進捗フィードバック */}
      <div className="p-[var(--asobiba-space-sm)] rounded-[var(--asobiba-radius-sm)] bg-[var(--asobiba-card-bg-tint)] border border-[var(--asobiba-card-border)] flex flex-col sm:flex-row items-center justify-between gap-[var(--asobiba-space-xs)]">
        <div className="text-center sm:text-left">
          <p className="font-extrabold text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-primary)]">
            {feedback}
          </p>
          <p className="text-[length:var(--asobiba-text-xs)] font-bold text-[var(--asobiba-text-muted)] tabular-nums">
            問題 {state.patternCode} · このステージ {state.totalPatterns}通り（全3ステージ計 {totalAllStagePatterns.toLocaleString()}通り）
          </p>
        </div>
        <span className="font-pixel tabular-nums text-[length:var(--asobiba-text-sm)] font-black text-[var(--asobiba-orange-bottom)] shrink-0">
          発見：{state.foundIds.length} / {state.activeSpots.length} · お手つき：{state.mistakes}
        </span>
      </div>

      {/* 2枚のイラスト比較ビュー */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--asobiba-space-md)]">
        <StageSceneCanvas
          stageIndex={state.stageIndex}
          variant="original"
          activeSpots={state.activeSpots}
          activeSpotIds={state.activeSpotIds}
          foundIds={state.foundIds}
          activeHintId={state.activeHintId}
          onInspect={handleInspect}
        />
        <StageSceneCanvas
          stageIndex={state.stageIndex}
          variant="modified"
          activeSpots={state.activeSpots}
          activeSpotIds={state.activeSpotIds}
          foundIds={state.foundIds}
          activeHintId={state.activeHintId}
          onInspect={handleInspect}
        />
      </div>

      {/* クリア時の次問題・次ステージ案内 */}
      {state.isStageClear && (
        <div className="space-y-[var(--asobiba-space-md)]">
          <div className="asobiba-animate-pop p-[var(--asobiba-space-md)] rounded-[var(--asobiba-radius-md)] bg-[var(--asobiba-cat-luck-start)] border-2 border-[var(--asobiba-cat-luck-border)] text-center space-y-[var(--asobiba-space-sm)]">
            <p className="font-black text-[length:var(--asobiba-text-lg)] text-[var(--asobiba-cat-luck-title)]">
              {stage.title}（問題 {state.patternCode}）クリアおめでとう！！
            </p>
            <div className="flex flex-wrap justify-center gap-[var(--asobiba-space-sm)]">
              <RetroButton variant="pink" size="md" onClick={handleNewRandomProblem}>
                同じステージで新しいランダム問題
              </RetroButton>
              {state.stageIndex < SPOT_STAGES.length - 1 && (
                <RetroButton
                  variant="orange"
                  size="md"
                  onClick={() => handleStageSelect(state.stageIndex + 1)}
                >
                  次のステージへ進む
                </RetroButton>
              )}
            </div>
          </div>

          <GameResultSharePanel
            payload={{
              gameId: GameId.SPOT_DIFFERENCE,
              gameTitle: '間違い探し',
              badgeLabel: 'STAGE CLEAR!',
              primaryLabel: 'クリアステージ',
              primaryResult: stage.title,
              stats: [
                { label: '問題コード', value: state.patternCode },
                { label: '発見数', value: `${state.foundIds.length} / ${state.activeSpots.length}` },
                { label: 'お手つき', value: `${state.mistakes}回` },
              ],
              comment:
                state.mistakes === 0
                  ? `${stage.title}（問題 ${state.patternCode}）をノーミスで完全クリア！`
                  : `${stage.title}（問題 ${state.patternCode}）の5つの違いをすべて見つけました！`,
              hashtags: ['間違い探し', '脳トレ'],
              accentColor: ASOBIBA_THEME.colors.ribbonGreenBottom,
            }}
          />
        </div>
      )}
    </div>
  );
};
