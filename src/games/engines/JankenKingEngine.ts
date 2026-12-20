/**
 * じゃんけん王（JANKEN KING）ゲームエンジン
 * コンピューターとの公平なランダムじゃんけんで連勝記録に挑戦するロジックを提供します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type JankenHand = 'rock' | 'scissors' | 'paper';
export type JankenOutcome = 'idle' | 'win' | 'draw' | 'lose';

export interface JankenRoundLog {
  readonly id: string;
  readonly playerHand: JankenHand;
  readonly cpuHand: JankenHand;
  readonly outcome: Exclude<JankenOutcome, 'idle'>;
}

export interface JankenKingState {
  readonly playerHand: JankenHand | null;
  readonly cpuHand: JankenHand | null;
  readonly outcome: JankenOutcome;
  readonly currentStreak: number;
  readonly lastRunStreak: number;
  readonly drawCount: number;
  readonly isGameOver: boolean;
  readonly message: string;
  readonly history: readonly JankenRoundLog[];
}

export const JANKEN_HANDS: readonly { readonly id: JankenHand; readonly label: string }[] = [
  { id: 'rock', label: 'グー' },
  { id: 'scissors', label: 'チョキ' },
  { id: 'paper', label: 'パー' },
];

export class JankenKingEngine extends BaseGameEngine<JankenKingState> {
  constructor() {
    super(JankenKingEngine.createInitialState());
  }

  private static createInitialState(): JankenKingState {
    return {
      playerHand: null,
      cpuHand: null,
      outcome: 'idle',
      currentStreak: 0,
      lastRunStreak: 0,
      drawCount: 0,
      isGameOver: false,
      message: 'グー・チョキ・パーから出す手を選んで勝負しよう！',
      history: [],
    };
  }

  /**
   * 3種類の手を完全に均等な確率（各1/3）でランダム抽選します。
   */
  private static pickFairCpuHand(): JankenHand {
    const idx = Math.floor(Math.random() * JANKEN_HANDS.length);
    return JANKEN_HANDS[idx].id;
  }

  private static judge(player: JankenHand, cpu: JankenHand): Exclude<JankenOutcome, 'idle'> {
    if (player === cpu) {
      return 'draw';
    }
    if (
      (player === 'rock' && cpu === 'scissors') ||
      (player === 'scissors' && cpu === 'paper') ||
      (player === 'paper' && cpu === 'rock')
    ) {
      return 'win';
    }
    return 'lose';
  }

  public playHand(playerHand: JankenHand): {
    state: JankenKingState;
    outcome: Exclude<JankenOutcome, 'idle'>;
    finalStreak: number;
  } {
    if (this.state.isGameOver) {
      this.state = JankenKingEngine.createInitialState();
    }

    const cpuHand = JankenKingEngine.pickFairCpuHand();
    const outcome = JankenKingEngine.judge(playerHand, cpuHand);

    const logEntry: JankenRoundLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      playerHand,
      cpuHand,
      outcome,
    };

    if (outcome === 'win') {
      const nextStreak = this.state.currentStreak + 1;
      this.state = {
        ...this.state,
        playerHand,
        cpuHand,
        outcome: 'win',
        currentStreak: nextStreak,
        lastRunStreak: nextStreak,
        isGameOver: false,
        message: `やったね！あなたの勝ち！（${nextStreak}連勝中！）`,
        history: [logEntry, ...this.state.history].slice(0, 8),
      };
      return { state: this.state, outcome, finalStreak: nextStreak };
    }

    if (outcome === 'draw') {
      this.state = {
        ...this.state,
        playerHand,
        cpuHand,
        outcome: 'draw',
        drawCount: this.state.drawCount + 1,
        isGameOver: false,
        message: 'あいこでしょ！連勝数はそのまま！もう一度手を選んでね！',
        history: [logEntry, ...this.state.history].slice(0, 8),
      };
      return { state: this.state, outcome, finalStreak: this.state.currentStreak };
    }

    // 敗北：連勝記録終了
    const finishedStreak = this.state.currentStreak;
    this.state = {
      ...this.state,
      playerHand,
      cpuHand,
      outcome: 'lose',
      currentStreak: 0,
      lastRunStreak: finishedStreak,
      isGameOver: true,
      message:
        finishedStreak > 0
          ? `ざんねん！負けちゃった… 今回の記録は ${finishedStreak} 連勝！`
          : 'ざんねん！負けちゃった… もう一回チャレンジしよう！',
      history: [logEntry, ...this.state.history].slice(0, 8),
    };
    return { state: this.state, outcome, finalStreak: finishedStreak };
  }

  public reset(): JankenKingState {
    this.state = JankenKingEngine.createInitialState();
    return this.state;
  }
}
