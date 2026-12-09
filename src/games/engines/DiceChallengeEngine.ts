/**
 * サイコロチャレンジ（DICE CHALLENGE）ゲームエンジン
 * 2つのサイコロの出目合計を予想し、的中連勝でスコアを伸ばす運試しロジックを提供します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type DicePredictionId = 'high' | 'low' | 'even' | 'odd' | 'seven';

export interface DicePredictionOption {
  readonly id: DicePredictionId;
  readonly label: string;
  readonly conditionText: string;
  readonly basePoints: number;
}

export interface DiceRollRecord {
  readonly id: string;
  readonly dieA: number;
  readonly dieB: number;
  readonly sum: number;
  readonly prediction: DicePredictionId;
  readonly won: boolean;
  readonly pointsEarned: number;
}

export interface DiceChallengeState {
  readonly dieA: number;
  readonly dieB: number;
  readonly selectedPrediction: DicePredictionId;
  readonly score: number;
  readonly streak: number;
  readonly maxStreak: number;
  readonly lastOutcome: 'idle' | 'win' | 'lose';
  readonly lastMessage: string;
  readonly history: readonly DiceRollRecord[];
}

export const DICE_PREDICTION_OPTIONS: readonly DicePredictionOption[] = [
  { id: 'high', label: '8以上（ハイ）', conditionText: '合計 8〜12', basePoints: 100 },
  { id: 'low', label: '6以下（ロー）', conditionText: '合計 2〜6', basePoints: 100 },
  { id: 'even', label: 'ぐうすう', conditionText: '合計が偶数', basePoints: 80 },
  { id: 'odd', label: 'きすう', conditionText: '合計が奇数', basePoints: 80 },
  { id: 'seven', label: 'ラッキー7！', conditionText: '合計 ぴったり7', basePoints: 350 },
];

export class DiceChallengeEngine extends BaseGameEngine<DiceChallengeState> {
  constructor() {
    super(DiceChallengeEngine.createInitialState());
  }

  private static createInitialState(): DiceChallengeState {
    return {
      dieA: 5,
      dieB: 2,
      selectedPrediction: 'high',
      score: 0,
      streak: 0,
      maxStreak: 0,
      lastOutcome: 'idle',
      lastMessage: '出目を予想して「サイコロを振る」を押してね！',
      history: [],
    };
  }

  public selectPrediction(prediction: DicePredictionId): DiceChallengeState {
    this.state = {
      ...this.state,
      selectedPrediction: prediction,
    };
    return this.state;
  }

  private evaluatePrediction(prediction: DicePredictionId, sum: number): boolean {
    switch (prediction) {
      case 'high':
        return sum >= 8;
      case 'low':
        return sum <= 6;
      case 'even':
        return sum % 2 === 0;
      case 'odd':
        return sum % 2 === 1;
      case 'seven':
        return sum === 7;
      default:
        return false;
    }
  }

  public roll(): { won: boolean; isLuckySeven: boolean; state: DiceChallengeState } {
    const dieA = Math.floor(Math.random() * 6) + 1;
    const dieB = Math.floor(Math.random() * 6) + 1;
    const sum = dieA + dieB;
    const option =
      DICE_PREDICTION_OPTIONS.find((opt) => opt.id === this.state.selectedPrediction) ??
      DICE_PREDICTION_OPTIONS[0];
    const won = this.evaluatePrediction(option.id, sum);

    let nextStreak = 0;
    let pointsEarned = 0;
    let lastMessage = '';

    if (won) {
      nextStreak = this.state.streak + 1;
      const multiplier = Math.min(4, 1 + (nextStreak - 1) * 0.5);
      pointsEarned = Math.round(option.basePoints * multiplier);
      lastMessage =
        option.id === 'seven'
          ? `大当たり！！ぴったり7で +${pointsEarned}点（${nextStreak}連勝！）`
          : `的中！合計${sum}で +${pointsEarned}点（${nextStreak}連勝！）`;
    } else {
      nextStreak = 0;
      pointsEarned = 0;
      lastMessage = `おしい！出目の合計は「${sum}」でした。もう一回チャレンジ！`;
    }

    const record: DiceRollRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dieA,
      dieB,
      sum,
      prediction: option.id,
      won,
      pointsEarned,
    };

    this.state = {
      ...this.state,
      dieA,
      dieB,
      score: this.state.score + pointsEarned,
      streak: nextStreak,
      maxStreak: Math.max(this.state.maxStreak, nextStreak),
      lastOutcome: won ? 'win' : 'lose',
      lastMessage,
      history: [record, ...this.state.history].slice(0, 6),
    };

    return {
      won,
      isLuckySeven: won && option.id === 'seven',
      state: this.state,
    };
  }

  public reset(): DiceChallengeState {
    this.state = DiceChallengeEngine.createInitialState();
    return this.state;
  }
}
