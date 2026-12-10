/**
 * ゲームカタログ・レジストリクラス
 * 初期6タイトルを一元管理し、将来的に数十タイトル以上を追加できる拡張可能な構造を提供します。
 */

import { GameCategoryId, GameId } from './AppConfig';

export interface GameDefinitionProps {
  readonly id: GameId;
  readonly title: string;
  readonly subtitle: string;
  readonly category: GameCategoryId;
  readonly categoryLabel: string;
  readonly description: string;
  readonly shortDescription: string;
  readonly controlsGuide: readonly string[];
  readonly estimatedTime: string;
  readonly isFeatured: boolean;
  readonly isNew: boolean;
  readonly releaseOrder: number;
}

export class GameDefinition {
  public readonly id: GameId;
  public readonly title: string;
  public readonly subtitle: string;
  public readonly category: GameCategoryId;
  public readonly categoryLabel: string;
  public readonly description: string;
  public readonly shortDescription: string;
  public readonly controlsGuide: readonly string[];
  public readonly estimatedTime: string;
  public readonly isFeatured: boolean;
  public readonly isNew: boolean;
  public readonly releaseOrder: number;

  constructor(props: GameDefinitionProps) {
    this.id = props.id;
    this.title = props.title;
    this.subtitle = props.subtitle;
    this.category = props.category;
    this.categoryLabel = props.categoryLabel;
    this.description = props.description;
    this.shortDescription = props.shortDescription;
    this.controlsGuide = props.controlsGuide;
    this.estimatedTime = props.estimatedTime;
    this.isFeatured = props.isFeatured;
    this.isNew = props.isNew;
    this.releaseOrder = props.releaseOrder;
  }
}

export class GameRegistry {
  private readonly games: readonly GameDefinition[];

