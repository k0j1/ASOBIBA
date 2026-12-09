/**
 * 間違い探し（SPOT THE DIFFERENCE）ゲームエンジン
 * 3つのドット絵ステージそれぞれに5か所の違いを定義し、座標判定・ヒント・クリア管理を行います。
 */

import { BaseGameEngine } from './BaseGameEngine';

export interface DifferenceSpot {
  readonly id: string;
  readonly label: string;
  /** SVG viewBox (0..320 x 0..220) 上の正規化座標 */
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

export interface SpotStageDefinition {
  readonly stageIndex: number;
  readonly title: string;
  readonly subtitle: string;
  readonly spots: readonly DifferenceSpot[];
}

export interface SpotDifferenceState {
  readonly stageIndex: number;
  readonly foundIds: readonly string[];
  readonly mistakes: number;
  readonly hintsUsed: number;
  readonly activeHintId: string | null;
  readonly isStageClear: boolean;
}

export const SPOT_STAGES: readonly SpotStageDefinition[] = [
  {
    stageIndex: 0,
    title: 'ステージ1：あそびばの草原ハウス',
    subtitle: '赤い屋根のおうちと草原に隠れた5つの違いを見つけよう！',
    spots: [
      { id: 's1-cloud', label: '右上の雲のかたち', x: 264, y: 42, radius: 26 },
      { id: 's1-chimney', label: '煙突からのけむり', x: 185, y: 58, radius: 24 },
      { id: 's1-window', label: '2階の丸まどの色', x: 148, y: 112, radius: 24 },
      { id: 's1-flower', label: '左下のピンクの花', x: 52, y: 188, radius: 26 },
      { id: 's1-cat', label: '庭のねこちゃん', x: 254, y: 176, radius: 26 },
    ],
  },
  {
    stageIndex: 1,
    title: 'ステージ2：まほうのお城と滝',
    subtitle: 'お城の塔とキラキラ夜空（昼空）の違いを5つ探そう！',
    spots: [
      { id: 's2-flag', label: '中央の塔の旗の色', x: 160, y: 36, radius: 24 },
      { id: 's2-sun', label: '左上の太陽のきらめき', x: 52, y: 44, radius: 26 },
      { id: 's2-gate', label: 'お城の門のアーチ', x: 160, y: 140, radius: 24 },
      { id: 's2-bird', label: '滝の上の小鳥', x: 266, y: 92, radius: 24 },
      { id: 's2-chest', label: '手前の宝箱の宝石', x: 74, y: 182, radius: 26 },
    ],
  },
  {
    stageIndex: 2,
    title: 'ステージ3：ひみつの森の広場',
    subtitle: '木々のあいだに隠れた5つのいたずらを見つけ出そう！',
    spots: [
      { id: 's3-apple', label: '大きな木の赤いりんご', x: 70, y: 84, radius: 26 },
      { id: 's3-star', label: '空のキラキラ星', x: 164, y: 38, radius: 24 },
      { id: 's3-sign', label: '木の看板の矢印', x: 160, y: 146, radius: 26 },
      { id: 's3-mushroom', label: '右下の赤きのこ', x: 262, y: 184, radius: 26 },
      { id: 's3-butterfly', label: '右上のちょうちょ', x: 256, y: 74, radius: 24 },
    ],
  },
];

export class SpotDifferenceEngine extends BaseGameEngine<SpotDifferenceState> {
  constructor(stageIndex: number = 0) {
    super(SpotDifferenceEngine.createStageState(stageIndex));
  }

  private static createStageState(stageIndex: number): SpotDifferenceState {
    const safeIdx = Math.max(0, Math.min(SPOT_STAGES.length - 1, stageIndex));
    return {
      stageIndex: safeIdx,
      foundIds: [],
      mistakes: 0,
      hintsUsed: 0,
      activeHintId: null,
      isStageClear: false,
    };
  }

  public getCurrentStage(): SpotStageDefinition {
    return SPOT_STAGES[this.state.stageIndex] ?? SPOT_STAGES[0];
  }

  public selectStage(stageIndex: number): SpotDifferenceState {
    this.state = SpotDifferenceEngine.createStageState(stageIndex);
    return this.state;
  }

  /**
   * クリックされた SVG 座標 (x, y) が未発見の違いスポットにヒットするか判定します。
   */
  public inspectPoint(x: number, y: number): {
    result: 'found' | 'already' | 'miss' | 'clear';
    spot?: DifferenceSpot;
    state: SpotDifferenceState;
  } {
    if (this.state.isStageClear) {
      return { result: 'already', state: this.state };
    }

    const stage = this.getCurrentStage();
    for (const spot of stage.spots) {
      const dx = x - spot.x;
      const dy = y - spot.y;
      if (Math.hypot(dx, dy) <= spot.radius) {
        if (this.state.foundIds.includes(spot.id)) {
          return { result: 'already', spot, state: this.state };
        }
        const nextFound = [...this.state.foundIds, spot.id];
        const isStageClear = nextFound.length >= stage.spots.length;
        this.state = {
          ...this.state,
          foundIds: nextFound,
          activeHintId: this.state.activeHintId === spot.id ? null : this.state.activeHintId,
          isStageClear,
        };
        return {
          result: isStageClear ? 'clear' : 'found',
          spot,
          state: this.state,
        };
      }
    }

    this.state = {
      ...this.state,
      mistakes: this.state.mistakes + 1,
    };
    return { result: 'miss', state: this.state };
  }

  public revealHint(): { spot: DifferenceSpot | null; state: SpotDifferenceState } {
    const stage = this.getCurrentStage();
    const remaining = stage.spots.find((s) => !this.state.foundIds.includes(s.id));
    if (!remaining) {
      return { spot: null, state: this.state };
    }
    this.state = {
      ...this.state,
      hintsUsed: this.state.hintsUsed + 1,
      activeHintId: remaining.id,
    };
    return { spot: remaining, state: this.state };
  }

  public reset(): SpotDifferenceState {
    this.state = SpotDifferenceEngine.createStageState(this.state.stageIndex);
    return this.state;
  }
}
