/**
 * LocalStorage 管理サービス（OOP・エラー耐性・トランザクション対応）
 * ブラウザ内のみで完結するデータ保存を担当し、複数の更新を1つのスナップショット書き込みにまとめて反映します。
 */

import { GameId } from './AppConfig';

export interface FortuneHistoryEntry {
  readonly id: string;
  readonly label: string;
  readonly timestamp: number;
}

export interface PersistedUserData {
  soundEnabled: boolean;
  playCounts: Record<string, number>;
  highScores: Record<string, number>;
  bestMoves: Record<string, number>;
  fortuneHistory: FortuneHistoryEntry[];
  recentLuckyItems: string[];
  recentLuckyItemKinds: string[];
}

const STORAGE_KEY = 'asobiba_platform_data_v1';

const DEFAULT_DATA: PersistedUserData = {
  soundEnabled: true,
  playCounts: {
    [GameId.FORTUNE_WHEEL]: 12,
    [GameId.NUMBER_COMBINE]: 9,
    [GameId.DICE_CHALLENGE]: 7,
    [GameId.MEMORY_TEST]: 5,
    [GameId.SPOT_DIFFERENCE]: 4,
    [GameId.NUMBER_PUZZLE]: 3,
    [GameId.MINI_SUDOKU]: 0,
    [GameId.COIN_CATCH]: 0,
    [GameId.JUST_STOP]: 0,
    [GameId.JANKEN_KING]: 0,
    [GameId.LUCKY_SLOT]: 0,
    [GameId.DAILY_TAROT]: 0,
    [GameId.COLOR_MEMORY]: 0,
  },
  highScores: {},
  bestMoves: {},
  fortuneHistory: [],
  recentLuckyItems: [],
  recentLuckyItemKinds: [],
};

export class StorageService {
  private memoryFallback: PersistedUserData;

  constructor() {
    this.memoryFallback = this.cloneData(DEFAULT_DATA);
  }

  /**
   * データのディープコピーを作成します。
   */
  private cloneData(data: PersistedUserData): PersistedUserData {
    return {
      soundEnabled: Boolean(data.soundEnabled),
      playCounts: { ...data.playCounts },
      highScores: { ...data.highScores },
      bestMoves: { ...data.bestMoves },
      fortuneHistory: [...data.fortuneHistory],
      recentLuckyItems: [...data.recentLuckyItems],
      recentLuckyItemKinds: [...data.recentLuckyItemKinds],
    };
  }

