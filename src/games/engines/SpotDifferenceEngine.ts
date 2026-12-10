/**
 * 間違い探し（SPOT THE DIFFERENCE）ゲームエンジン
 * 3つのドット絵ステージそれぞれに12か所の候補スポットを定義し、
 * プレイごとにランダムで5か所を抽選します（1ステージあたり 12C5 = 792通り、全3ステージ計 2,376通り）。
 * 座標判定・重複回避シャッフル・ヒント・クリア管理を行います。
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
  /** 1ステージ内でランダム選出の対象となる候補スポット一覧（12か所） */
  readonly candidateSpots: readonly DifferenceSpot[];
}

export interface SpotDifferenceState {
  readonly stageIndex: number;
  /** 今回の問題でランダム選出された5か所の違いスポット */
  readonly activeSpots: readonly DifferenceSpot[];
  /** 今回の問題で選出されたスポットID集合（描画判定の高速化用） */
  readonly activeSpotIds: readonly string[];
  /** 今回の問題パターン識別子（UI表示・連続重複防止用） */
  readonly patternCode: string;
  /** このステージで生成可能な総パターン数（nCk） */
  readonly totalPatterns: number;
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
    candidateSpots: [
      { id: 's1-left-cloud', label: '左上の雲のかたち', x: 56, y: 30, radius: 24 },
      { id: 's1-sky-star', label: '空のキラキラ星', x: 148, y: 26, radius: 22 },
      { id: 's1-right-cloud', label: '右上の雲のかたち', x: 264, y: 38, radius: 24 },
      { id: 's1-chimney', label: '煙突からのけむり', x: 188, y: 56, radius: 22 },
      { id: 's1-tree-fruit', label: '左の木の赤い実', x: 41, y: 108, radius: 22 },
      { id: 's1-round-window', label: '2階の丸まどの色', x: 148, y: 114, radius: 20 },
      { id: 's1-left-window', label: '1階の左まどの明かり', x: 115, y: 145, radius: 19 },
      { id: 's1-right-window', label: '1階の右まどの色', x: 181, y: 145, radius: 19 },
      { id: 's1-mailbox', label: '家の横の郵便ポスト', x: 226, y: 144, radius: 20 },
      { id: 's1-flower-left', label: '左下の花の色', x: 52, y: 188, radius: 22 },
      { id: 's1-stone-path', label: '玄関前の飛び石', x: 148, y: 196, radius: 22 },
      { id: 's1-cat', label: '庭のねこちゃん', x: 268, y: 180, radius: 24 },
    ],
  },
  {
    stageIndex: 1,
    title: 'ステージ2：まほうのお城と滝',
    subtitle: 'お城の塔と滝の風景に隠れた5つの違いを探そう！',
    candidateSpots: [
      { id: 's2-sun', label: '左上の太陽の大きさ', x: 48, y: 40, radius: 24 },
      { id: 's2-flag-center', label: '中央の塔の旗の色', x: 166, y: 22, radius: 22 },
      { id: 's2-cloud-right', label: '右上の白い雲', x: 266, y: 36, radius: 24 },
      { id: 's2-tower-left', label: '左の塔の屋根の色', x: 127, y: 56, radius: 20 },
      { id: 's2-tower-right', label: '右の塔の屋根の色', x: 193, y: 56, radius: 20 },
      { id: 's2-bird', label: '滝の上の小鳥', x: 264, y: 92, radius: 22 },
      { id: 's2-bush-left', label: '左の茂みの花', x: 42, y: 128, radius: 22 },
      { id: 's2-castle-win', label: 'お城の左まどの光', x: 124, y: 118, radius: 20 },
      { id: 's2-gate', label: 'お城の門の色', x: 160, y: 140, radius: 20 },
      { id: 's2-chest', label: '手前の宝箱の宝石', x: 74, y: 182, radius: 24 },
      { id: 's2-crystal', label: '草原のまほう水晶', x: 176, y: 192, radius: 22 },
      { id: 's2-lilypad', label: '滝つぼのきらめき', x: 262, y: 186, radius: 24 },
    ],
  },
  {
    stageIndex: 2,
    title: 'ステージ3：ひみつの森の広場',
    subtitle: '木々のあいだに隠れた5つのいたずらを見つけ出そう！',
    candidateSpots: [
      { id: 's3-cloud-left', label: '左上の白い雲', x: 52, y: 26, radius: 22 },
      { id: 's3-star', label: '空のキラキラ星', x: 164, y: 34, radius: 22 },
      { id: 's3-butterfly', label: '右上のちょうちょの色', x: 258, y: 66, radius: 22 },
      { id: 's3-apple-top', label: '木の上のりんごの色', x: 54, y: 70, radius: 20 },
      { id: 's3-apple-low', label: '木の右の赤いりんご', x: 90, y: 92, radius: 20 },
      { id: 's3-owl', label: '枝の上の青い小鳥', x: 128, y: 64, radius: 20 },
      { id: 's3-sign-arrow', label: '木の看板の矢印', x: 160, y: 144, radius: 22 },
      { id: 's3-bush-right', label: '右の茂みの黄色い花', x: 276, y: 126, radius: 22 },
      { id: 's3-stump', label: '左下の切り株のきのこ', x: 48, y: 178, radius: 24 },
      { id: 's3-flower-mid', label: '中央下の花の色', x: 118, y: 190, radius: 22 },
      { id: 's3-coin', label: '広場のきらめく金貨', x: 196, y: 192, radius: 22 },
      { id: 's3-mushroom', label: '右下のきのこの色', x: 262, y: 182, radius: 24 },
    ],
  },
];

