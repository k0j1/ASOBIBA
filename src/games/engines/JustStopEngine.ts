/**
 * ジャストストップ（JUST STOP）ゲームエンジン
 * 横長ゲージ上を往復するマーカーを全5回チャレンジで中央にピタッと止めるタイミングゲームロジックです。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type StopJudgment = 'PERFECT' | 'GREAT' | 'GOOD' | 'MISS';
export type JustStopPhase = 'IDLE' | 'MOVING' | 'ROUND_RESULT' | 'FINISHED';

export interface StopRoundRecord {
  readonly round: number;
  readonly speedLabel: string;
  readonly stoppedPosition: number; // 0..100
  readonly distanceFromCenter: number; // 0..50
  readonly judgment: StopJudgment;
  readonly points: number;
}

export interface JustStopState {
  readonly phase: JustStopPhase;
  readonly currentRound: number; // 1..5
  readonly totalRounds: number;
  readonly markerPosition: number; // 0..100
  readonly direction: 1 | -1;
  readonly currentSpeed: number; // % / 秒
  readonly currentSpeedLabel: string;
  readonly totalScore: number;
  readonly lastRecord: StopRoundRecord | null;
  readonly history: readonly StopRoundRecord[];
  readonly counts: Readonly<Record<StopJudgment, number>>;
}

/** 全5回の速度段階（段階的にスピードが変化して手応えのある構成） */
const ROUND_SPEED_PROFILES: readonly { readonly speed: number; readonly label: string }[] = [
  { speed: 78, label: 'スピード Lv.1（ふつう）' },
  { speed: 108, label: 'スピード Lv.2（やや速い）' },
  { speed: 138, label: 'スピード Lv.3（速い）' },
  { speed: 168, label: 'スピード Lv.4（ハイスピード）' },
  { speed: 205, label: 'スピード Lv.5（超高速！）' },
];

/** 中央（50.0）からの距離しきい値（ゲージ描画と完全一致） */
export const JUST_STOP_THRESHOLDS = {
  perfect: 4.5,
  great: 12.0,
  good: 22.0,
} as const;

export class JustStopEngine extends BaseGameEngine<JustStopState> {
  public static readonly MAX_ROUNDS = 5;

  constructor() {
    super(JustStopEngine.createInitialState());
  }

  private static createInitialState(): JustStopState {
    return {
      phase: 'IDLE',
      currentRound: 1,
      totalRounds: JustStopEngine.MAX_ROUNDS,
      markerPosition: 50,
      direction: 1,
      currentSpeed: ROUND_SPEED_PROFILES[0].speed,
      currentSpeedLabel: ROUND_SPEED_PROFILES[0].label,
      totalScore: 0,
      lastRecord: null,
      history: [],
      counts: {
        PERFECT: 0,
        GREAT: 0,
        GOOD: 0,
        MISS: 0,
      },
    };
  }

  public startGame(): JustStopState {
    const firstProfile = ROUND_SPEED_PROFILES[0];
    this.state = {
      ...JustStopEngine.createInitialState(),
      phase: 'MOVING',
      currentRound: 1,
      markerPosition: Math.random() < 0.5 ? 6 : 94,
      direction: 1,
      currentSpeed: firstProfile.speed,
      currentSpeedLabel: firstProfile.label,
    };
    return this.state;
  }

  /**
   * マーカーを滑らかに左右往復させます。
   */
  public step(dtSec: number): JustStopState {
    if (this.state.phase !== 'MOVING') {
      return this.state;
    }
    const dt = Math.min(0.05, Math.max(0, dtSec));
    let pos = this.state.markerPosition + this.state.direction * this.state.currentSpeed * dt;
    let dir: 1 | -1 = this.state.direction;

    if (pos >= 100) {
      pos = 100 - (pos - 100);
      dir = -1;
    } else if (pos <= 0) {
      pos = -pos;
      dir = 1;
    }
    pos = Math.max(0, Math.min(100, pos));

    this.state = {
      ...this.state,
      markerPosition: pos,
      direction: dir,
    };
    return this.state;
  }

  /**
   * 現在のマーカー位置を正確に判定して停止させます。
   */
  public stopMarker(): { state: JustStopState; record: StopRoundRecord | null; finished: boolean } {
    if (this.state.phase !== 'MOVING') {
      return { state: this.state, record: null, finished: false };
    }

    const pos = this.state.markerPosition;
    const distance = Math.abs(pos - 50);

    let judgment: StopJudgment = 'MISS';
    let points = 0;

    if (distance <= JUST_STOP_THRESHOLDS.perfect) {
      judgment = 'PERFECT';
      points = 100;
    } else if (distance <= JUST_STOP_THRESHOLDS.great) {
      judgment = 'GREAT';
      points = 70;
    } else if (distance <= JUST_STOP_THRESHOLDS.good) {
      judgment = 'GOOD';
      points = 40;
    }

    const record: StopRoundRecord = {
      round: this.state.currentRound,
      speedLabel: this.state.currentSpeedLabel,
      stoppedPosition: Number(pos.toFixed(1)),
      distanceFromCenter: Number(distance.toFixed(1)),
      judgment,
      points,
    };

    const nextCounts: Record<StopJudgment, number> = {
      ...this.state.counts,
      [judgment]: this.state.counts[judgment] + 1,
    };

    const nextTotalScore = this.state.totalScore + points;
    const isFinalRound = this.state.currentRound >= this.state.totalRounds;

    this.state = {
      ...this.state,
      phase: isFinalRound ? 'FINISHED' : 'ROUND_RESULT',
      totalScore: nextTotalScore,
      lastRecord: record,
      history: [...this.state.history, record],
      counts: nextCounts,
    };

    return { state: this.state, record, finished: isFinalRound };
  }

  /**
   * 次の挑戦ラウンドへ進みます。
   */
  public nextRound(): JustStopState {
    if (this.state.phase !== 'ROUND_RESULT') {
      return this.state;
    }
    const nextRoundNum = this.state.currentRound + 1;
    const profile =
      ROUND_SPEED_PROFILES[Math.min(ROUND_SPEED_PROFILES.length - 1, nextRoundNum - 1)];
    const startLeft = nextRoundNum % 2 === 1;

    this.state = {
      ...this.state,
      phase: 'MOVING',
      currentRound: nextRoundNum,
      markerPosition: startLeft ? 5 : 95,
      direction: startLeft ? 1 : -1,
      currentSpeed: profile.speed,
      currentSpeedLabel: profile.label,
    };
    return this.state;
  }

  public reset(): JustStopState {
    this.state = JustStopEngine.createInitialState();
    return this.state;
  }
}