  constructor() {
    this.games = [
      new GameDefinition({
        id: GameId.FORTUNE_WHEEL,
        title: 'フォーチュンホイール',
        subtitle: 'FORTUNE WHEEL',
        category: GameCategoryId.LUCK,
        categoryLabel: '運試しゲーム',
        description: '今日の運勢をルーレットで占おう！大吉？それとも超ラッキー？さっそく回してみよう！',
        shortDescription: '今日の運勢をルーレットで占おう！',
        controlsGuide: [
          'ピンクの「スタート」ボタンを押すと8分割ルーレットが回転します。',
          '大吉・中吉・小吉・吉・末吉・もう一度・超ラッキー・運命のいたずらの全8種類（各12.5%）！',
          '「もう一度」が出たら、もう一度スタートボタンを押して再抽選にチャレンジできます。',
        ],
        estimatedTime: '30秒〜1分',
        isFeatured: true,
        isNew: true,
        releaseOrder: 1,
      }),
      new GameDefinition({
        id: GameId.NUMBER_COMBINE,
        title: '数字合成',
        subtitle: 'NUMBER COMBINE',
        category: GameCategoryId.BRAIN_PUZZLE,
        categoryLabel: '脳トレ・パズル',
        description: '同じ数字を組み合わせて高得点を目指そう！2048タイルを目指して頭をフル回転！',
        shortDescription: '同じ数字を組み合わせて高得点を目指そう！',
        controlsGuide: [
          '矢印キー、スワイプ、または画面下の方向ボタンでパネルを上下左右にスライドします。',
          '同じ数字のパネル同士がぶつかると合体して2倍の数字になります。',
          '動かせる場所がなくなるまでスコアを伸ばし、ベストスコア更新を目指しましょう！',
        ],
        estimatedTime: '2〜5分',
        isFeatured: false,
        isNew: true,
        releaseOrder: 2,
      }),
      new GameDefinition({
        id: GameId.MEMORY_TEST,
        title: '記憶力テスト',
        subtitle: 'MEMORY TEST',
        category: GameCategoryId.BRAIN_PUZZLE,
        categoryLabel: '脳トレ・パズル',
        description: 'カードの位置を覚えて記憶力に挑戦！ドット絵アイコンのペアを少ない手数で揃えよう！',
        shortDescription: 'カードの位置を覚えて記憶力に挑戦！',
        controlsGuide: [
          '伏せられたカードを2枚タップしてめくり、同じ絵柄のペアを見つけます。',
          'かんたん（12枚）・ふつう（16枚）・むずかしい（24枚）・げきむず（36枚）の4段階から選べます。',
          '難易度が高いほど枚数が増え、外れたときの表示時間も短くなります。自己ベスト手数を目指しましょう！',
        ],
        estimatedTime: '1〜3分',
        isFeatured: false,
        isNew: true,
        releaseOrder: 3,
      }),
      new GameDefinition({
        id: GameId.SPOT_DIFFERENCE,
        title: '間違い探し',
        subtitle: 'SPOT THE DIFFERENCE',
        category: GameCategoryId.BRAIN_PUZZLE,
        categoryLabel: '脳トレ・パズル',
        description: '2つの絵を見比べて違いを見つけよう！ドット絵の風景に隠れた5つの違いを探し出せ！',
        shortDescription: '2つの絵を見比べて違いを見つけよう！',
        controlsGuide: [
          '2つのドット絵イラストを見比べて、違う場所をクリックまたはタップしてください。',
          '遊ぶたびに12か所の候補からランダムで5か所が選ばれます（1ステージ792通り・全2,376通り）。',
          'どうしても見つからないときは「ヒントを見る」、別の配置で遊びたいときは「別の問題にする」を使えます。',
        ],
        estimatedTime: '1〜3分',
        isFeatured: false,
        isNew: false,
        releaseOrder: 4,
      }),
      new GameDefinition({
        id: GameId.NUMBER_PUZZLE,
        title: '数字パズル',
        subtitle: 'NUMBER PUZZLE',
        category: GameCategoryId.BRAIN_PUZZLE,
        categoryLabel: '脳トレ・パズル',
        description: '数字を正しい順番に並べるパズルゲーム！空きマスを使って1から順番に揃えよう！',
        shortDescription: '数字を正しい順番に並べるパズルゲーム！',
        controlsGuide: [
          '空きマスの隣にある数字パネルをタップすると、空きマスへスライドします。',
          '左から右、上から下へ「1・2・3…」の正しい順番に並べるとクリアです。',
          '3×3（8パズル）と4×4（15パズル）の両方に挑戦できます。',
        ],
        estimatedTime: '1〜4分',
        isFeatured: false,
        isNew: false,
        releaseOrder: 5,
      }),
      new GameDefinition({
        id: GameId.DICE_CHALLENGE,
        title: 'サイコロチャレンジ',
        subtitle: 'DICE CHALLENGE',
        category: GameCategoryId.LUCK,
        categoryLabel: '運試しゲーム',
        description: 'サイコロで運試し！出目で結果が決まる！2つのサイコロの合計を予想して連勝を狙おう！',
        shortDescription: 'サイコロで運試し！出目で結果が決まる！',
        controlsGuide: [
          '2つのサイコロの合計が「7より大きい」「7より小さい」「偶数」「奇数」「ぴったり7」のどれになるか予想します。',
          '予想を選んだら「サイコロを振る」ボタンを押して運試し！',
          '連続で的中するとコンボ倍率がアップ！ハイスコアと最大連勝記録を狙いましょう。',
        ],
        estimatedTime: '30秒〜2分',
        isFeatured: false,
        isNew: false,
        releaseOrder: 6,
      }),
    ];
  }

  public getAll(): readonly GameDefinition[] {
    return this.games;
  }

  public getById(id: GameId): GameDefinition | undefined {
    return this.games.find((game) => game.id === id);
  }

  public getByCategory(category: GameCategoryId): readonly GameDefinition[] {
    return this.games.filter((game) => game.category === category);
  }

  public getFeatured(): GameDefinition {
    return this.games.find((game) => game.isFeatured) ?? this.games[0];
  }

  public getNewReleases(): readonly GameDefinition[] {
    return this.games.filter((game) => game.isNew).slice(0, 3);
  }

  public getPopularRanking(playCounts: Record<string, number>): readonly GameDefinition[] {
    return [...this.games]
      .sort((a, b) => {
        const countDiff = (playCounts[b.id] ?? 0) - (playCounts[a.id] ?? 0);
        if (countDiff !== 0) return countDiff;
        return a.releaseOrder - b.releaseOrder;
      })
      .slice(0, 3);
  }

  public getRelatedGames(currentId: GameId, limit: number = 3): readonly GameDefinition[] {
    const current = this.getById(currentId);
    const others = this.games.filter((game) => game.id !== currentId);
    if (!current) {
      return others.slice(0, limit);
    }
    return [...others]
      .sort((a, b) => {
        const aSame = a.category === current.category ? 0 : 1;
        const bSame = b.category === current.category ? 0 : 1;
        return aSame - bSame || a.releaseOrder - b.releaseOrder;
      })
      .slice(0, limit);
  }
}

export const gameRegistry = new GameRegistry();