export class SpotDifferenceEngine extends BaseGameEngine<SpotDifferenceState> {
  /** 1問あたりに出題する間違いの数 */
  public static readonly DIFFERENCES_PER_ROUND = 5;

  private lastPatternByStage: Record<number, string> = {};

  constructor(stageIndex: number = 0) {
    super(SpotDifferenceEngine.createStageState(stageIndex));
    this.lastPatternByStage[this.state.stageIndex] = this.state.patternCode;
  }

  /**
   * 組み合わせ総数 nCk を計算します（例：12C5 = 792通り）。
   */
  public static calculateCombinationCount(n: number, k: number): number {
    if (k < 0 || n < 0 || k > n) return 0;
    const m = Math.min(k, n - k);
    let result = 1;
    for (let i = 1; i <= m; i++) {
      result = (result * (n - m + i)) / i;
    }
    return Math.round(result);
  }

  /**
   * 全ステージ合計の出題可能パターン数を返します。
   */
  public static getTotalPlatformPatterns(): number {
    return SPOT_STAGES.reduce(
      (sum, stage) =>
        sum +
        SpotDifferenceEngine.calculateCombinationCount(
          stage.candidateSpots.length,
          Math.min(SpotDifferenceEngine.DIFFERENCES_PER_ROUND, stage.candidateSpots.length)
        ),
      0
    );
  }

  /**
   * Fisher-Yates シャッフルで候補スポットからランダムに指定数を選出します。
   * 直前とまったく同じ組み合わせが連続しないように再抽選ガードを備えています。
   */
  private static pickRandomSpots(
    candidates: readonly DifferenceSpot[],
    count: number,
    previousSignature?: string
  ): { spots: DifferenceSpot[]; signature: string } {
    const safeCount = Math.max(1, Math.min(count, candidates.length));
    let selected: DifferenceSpot[] = [];
    let signature = '';

    for (let attempt = 0; attempt < 8; attempt++) {
      const pool = [...candidates];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pool[i];
        pool[i] = pool[j];
        pool[j] = tmp;
      }
      selected = pool.slice(0, safeCount);
      signature = selected
        .map((s) => s.id)
        .sort()
        .join('|');
      if (!previousSignature || signature !== previousSignature) {
        break;
      }
    }

