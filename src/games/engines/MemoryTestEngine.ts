/**
 * 記憶力テスト（MEMORY TEST）ゲームエンジン
 * ドット絵アイコンのペアを記憶して揃える神経衰弱ロジックを提供します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type MemoryDifficulty = 'easy' | 'normal' | 'hard' | 'expert';

export interface MemoryDifficultyConfig {
  readonly id: MemoryDifficulty;
  readonly label: string;
  readonly shortLabel: string;
  readonly pairCount: number;
  readonly cardCount: number;
  /** 不一致時にカードが裏へ戻るまでの時間（ms）。高難易度ほど短くなり記憶力が試されます */
  readonly mismatchDelayMs: number;
}

export const MEMORY_DIFFICULTY_LIST: readonly MemoryDifficultyConfig[] = [
  {
    id: 'easy',
    label: 'かんたん（12枚）',
    shortLabel: 'かんたん',
    pairCount: 6,
    cardCount: 12,
    mismatchDelayMs: 750,
  },
  {
    id: 'normal',
    label: 'ふつう（16枚）',
    shortLabel: 'ふつう',
    pairCount: 8,
    cardCount: 16,
    mismatchDelayMs: 700,
  },
  {
    id: 'hard',
    label: 'むずかしい（24枚）',
    shortLabel: 'むずかしい',
    pairCount: 12,
    cardCount: 24,
    mismatchDelayMs: 600,
  },
  {
    id: 'expert',
    label: 'げきむず（36枚）',
    shortLabel: 'げきむず',
    pairCount: 18,
    cardCount: 36,
    mismatchDelayMs: 480,
  },
];

export type MemorySymbolId =
  | 'crown'
  | 'clover'
  | 'star'
  | 'gem'
  | 'potion'
  | 'chest'
  | 'flower'
  | 'cat'
  | 'sword'
  | 'shield'
  | 'key'
  | 'heart'
  | 'mushroom'
  | 'apple'
  | 'coin'
  | 'wand'
  | 'book'
  | 'slime';

export interface MemoryCard {
  readonly uid: string;
  readonly symbolId: MemorySymbolId;
  readonly label: string;
  readonly isFlipped: boolean;
  readonly isMatched: boolean;
}

export interface MemoryTestState {
  readonly difficulty: MemoryDifficulty;
  readonly cards: readonly MemoryCard[];
  readonly selectedIds: readonly string[];
  readonly moves: number;
  readonly matchedPairs: number;
  readonly totalPairs: number;
  readonly isComplete: boolean;
  readonly isCheckingMismatch: boolean;
}

const ALL_SYMBOLS: readonly { id: MemorySymbolId; label: string }[] = [
  { id: 'crown', label: 'おうかん' },
  { id: 'clover', label: 'クローバー' },
  { id: 'star', label: 'ほし' },
  { id: 'gem', label: 'ほうせき' },
  { id: 'potion', label: 'まほう薬' },
  { id: 'chest', label: 'たからばこ' },
  { id: 'flower', label: 'おはな' },
  { id: 'cat', label: 'くろねこ' },
  { id: 'sword', label: 'けん' },
  { id: 'shield', label: 'たて' },
  { id: 'key', label: 'かぎ' },
  { id: 'heart', label: 'ハート' },
  { id: 'mushroom', label: 'きのこ' },
  { id: 'apple', label: 'りんご' },
  { id: 'coin', label: 'コイン' },
  { id: 'wand', label: 'つえ' },
  { id: 'book', label: 'まどう書' },
  { id: 'slime', label: 'スライム' },
];

export class MemoryTestEngine extends BaseGameEngine<MemoryTestState> {
  constructor(difficulty: MemoryDifficulty = 'easy') {
    super(MemoryTestEngine.createDeckState(difficulty));
  }

  /**
   * 難易度IDに対応する設定を安全に取得します。
   */
  public static getDifficultyConfig(difficulty: MemoryDifficulty): MemoryDifficultyConfig {
    return (
      MEMORY_DIFFICULTY_LIST.find((item) => item.id === difficulty) ?? MEMORY_DIFFICULTY_LIST[0]
    );
  }