  /**
   * 保存済みデータを安全に読み込みます。破損時や非対応環境でもデフォルト値を返します。
   */
  public load(): PersistedUserData {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return this.cloneData(this.memoryFallback);
      }
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return this.cloneData(DEFAULT_DATA);
      }
      const parsed = JSON.parse(raw) as Partial<PersistedUserData>;
      const merged: PersistedUserData = {
        soundEnabled:
          typeof parsed.soundEnabled === 'boolean'
            ? parsed.soundEnabled
            : DEFAULT_DATA.soundEnabled,
        playCounts: {
          ...DEFAULT_DATA.playCounts,
          ...(parsed.playCounts && typeof parsed.playCounts === 'object' ? parsed.playCounts : {}),
        },
        highScores:
          parsed.highScores && typeof parsed.highScores === 'object' ? { ...parsed.highScores } : {},
        bestMoves:
          parsed.bestMoves && typeof parsed.bestMoves === 'object' ? { ...parsed.bestMoves } : {},
        fortuneHistory: Array.isArray(parsed.fortuneHistory) ? [...parsed.fortuneHistory] : [],
        recentLuckyItems: Array.isArray(parsed.recentLuckyItems)
          ? parsed.recentLuckyItems.filter((item): item is string => typeof item === 'string')
          : [],
        recentLuckyItemKinds: Array.isArray(parsed.recentLuckyItemKinds)
          ? parsed.recentLuckyItemKinds.filter((kind): kind is string => typeof kind === 'string')
          : [],
      };
      this.memoryFallback = this.cloneData(merged);
      return merged;
    } catch (error) {
      console.error('[StorageService] データの読み込みに失敗しました:', error);
      return this.cloneData(this.memoryFallback);
    }
  }

  /**
   * 複数のデータ変更を1つのトランザクションとして一括保存します。
   */
  public runTransaction(mutator: (draft: PersistedUserData) => void): PersistedUserData {
    const current = this.load();
    const draft = this.cloneData(current);
    try {
      mutator(draft);
      this.memoryFallback = this.cloneData(draft);
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      }
      return draft;
    } catch (error) {
      console.error('[StorageService] トランザクション保存に失敗しました:', error);
      return current;
    }
  }

  public isSoundEnabled(): boolean {
    return this.load().soundEnabled;
  }

  public setSoundEnabled(enabled: boolean): void {
    this.runTransaction((draft) => {
      draft.soundEnabled = enabled;
    });
  }

  public incrementPlayCount(gameId: GameId): number {
    let nextCount = 0;
    this.runTransaction((draft) => {
      const current = draft.playCounts[gameId] ?? 0;
      nextCount = current + 1;
      draft.playCounts[gameId] = nextCount;
    });
    return nextCount;
  }

  public getPlayCounts(): Record<string, number> {
    return this.load().playCounts;
  }

  public recordHighScore(gameId: GameId, score: number): number {
    let best = score;
    this.runTransaction((draft) => {
      const prev = draft.highScores[gameId] ?? 0;
      best = Math.max(prev, score);
      draft.highScores[gameId] = best;
    });
    return best;
  }

  public getHighScore(gameId: GameId): number {
    return this.load().highScores[gameId] ?? 0;
  }

  /**
   * ゲーム終了時のプレイ回数加算とハイスコア更新を1つのトランザクションで実行します。
   */
  public recordGameScore(gameId: GameId, score: number): { bestScore: number; playCount: number } {
    let bestScore = Math.max(0, score);
    let playCount = 0;
    this.runTransaction((draft) => {
      const currentCount = draft.playCounts[gameId] ?? 0;
      playCount = currentCount + 1;
      draft.playCounts[gameId] = playCount;

      const prevBest = draft.highScores[gameId] ?? 0;
      bestScore = Math.max(prevBest, Math.max(0, score));
      draft.highScores[gameId] = bestScore;
    });
    return { bestScore, playCount };
  }

  public recordBestMoves(gameId: string, moves: number): number {
    let best = moves;
    this.runTransaction((draft) => {
      const prev = draft.bestMoves[gameId];
      best = typeof prev === 'number' && prev > 0 ? Math.min(prev, moves) : moves;
      draft.bestMoves[gameId] = best;
    });
    return best;
  }

  public getBestMoves(gameId: string): number | null {
    const val = this.load().bestMoves[gameId];
    return typeof val === 'number' && val > 0 ? val : null;
  }

  /**
   * フォーチュンホイールの結果記録・プレイ回数加算・ラッキーアイテム履歴保存を1トランザクションで実行します。
   */
  public recordFortuneResult(
    label: string,
    luckyItem?: string,
    luckyItemKind?: string
  ): FortuneHistoryEntry[] {
    let updatedHistory: FortuneHistoryEntry[] = [];
    this.runTransaction((draft) => {
      const currentCount = draft.playCounts[GameId.FORTUNE_WHEEL] ?? 0;
      draft.playCounts[GameId.FORTUNE_WHEEL] = currentCount + 1;
      const entry: FortuneHistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label,
        timestamp: Date.now(),
      };
      draft.fortuneHistory = [entry, ...draft.fortuneHistory].slice(0, 8);
      if (luckyItem) {
        draft.recentLuckyItems = [
          luckyItem,
          ...draft.recentLuckyItems.filter((item) => item !== luckyItem),
        ].slice(0, 200);
      }
      if (luckyItemKind) {
        draft.recentLuckyItemKinds = [
          luckyItemKind,
          ...draft.recentLuckyItemKinds.filter((kind) => kind !== luckyItemKind),
        ].slice(0, 60);
      }
      updatedHistory = [...draft.fortuneHistory];
    });
    return updatedHistory;
  }

  public getFortuneHistory(): FortuneHistoryEntry[] {
    return this.load().fortuneHistory;
  }

  public getRecentLuckyItemState(): {
    readonly recentItems: readonly string[];
    readonly recentKinds: readonly string[];
  } {
    const data = this.load();
    return {
      recentItems: data.recentLuckyItems,
      recentKinds: data.recentLuckyItemKinds,
    };
  }
}

export const storageService = new StorageService();
