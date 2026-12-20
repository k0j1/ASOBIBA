/**
 * プレイ統計・アナリティクス算出エンジン（OOP）
 * LocalStorage に保存された実プレイ回数・ハイスコア・ベスト手数と GameRegistry から、
 * ダッシュボードKPI・人気タイトル棒グラフ・カテゴリー別ドーナツチャートの実データを正確に集計します。
 */

import { GameCategoryId, GameId } from './AppConfig';
import { GameDefinition, GameRegistry, gameRegistry } from './GameRegistry';
import { PersistedUserData, storageService } from './StorageService';

export interface TopGameBarMetric {
  readonly gameId: GameId;
  readonly title: string;
  readonly category: GameCategoryId;
  readonly categoryLabel: string;
  readonly playCount: number;
  readonly highScore: number | null;
  readonly barPercent: number;
  readonly sharePercent: number;
}

export interface CategorySliceMetric {
  readonly category: GameCategoryId;
  readonly label: string;
  readonly playCount: number;
  readonly titleCount: number;
  readonly playedTitleCount: number;
  readonly sharePercent: number;
  readonly colorVar: string;
  readonly dashLength: number;
  readonly dashOffset: number;
}

export interface PlayDashboardSnapshot {
  readonly totalPlays: number;
  readonly playedTitlesCount: number;
  readonly totalTitlesCount: number;
  readonly recordedScoreTitlesCount: number;
  readonly topGameTitle: string;
  readonly topGames: readonly TopGameBarMetric[];
  readonly categorySlices: readonly CategorySliceMetric[];
  readonly donutCircumference: number;
}

interface CategoryDescriptor {
  readonly id: GameCategoryId;
  readonly label: string;
  readonly colorVar: string;
}

const CATEGORY_DESCRIPTORS: readonly CategoryDescriptor[] = [
  {
    id: GameCategoryId.BRAIN_PUZZLE,
    label: '脳トレ・パズル',
    colorVar: 'var(--asobiba-chart-secondary)',
  },
  {
    id: GameCategoryId.ACTION_REFLEX,
    label: '反射・アクション',
    colorVar: 'var(--asobiba-chart-tertiary)',
  },
  {
    id: GameCategoryId.LUCK,
    label: '運試し・占い',
    colorVar: 'var(--asobiba-chart-primary)',
  },
];

export class PlayAnalyticsEngine {
  public static readonly DONUT_RADIUS = 54;
  public static readonly DONUT_CIRCUMFERENCE = 2 * Math.PI * PlayAnalyticsEngine.DONUT_RADIUS;

  private readonly registry: GameRegistry;

  constructor(registry: GameRegistry = gameRegistry) {
    this.registry = registry;
  }

  /**
   * 現在の保存データからダッシュボード用の統計スナップショットを生成します。
   */
  public buildSnapshot(
    playCountsOverride?: Record<string, number>,
    persistedOverride?: PersistedUserData
  ): PlayDashboardSnapshot {
    try {
      const persisted = persistedOverride ?? storageService.load();
      const playCounts = playCountsOverride ?? persisted.playCounts;
      const games = this.registry.getAll();

      let totalPlays = 0;
      let playedTitlesCount = 0;

      const gameRows = games.map((game: GameDefinition) => {
        const count = Math.max(0, Math.floor(Number(playCounts[game.id] ?? 0) || 0));
        totalPlays += count;
        if (count > 0) {
          playedTitlesCount += 1;
        }
        const rawHigh = persisted.highScores[game.id];
        const highScore = typeof rawHigh === 'number' && rawHigh > 0 ? rawHigh : null;
        return { game, count, highScore };
      });

      const recordedIds = new Set<string>();
      for (const [key, val] of Object.entries(persisted.highScores)) {
        if (typeof val === 'number' && val > 0) {
          recordedIds.add(key);
        }
      }
      for (const [key, val] of Object.entries(persisted.bestMoves)) {
        if (typeof val === 'number' && val > 0) {
          recordedIds.add(key.split(':')[0]);
        }
      }

      const sortedRows = [...gameRows].sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return a.game.releaseOrder - b.game.releaseOrder;
      });

      const maxCount = Math.max(1, sortedRows[0]?.count ?? 1);
      const topGames: TopGameBarMetric[] = sortedRows.slice(0, 5).map(({ game, count, highScore }) => ({
        gameId: game.id,
        title: game.title,
        category: game.category,
        categoryLabel: game.categoryLabel,
        playCount: count,
        highScore,
        barPercent: count === 0 ? 4 : Math.max(10, Math.round((count / maxCount) * 100)),
        sharePercent: totalPlays > 0 ? Math.round((count / totalPlays) * 100) : 0,
      }));

      const circumference = PlayAnalyticsEngine.DONUT_CIRCUMFERENCE;
      let accumulatedRatio = 0;

      const categorySlices: CategorySliceMetric[] = CATEGORY_DESCRIPTORS.map((desc) => {
        const catGames = gameRows.filter((row) => row.game.category === desc.id);
        const catPlays = catGames.reduce((sum, row) => sum + row.count, 0);
        const catPlayedTitles = catGames.filter((row) => row.count > 0).length;
        const ratio = totalPlays > 0 ? catPlays / totalPlays : 0;
        const dashLength = ratio * circumference;
        const dashOffset = -accumulatedRatio * circumference;
        accumulatedRatio += ratio;

        return {
          category: desc.id,
          label: desc.label,
          playCount: catPlays,
          titleCount: catGames.length,
          playedTitleCount: catPlayedTitles,
          sharePercent: totalPlays > 0 ? Math.round(ratio * 100) : 0,
          colorVar: desc.colorVar,
          dashLength,
          dashOffset,
        };
      });

      return {
        totalPlays,
        playedTitlesCount,
        totalTitlesCount: games.length,
        recordedScoreTitlesCount: recordedIds.size,
        topGameTitle: sortedRows[0]?.game.title ?? 'フォーチュンホイール',
        topGames,
        categorySlices,
        donutCircumference: circumference,
      };
    } catch (error) {
      console.error('[PlayAnalyticsEngine] 統計データの集計に失敗しました:', error);
      return {
        totalPlays: 0,
        playedTitlesCount: 0,
        totalTitlesCount: this.registry.getAll().length,
        recordedScoreTitlesCount: 0,
        topGameTitle: 'フォーチュンホイール',
        topGames: [],
        categorySlices: [],
        donutCircumference: PlayAnalyticsEngine.DONUT_CIRCUMFERENCE,
      };
    }
  }
}

export const playAnalyticsEngine = new PlayAnalyticsEngine();
