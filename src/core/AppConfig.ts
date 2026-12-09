/**
 * ASOBIBA アプリケーション設定・ルーティング定義クラス
 * タイトル画面のバージョン番号（3桁目は修正ごとに更新）や基本メタデータを一元管理します。
 */

export enum GameCategoryId {
  BRAIN_PUZZLE = 'brain-puzzle',
  LUCK = 'luck',
}

export enum GameId {
  FORTUNE_WHEEL = 'fortune-wheel',
  NUMBER_COMBINE = 'number-combine',
  MEMORY_TEST = 'memory-test',
  SPOT_DIFFERENCE = 'spot-the-difference',
  NUMBER_PUZZLE = 'number-puzzle',
  DICE_CHALLENGE = 'dice-challenge',
}

export enum PageRoute {
  HOME = 'home',
  GAMES = 'games',
  BRAIN_PUZZLE = 'brain-puzzle',
  LUCK = 'luck',
  GAME_DETAIL = 'game-detail',
  ABOUT = 'about',
  PRIVACY = 'privacy',
  CONTACT = 'contact',
  TERMS = 'terms',
}

export class AppConfig {
  /** アプリバージョン（修正のたびに3桁目をインクリメントする） */
  public static readonly VERSION = '1.0.1';
  public static readonly SITE_NAME = 'ASOBIBA';
  public static readonly SITE_NAME_JA = 'あそびば。';
  public static readonly CATCHPHRASE = 'ちょっと遊ぼう。ちょっと夢中になろう。';
  public static readonly HERO_SUBTITLE = '大人も子どもも楽しめるミニゲーム広場！';
  public static readonly COPYRIGHT_YEAR = 2026;
}