  private static createDeckState(difficulty: MemoryDifficulty): MemoryTestState {
    const config = MemoryTestEngine.getDifficultyConfig(difficulty);
    const pairCount = Math.min(config.pairCount, ALL_SYMBOLS.length);
    const chosen = ALL_SYMBOLS.slice(0, pairCount);
    const deck: MemoryCard[] = [];

    chosen.forEach((sym) => {
      deck.push(
        {
          uid: `${sym.id}-a-${Math.random().toString(36).slice(2, 6)}`,
          symbolId: sym.id,
          label: sym.label,
          isFlipped: false,
          isMatched: false,
        },
        {
          uid: `${sym.id}-b-${Math.random().toString(36).slice(2, 6)}`,
          symbolId: sym.id,
          label: sym.label,
          isFlipped: false,
          isMatched: false,
        }
      );
    });

    // Fisher-Yates シャッフル
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }

    return {
      difficulty: config.id,
      cards: deck,
      selectedIds: [],
      moves: 0,
      matchedPairs: 0,
      totalPairs: pairCount,
      isComplete: false,
      isCheckingMismatch: false,
    };
  }

  public setDifficulty(difficulty: MemoryDifficulty): MemoryTestState {
    this.state = MemoryTestEngine.createDeckState(difficulty);
    return this.state;
  }

  /**
   * カードをめくり、一致・不一致・待機状態を返却します。
   */
  public flipCard(uid: string): {
    outcome: 'ignored' | 'first' | 'match' | 'mismatch' | 'complete';
    state: MemoryTestState;
  } {
    if (this.state.isCheckingMismatch || this.state.isComplete) {
      return { outcome: 'ignored', state: this.state };
    }

    const target = this.state.cards.find((c) => c.uid === uid);
    if (!target || target.isFlipped || target.isMatched) {
      return { outcome: 'ignored', state: this.state };
    }

    const updatedCards = this.state.cards.map((c) =>
      c.uid === uid ? { ...c, isFlipped: true } : c
    );
    const nextSelected = [...this.state.selectedIds, uid];

    if (nextSelected.length === 1) {
      this.state = {
        ...this.state,
        cards: updatedCards,
        selectedIds: nextSelected,
      };
      return { outcome: 'first', state: this.state };
    }

    const [firstId, secondId] = nextSelected;
    const firstCard = updatedCards.find((c) => c.uid === firstId);
    const secondCard = updatedCards.find((c) => c.uid === secondId);
    const nextMoves = this.state.moves + 1;

    if (firstCard && secondCard && firstCard.symbolId === secondCard.symbolId) {
      const matchedCards = updatedCards.map((c) =>
        c.uid === firstId || c.uid === secondId ? { ...c, isMatched: true } : c
      );
      const nextMatchedPairs = this.state.matchedPairs + 1;
      const isComplete = nextMatchedPairs >= this.state.totalPairs;

      this.state = {
        ...this.state,
        cards: matchedCards,
        selectedIds: [],
        moves: nextMoves,
        matchedPairs: nextMatchedPairs,
        isComplete,
        isCheckingMismatch: false,
      };

      return { outcome: isComplete ? 'complete' : 'match', state: this.state };
    }

    this.state = {
      ...this.state,
      cards: updatedCards,
      selectedIds: nextSelected,
      moves: nextMoves,
      isCheckingMismatch: true,
    };

    return { outcome: 'mismatch', state: this.state };
  }

  /**
   * 不一致だった2枚のカードを裏側へ戻します。
   */
  public resolveMismatch(): MemoryTestState {
    if (!this.state.isCheckingMismatch) {
      return this.state;
    }
    const selectedSet = new Set(this.state.selectedIds);
    const revertedCards = this.state.cards.map((c) =>
      selectedSet.has(c.uid) ? { ...c, isFlipped: false } : c
    );
    this.state = {
      ...this.state,
      cards: revertedCards,
      selectedIds: [],
      isCheckingMismatch: false,
    };
    return this.state;
  }

  public reset(): MemoryTestState {
    this.state = MemoryTestEngine.createDeckState(this.state.difficulty);
    return this.state;
  }
}
