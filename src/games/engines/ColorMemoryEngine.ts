/**
 * カラー記憶ゲーム（COLOR MEMORY）ゲームエンジン
 * 4色（赤・青・緑・黄色）の光る順番を記憶して同じ順に入力する脳トレ・記憶力ロジックを提供します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type ColorPadId = 'red' | 'blue' | 'green' | 'yellow';
export type ColorMemoryPhase = 'IDLE' | 'SHOWING' | 'INPUT' | 'STAGE_CLEAR' | 'GAME_OVER';

export interface ColorPadDefinition {
  readonly id: ColorPadId;
  readonly index: number;
  readonly label: string;
  readonly symbol: string;
  readonly shortcutKey: string;
}

export const COLOR_PADS: readonly ColorPadDefinition[] = [
  { id: 'red', index: 0, label: 'あか', symbol: '★', shortcutKey: '1' },
  { id: 'blue', index: 1, label: 'あお', symbol: '◆', shortcutKey: '2' },
  { id: 'green', index: 2, label: 'みどり', symbol: '●', shortcutKey: '3' },
  { id: 'yellow', index: 3, label: 'きいろ', symbol: '▲', shortcutKey: '4' },
];

export interface ColorMemoryState {
  readonly phase: ColorMemoryPhase;
  readonly stage: number;
  readonly clearedStages: number;
  readonly sequence: readonly ColorPadId[];
  readonly inputIndex: number;
  readonly wrongPad: ColorPadId | null;
  readonly expectedPad: ColorPadId | null;
  readonly statusMessage: string;
}

export class ColorMemoryEngine extends BaseGameEngine<ColorMemoryState> {
  constructor() {
    super(ColorMemoryEngine.createInitialState());
  }

  private static createInitialState(): ColorMemoryState {
    return {
      phase: 'IDLE',
      stage: 0,
      clearedStages: 0,
      sequence: [],
      inputIndex: 0,
      wrongPad: null,
      expectedPad: null,
      statusMessage: '「スタート」を押すと色が光ります。光った順番を覚えよう！',
    };
  }

  private static randomPad(): ColorPadId {
    const idx = Math.floor(Math.random() * COLOR_PADS.length);
    return COLOR_PADS[idx].id;
  }

  /**
   * ステージが上がるごとに点灯時間と間隔を短縮して難易度を段階的に上げます。
   */
  public getPlaybackTiming(): { readonly litMs: number; readonly gapMs: number } {
    const stage = Math.max(1, this.state.stage);
    const litMs = Math.max(240, 560 - (stage - 1) * 32);
    const gapMs = Math.max(130, 260 - (stage - 1) * 14);
    return { litMs, gapMs };
  }

  /**
   * ステージ1（1色）から新規ゲームを開始します。
   */
  public startGame(): ColorMemoryState {
    const firstPad = ColorMemoryEngine.randomPad();
    this.state = {
      phase: 'SHOWING',
      stage: 1,
      clearedStages: 0,
      sequence: [firstPad],
      inputIndex: 0,
      wrongPad: null,
      expectedPad: null,
      statusMessage: 'ステージ 1：光る順番をしっかり見て覚えてね！',
    };
    return this.state;
  }

  /**
   * 光の再生演出が完了したタイミングで入力受付フェーズへ移行します。
   */
  public beginInputPhase(): ColorMemoryState {
    if (this.state.phase !== 'SHOWING') {
      return this.state;
    }
    this.state = {
      ...this.state,
      phase: 'INPUT',
      inputIndex: 0,
      statusMessage: `あなたの番！同じ順番で ${this.state.sequence.length} 個タップしよう！`,
    };
    return this.state;
  }

  /**
   * プレイヤーのパネル入力を判定します。SHOWING 中は厳格にブロックします。
   */
  public submitInput(padId: ColorPadId): {
    state: ColorMemoryState;
    result: 'ignored' | 'step-ok' | 'stage-clear' | 'mistake';
  } {
    if (this.state.phase !== 'INPUT') {
      return { state: this.state, result: 'ignored' };
    }

    const expected = this.state.sequence[this.state.inputIndex];
    if (padId !== expected) {
      this.state = {
        ...this.state,
        phase: 'GAME_OVER',
        wrongPad: padId,
        expectedPad: expected,
        statusMessage: `ざんねん！ステージ ${this.state.stage} でミス！到達ステージ：${this.state.stage}`,
      };
      return { state: this.state, result: 'mistake' };
    }

    const nextIndex = this.state.inputIndex + 1;
    if (nextIndex >= this.state.sequence.length) {
      this.state = {
        ...this.state,
        phase: 'STAGE_CLEAR',
        clearedStages: this.state.stage,
        inputIndex: nextIndex,
        statusMessage: `ステージ ${this.state.stage} クリア！次のステージへ進みます！`,
      };
      return { state: this.state, result: 'stage-clear' };
    }

    this.state = {
      ...this.state,
      inputIndex: nextIndex,
      statusMessage: `せいかい！（${nextIndex} / ${this.state.sequence.length}）`,
    };
    return { state: this.state, result: 'step-ok' };
  }

  /**
   * ランダムな1色を追加し、次のステージの再生フェーズへ移行します。
   */
  public advanceStage(): ColorMemoryState {
    if (this.state.phase !== 'STAGE_CLEAR') {
      return this.state;
    }
    const nextStage = this.state.stage + 1;
    const nextSequence = [...this.state.sequence, ColorMemoryEngine.randomPad()];
    this.state = {
      ...this.state,
      phase: 'SHOWING',
      stage: nextStage,
      sequence: nextSequence,
      inputIndex: 0,
      wrongPad: null,
      expectedPad: null,
      statusMessage: `ステージ ${nextStage}：${nextSequence.length} 個の順番を覚えよう！`,
    };
    return this.state;
  }

  public reset(): ColorMemoryState {
    this.state = ColorMemoryEngine.createInitialState();
    return this.state;
  }
}
