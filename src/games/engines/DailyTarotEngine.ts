/**
 * 今日のタロット占い（DAILY TAROT）ゲームエンジン
 * 大アルカナ22枚 × 正位置・逆位置の全44通りからランダムに1枚を抽出し、
 * カード選択 → 魔法の演出・3Dフリップ → 結果表示の状態遷移を管理します。
 */

import { BaseGameEngine } from './BaseGameEngine';
import {
  MAJOR_ARCANA_CATALOG,
  TarotArcanaDefinition,
  TarotOrientation,
  TarotReadingContent,
} from './TarotCatalog';

export type TarotPhase = 'SELECTING' | 'REVEALING' | 'RESULT';

export interface TarotDrawResult {
  readonly card: TarotArcanaDefinition;
  readonly orientation: TarotOrientation;
  readonly reading: TarotReadingContent;
  readonly selectedSlotIndex: number;
}

export interface DailyTarotState {
  readonly phase: TarotPhase;
  readonly spreadCount: number;
  readonly selectedSlotIndex: number | null;
  readonly drawResult: TarotDrawResult | null;
  readonly drawCount: number;
}

export class DailyTarotEngine extends BaseGameEngine<DailyTarotState> {
  public static readonly DEFAULT_SPREAD_COUNT = 7;

  constructor() {
    super(DailyTarotEngine.createInitialState());
  }

  private static createInitialState(): DailyTarotState {
    return {
      phase: 'SELECTING',
      spreadCount: DailyTarotEngine.DEFAULT_SPREAD_COUNT,
      selectedSlotIndex: null,
      drawResult: null,
      drawCount: 0,
    };
  }

  /**
   * プレイヤーが選んだスロット番号を受け取り、22枚×2向き（44通り）から均等に1枚抽選して演出フェーズへ進めます。
   */
  public selectCard(slotIndex: number): DailyTarotState {
    if (this.state.phase !== 'SELECTING') {
      return this.state;
    }

    const cardIndex = Math.floor(Math.random() * MAJOR_ARCANA_CATALOG.length);
    const card = MAJOR_ARCANA_CATALOG[cardIndex] ?? MAJOR_ARCANA_CATALOG[0];
    const orientation: TarotOrientation = Math.random() < 0.5 ? 'upright' : 'reversed';
    const reading = orientation === 'upright' ? card.upright : card.reversed;

    this.state = {
      ...this.state,
      phase: 'REVEALING',
      selectedSlotIndex: slotIndex,
      drawResult: {
        card,
        orientation,
        reading,
        selectedSlotIndex: slotIndex,
      },
      drawCount: this.state.drawCount + 1,
    };
    return this.state;
  }

  /**
   * カードの3Dフリップ完了後に結果表示フェーズへ移行します。
   */
  public completeReveal(): DailyTarotState {
    if (this.state.phase !== 'REVEALING') {
      return this.state;
    }
    this.state = {
      ...this.state,
      phase: 'RESULT',
    };
    return this.state;
  }

  /**
   * 「もう一度占う」操作でカード選択フェーズへ戻ります。
   */
  public reset(): DailyTarotState {
    this.state = {
      ...DailyTarotEngine.createInitialState(),
      drawCount: this.state.drawCount,
    };
    return this.state;
  }
}
