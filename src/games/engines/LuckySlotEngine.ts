/**
 * ラッキースロット（LUCKY SLOT）ゲームエンジン
 * 3リールの10回チャレンジ式スロット。純粋なポイント獲得型ミニゲームとして
 * 大当たり（100pt）・当たり（70pt）・小当たり（50pt）・ちょい当たり（20pt）・はずれ（0pt）を判定します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type SlotSymbolId = 'star' | 'coin' | 'cherry' | 'clover' | 'gem' | 'heart';
export type SlotRewardTier = 'jackpot' | 'hit' | 'small-hit' | 'mini-hit' | 'miss';

export interface SlotSpinOutcome {
  readonly spinNumber: number;
  readonly reels: readonly [SlotSymbolId, SlotSymbolId, SlotSymbolId];
  readonly tier: SlotRewardTier;
  readonly label: string;
  readonly points: number;
}

export interface LuckySlotState {
  readonly spinsUsed: number;
  readonly maxSpins: number;
  readonly totalPoints: number;
  readonly hitCount: number;
  readonly currentReels: readonly [SlotSymbolId, SlotSymbolId, SlotSymbolId];
  readonly lastOutcome: SlotSpinOutcome | null;
  readonly history: readonly SlotSpinOutcome[];
  readonly isFinished: boolean;
}

/**
 * 各リールの抽選候補（3つ揃う絵柄は仕様通り 星・コイン・チェリー の3種に限定しつつ、
 * リールごとのハズレ絵柄を混ぜることで「2つ揃い」と「はずれ」の自然なバランスを実現）
 */
const REEL_TABLES: readonly [
  readonly SlotSymbolId[],
  readonly SlotSymbolId[],
  readonly SlotSymbolId[]
] = [
  ['star', 'coin', 'coin', 'cherry', 'cherry', 'clover'],
  ['star', 'coin', 'coin', 'cherry', 'cherry', 'gem'],
  ['star', 'coin', 'coin', 'cherry', 'cherry', 'heart'],
];

export class LuckySlotEngine extends BaseGameEngine<LuckySlotState> {
  public static readonly MAX_SPINS = 10;

  constructor() {
    super(LuckySlotEngine.createInitialState());
  }

  private static createInitialState(): LuckySlotState {
    return {
      spinsUsed: 0,
      maxSpins: LuckySlotEngine.MAX_SPINS,
      totalPoints: 0,
      hitCount: 0,
      currentReels: ['star', 'coin', 'cherry'],
      lastOutcome: null,
      history: [],
      isFinished: false,
    };
  }

  private static pickReelSymbol(reelIndex: 0 | 1 | 2): SlotSymbolId {
    const table = REEL_TABLES[reelIndex];
    return table[Math.floor(Math.random() * table.length)];
  }

  /**
   * 3リールの最終出目を抽選し、仕様に完全準拠した役とポイントを計算します。
   */
  public drawNextSpin(): SlotSpinOutcome {
    const r0 = LuckySlotEngine.pickReelSymbol(0);
    const r1 = LuckySlotEngine.pickReelSymbol(1);
    const r2 = LuckySlotEngine.pickReelSymbol(2);
    const reels: readonly [SlotSymbolId, SlotSymbolId, SlotSymbolId] = [r0, r1, r2];

    let tier: SlotRewardTier = 'miss';
    let label = 'はずれ';
    let points = 0;

    if (r0 === r1 && r1 === r2) {
      if (r0 === 'star') {
        tier = 'jackpot';
        label = '大当たり！！（星×3）';
        points = 100;
      } else if (r0 === 'coin') {
        tier = 'hit';
        label = '当たり！（コイン×3）';
        points = 70;
      } else if (r0 === 'cherry') {
        tier = 'small-hit';
        label = '小当たり！（チェリー×3）';
        points = 50;
      }
    } else if (r0 === r1 || r1 === r2 || r0 === r2) {
      tier = 'mini-hit';
      label = 'ちょい当たり！（同じ絵柄×2）';
      points = 20;
    }

    return {
      spinNumber: this.state.spinsUsed + 1,
      reels,
      tier,
      label,
      points,
    };
  }

  /**
   * リール停止アニメーション完了後に抽選結果を状態へ確定反映します。
   */
  public commitSpin(outcome: SlotSpinOutcome): LuckySlotState {
    const nextSpins = Math.min(this.state.maxSpins, this.state.spinsUsed + 1);
    const isHit = outcome.points > 0;
    const isFinished = nextSpins >= this.state.maxSpins;

    this.state = {
      ...this.state,
      spinsUsed: nextSpins,
      totalPoints: this.state.totalPoints + outcome.points,
      hitCount: this.state.hitCount + (isHit ? 1 : 0),
      currentReels: outcome.reels,
      lastOutcome: outcome,
      history: [outcome, ...this.state.history],
      isFinished,
    };
    return this.state;
  }

  public reset(): LuckySlotState {
    this.state = LuckySlotEngine.createInitialState();
    return this.state;
  }
}