    return { spots: selected, signature };
  }

  /**
   * 組み合わせの識別子から人間が読みやすい短い問題番号（#001〜#792相当のハッシュ）を生成します。
   */
  private static formatPatternCode(signature: string, totalPatterns: number): string {
    let hash = 0;
    for (let i = 0; i < signature.length; i++) {
      hash = (hash * 31 + signature.charCodeAt(i)) % Math.max(1, totalPatterns);
    }
    const num = (Math.abs(hash) % Math.max(1, totalPatterns)) + 1;
    return `#${String(num).padStart(3, '0')}`;
  }

  private static createStageState(
    stageIndex: number,
    previousSignature?: string
  ): SpotDifferenceState {
    const safeIdx = Math.max(0, Math.min(SPOT_STAGES.length - 1, stageIndex));
    const stage = SPOT_STAGES[safeIdx] ?? SPOT_STAGES[0];
    const targetCount = Math.min(
      SpotDifferenceEngine.DIFFERENCES_PER_ROUND,
      stage.candidateSpots.length
    );
    const totalPatterns = SpotDifferenceEngine.calculateCombinationCount(
      stage.candidateSpots.length,
      targetCount
    );
    const { spots, signature } = SpotDifferenceEngine.pickRandomSpots(
      stage.candidateSpots,
      targetCount,
      previousSignature
    );

    return {
      stageIndex: safeIdx,
      activeSpots: spots,
      activeSpotIds: spots.map((s) => s.id),
      patternCode: SpotDifferenceEngine.formatPatternCode(signature, totalPatterns),
      totalPatterns,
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
    const safeIdx = Math.max(0, Math.min(SPOT_STAGES.length - 1, stageIndex));
    const prevSig = this.lastPatternByStage[safeIdx];
    const nextState = SpotDifferenceEngine.createStageState(safeIdx, prevSig);
    this.lastPatternByStage[safeIdx] = nextState.activeSpotIds.slice().sort().join('|');
    this.state = nextState;
    return this.state;
  }

  /**
   * クリックされた SVG 座標 (x, y) が今回ランダム選出された未発見の違いスポットにヒットするか判定します。
   */
  public inspectPoint(x: number, y: number): {
    result: 'found' | 'already' | 'miss' | 'clear';
    spot?: DifferenceSpot;
    state: SpotDifferenceState;
  } {
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return { result: 'miss', state: this.state };
    }
    if (this.state.isStageClear) {
      return { result: 'already', state: this.state };
    }

    // 範囲内の候補から最も距離が近いスポットを優先判定
    let matchedSpot: DifferenceSpot | null = null;
    let bestDist = Infinity;

    for (const spot of this.state.activeSpots) {
      const dist = Math.hypot(x - spot.x, y - spot.y);
      if (dist <= spot.radius && dist < bestDist) {
        bestDist = dist;
        matchedSpot = spot;
      }
    }

    if (matchedSpot) {
      if (this.state.foundIds.includes(matchedSpot.id)) {
        return { result: 'already', spot: matchedSpot, state: this.state };
      }
      const nextFound = [...this.state.foundIds, matchedSpot.id];
      const isStageClear = nextFound.length >= this.state.activeSpots.length;
      this.state = {
        ...this.state,
        foundIds: nextFound,
        activeHintId: this.state.activeHintId === matchedSpot.id ? null : this.state.activeHintId,
        isStageClear,
      };
      return {
        result: isStageClear ? 'clear' : 'found',
        spot: matchedSpot,
        state: this.state,
      };
    }

    this.state = {
      ...this.state,
      mistakes: this.state.mistakes + 1,
    };
    return { result: 'miss', state: this.state };
  }

  public revealHint(): { spot: DifferenceSpot | null; state: SpotDifferenceState } {
    const remaining = this.state.activeSpots.find((s) => !this.state.foundIds.includes(s.id));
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

  /**
   * 同じステージで新しいランダム配置（前回と別の組み合わせ）の問題を再生成します。
   */
  public reset(): SpotDifferenceState {
    const currentIdx = this.state.stageIndex;
    const prevSig = this.state.activeSpotIds.slice().sort().join('|');
    const nextState = SpotDifferenceEngine.createStageState(currentIdx, prevSig);
    this.lastPatternByStage[currentIdx] = nextState.activeSpotIds.slice().sort().join('|');
    this.state = nextState;
    return this.state;
  }
}
