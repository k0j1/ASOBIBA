/**
 * ASOBIBA アプリケーション設定・ルーティング定義クラス
 * タイトル画面のバージョン番号（3桁目は修正ごとに更新）や基本メタデータを一元管理します。
 */

export enum GameCategoryId {
  BRAIN_PUZZLE = 'brain-puzzle',
  ACTION_REFLEX = 'action-reflex',
  LUCK = 'luck',
}

export enum GameId {
  FORTUNE_WHEEL = 'fortune-wheel',
  NUMBER_COMBINE = 'number-combine',
  MEMORY_TEST = 'memory-test',
  SPOT_DIFFERENCE = 'spot-the-difference',
  NUMBER_PUZZLE = 'number-puzzle',
  DICE_CHALLENGE = 'dice-challenge',
  MINI_SUDOKU = 'mini-sudoku',
  COIN_CATCH = 'coin-catch',
  JUST_STOP = 'just-stop',
  JANKEN_KING = 'janken-king',
  LUCKY_SLOT = 'lucky-slot',
  DAILY_TAROT = 'daily-tarot',
  COLOR_MEMORY = 'color-memory',
}

export enum PageRoute {
  HOME = 'home',
  GAMES = 'games',
  BRAIN_PUZZLE = 'brain-puzzle',
  ACTION_REFLEX = 'action-reflex',
  LUCK = 'luck',
  GAME_DETAIL = 'game-detail',
  ABOUT = 'about',
  PRIVACY = 'privacy',
  CONTACT = 'contact',
  TERMS = 'terms',
}

export class AppConfig {
  /** アプリバージョン（修正のたびに3桁目をインクリメントする） */
  public static readonly VERSION = '1.0.28';
  public static readonly SITE_NAME = 'ASOBIBA';
  public static readonly SITE_NAME_JA = 'あそびば。';
  public static readonly SITE_URL = 'https://game.takahara-books.com/ASOBIBA/';
  public static readonly OGP_IMAGE_URL = 'https://game.takahara-books.com/ASOBIBA/ogp.jpg';
  public static readonly CATCHPHRASE = 'ちょっと遊ぼう。ちょっと夢中になろう。';
  public static readonly HERO_SUBTITLE = '大人も子どもも楽しめるミニゲーム広場！';
  public static readonly COPYRIGHT_YEAR = 2026;

  /** トップ画面メインビジュアル用の画像アセットパス（public 配下の相対パス） */
  public static readonly HERO_ASSETS = {
    background: 'assets/aistudio/d86e42c7b012cd32_887843b8.png',
    boyCharacter: 'assets/aistudio/ac3942bd53502573_46f441b9.png',
    catCharacter: 'assets/aistudio/6dd100088c8a5b07_47c4d843.png',
  } as const;

  /** おすすめゲームバナー用の画像アセットパス（public 配下の相対パス） */
  public static readonly FEATURED_ASSETS = {
    wizardCharacter: 'assets/aistudio/asobiba_wizard_transparent_00bd1907.png',
  } as const;

  /** 起動時スプラッシュ画面用の画像アセットパス（public 配下の相対パス） */
  public static readonly SPLASH_ASSETS = {
    logo: 'assets/aistudio/KZERO_556eae6d.png',
  } as const;

  /**
   * Vite の BASE_URL を考慮して public 配下のアセットURLを安全に解決します。
   * ローカル開発環境および GitHub Pages・レンタルサーバーのサブパス公開の双方で正しく動作します。
   */
  public static resolvePublicAsset(relativePath: string): string {
    try {
      const base = import.meta.env.BASE_URL || '/';
      const normalizedBase = base.endsWith('/') ? base : `${base}/`;
      const normalizedPath = relativePath.replace(/^\/+/, '');
      return `${normalizedBase}${normalizedPath}`;
    } catch (error) {
      console.error('[AppConfig] アセットURLの解決に失敗しました:', error);
      return `/${relativePath.replace(/^\/+/, '')}`;
    }
  }

  /**
   * 同一オリジン環境やサブパス環境での読み込み失敗に備え、
   * 優先順の候補URLリスト（通常パス・相対パス・再試行用パス）を返します。
   */
  public static resolvePublicAssetCandidates(relativePath: string): readonly string[] {
    try {
      const normalizedPath = relativePath.replace(/^\/+/, '');
      const primary = AppConfig.resolvePublicAsset(normalizedPath);
      const relativeFallback = `./${normalizedPath}`;
      const rootFallback = `/${normalizedPath}`;

      const unique: string[] = [];
      for (const candidate of [primary, relativeFallback, rootFallback]) {
        if (!unique.includes(candidate)) {
          unique.push(candidate);
        }
      }
      return unique;
    } catch (error) {
      console.error('[AppConfig] アセット候補URLの生成に失敗しました:', error);
      return [`/${relativePath.replace(/^\/+/, '')}`];
    }
  }
}

