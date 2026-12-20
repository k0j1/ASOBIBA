/**
 * ASOBIBA ブラウザURLルーティング管理サービス（厳格OOP）
 * 画面遷移・ゲーム切替時にブラウザのURLと履歴（History API）を同期し、
 * ブラウザの「戻る」「進む」ボタンおよびURL直接アクセス・リロードに対応します。
 */

import { GameId, PageRoute } from './AppConfig';

export interface AppLocation {
  readonly route: PageRoute;
  readonly gameId: GameId;
}

export type RouteChangeListener = (location: AppLocation) => void;

interface HistoryStatePayload {
  readonly asobibaRoute: PageRoute;
  readonly asobibaGameId: GameId;
}

export class RouterService {
  private readonly basePath: string;
  private readonly validGameIds: ReadonlySet<string>;
  private useHashFallback = false;

  public constructor(rawBasePath?: string) {
    this.basePath = this.normalizeBasePath(
      rawBasePath ?? (typeof import.meta !== 'undefined' ? import.meta.env.BASE_URL : '/')
    );
    this.validGameIds = new Set<string>(Object.values(GameId));
  }

  /**
   * 現在のブラウザURL（pathname またはハッシュフォールバック）から
   * アプリケーション内の画面位置を安全に解析します。
   */
  public getCurrentLocation(): AppLocation {
    if (typeof window === 'undefined') {
      return this.createDefaultLocation();
    }

    try {
      const hash = window.location.hash || '';
      if (hash.startsWith('#/')) {
        return this.parseRelativePath(hash.slice(2));
      }

      const relativePath = this.extractRelativePathname(window.location.pathname || '/');
      return this.parseRelativePath(relativePath);
    } catch (error) {
      console.error('[RouterService] 現在URLの解析に失敗しました:', error);
      return this.createDefaultLocation();
    }
  }

  /**
   * 指定された画面位置に対応するURLパス（BASE_URL 込み）を生成します。
   */
  public buildUrl(location: AppLocation): string {
    const relativeSegment = this.toRelativePath(location);
    return relativeSegment ? `${this.basePath}${relativeSegment}` : this.basePath;
  }

  /**
   * 2つの画面位置が同一ページを指しているか判定します。
   */
  public isSameLocation(a: AppLocation, b: AppLocation): boolean {
    if (a.route !== b.route) {
      return false;
    }
    if (a.route === PageRoute.GAME_DETAIL) {
      return a.gameId === b.gameId;
    }
    return true;
  }

  /**
   * ブラウザ履歴に新しいURLを追加（pushState）します。
   * すでに同一URLが表示されている場合は重複追加を行いません。
   */
  public push(location: AppLocation): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const current = this.getCurrentLocation();
      if (this.isSameLocation(current, location)) {
        return;
      }

      if (this.useHashFallback) {
        this.applyHashUrl(location, false);
        return;
      }

      const targetUrl = this.buildUrl(location);
      const state: HistoryStatePayload = {
        asobibaRoute: location.route,
        asobibaGameId: location.gameId,
      };
      window.history.pushState(state, '', targetUrl);
    } catch (error) {
      // サンドボックス環境等で pushState が制限されている場合はハッシュURLへフォールバック
      console.warn('[RouterService] pushStateに失敗したためハッシュURLへフォールバックします:', error);
      this.useHashFallback = true;
      this.applyHashUrl(location, false);
    }
  }

  /**
   * 現在のブラウザ履歴エントリを置き換え（replaceState）ます。
   */
  public replace(location: AppLocation): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      if (this.useHashFallback) {
        this.applyHashUrl(location, true);
        return;
      }

      const targetUrl = this.buildUrl(location);
      const state: HistoryStatePayload = {
        asobibaRoute: location.route,
        asobibaGameId: location.gameId,
      };
      window.history.replaceState(state, '', targetUrl);
    } catch (error) {
      console.warn('[RouterService] replaceStateに失敗したためハッシュURLへフォールバックします:', error);
      this.useHashFallback = true;
      this.applyHashUrl(location, true);
    }
  }

  /**
   * ブラウザの「戻る」「進む」操作（popstate / hashchange）を購読します。
   */
  public subscribe(listener: RouteChangeListener): () => void {
    if (typeof window === 'undefined') {
      return () => {};
    }

    const handleChange = (): void => {
      try {
        const nextLocation = this.getCurrentLocation();
        listener(nextLocation);
      } catch (error) {
        console.error('[RouterService] 履歴遷移イベントの処理に失敗しました:', error);
      }
    };

    window.addEventListener('popstate', handleChange);
    window.addEventListener('hashchange', handleChange);

    return () => {
      window.removeEventListener('popstate', handleChange);
      window.removeEventListener('hashchange', handleChange);
    };
  }

  /**
   * デフォルトのトップ画面位置を返します。
   */
  private createDefaultLocation(): AppLocation {
    return {
      route: PageRoute.HOME,
      gameId: GameId.FORTUNE_WHEEL,
    };
  }

  /**
   * Vite の BASE_URL を前後スラッシュ付きパスへ正規化します。
   */
  private normalizeBasePath(rawBase: string): string {
    const trimmed = (rawBase || '/').trim();
    if (!trimmed || trimmed === '/' || trimmed === './') {
      return '/';
    }
    const stripped = trimmed.replace(/^\.?\//, '').replace(/\/+$/, '');
    return stripped ? `/${stripped}/` : '/';
  }

  /**
   * pathname から BASE_URL プレフィックスを取り除いた相対パスを抽出します。
   */
  private extractRelativePathname(pathname: string): string {
    if (this.basePath === '/') {
      return pathname.replace(/^\/+/, '');
    }

    const baseWithoutTrailingSlash = this.basePath.slice(0, -1);
    const lowerPathname = pathname.toLowerCase();
    const lowerBase = this.basePath.toLowerCase();
    const lowerBaseWithoutSlash = baseWithoutTrailingSlash.toLowerCase();

    if (lowerPathname === lowerBaseWithoutSlash || lowerPathname === lowerBase) {
      return '';
    }
    if (lowerPathname.startsWith(lowerBase)) {
      return pathname.slice(this.basePath.length);
    }

    return pathname.replace(/^\/+/, '');
  }

  /**
   * 画面位置を相対パス文字列（先頭スラッシュなし）へ変換します。
   */
  private toRelativePath(location: AppLocation): string {
    switch (location.route) {
      case PageRoute.HOME:
        return '';
      case PageRoute.GAMES:
        return 'games';
      case PageRoute.BRAIN_PUZZLE:
        return 'category/brain-puzzle';
      case PageRoute.ACTION_REFLEX:
        return 'category/action-reflex';
      case PageRoute.LUCK:
        return 'category/luck';
      case PageRoute.GAME_DETAIL:
        return `games/${location.gameId}`;
      case PageRoute.ABOUT:
        return 'about';
      case PageRoute.PRIVACY:
        return 'privacy';
      case PageRoute.CONTACT:
        return 'contact';
      case PageRoute.TERMS:
        return 'terms';
      default:
        return '';
    }
  }

  /**
   * 相対パス文字列を検証済みの AppLocation へパースします。
   */
  private parseRelativePath(rawRelativePath: string): AppLocation {
    const cleaned = rawRelativePath
      .split('?')[0]
      .split('#')[0]
      .replace(/^\/+|\/+$/g, '');

    if (!cleaned) {
      return this.createDefaultLocation();
    }

    const segments = cleaned
      .split('/')
      .filter((segment) => segment.length > 0)
      .map((segment) => {
        try {
          return decodeURIComponent(segment);
        } catch {
          return segment;
        }
      });

    const [first, second] = segments;

    if (first === 'games') {
      if (second && this.validGameIds.has(second)) {
        return {
          route: PageRoute.GAME_DETAIL,
          gameId: second as GameId,
        };
      }
      return {
        route: PageRoute.GAMES,
        gameId: GameId.FORTUNE_WHEEL,
      };
    }

    if (first === 'category') {
      if (second === 'brain-puzzle') {
        return { route: PageRoute.BRAIN_PUZZLE, gameId: GameId.FORTUNE_WHEEL };
      }
      if (second === 'action-reflex') {
        return { route: PageRoute.ACTION_REFLEX, gameId: GameId.FORTUNE_WHEEL };
      }
      if (second === 'luck') {
        return { route: PageRoute.LUCK, gameId: GameId.FORTUNE_WHEEL };
      }
      return { route: PageRoute.GAMES, gameId: GameId.FORTUNE_WHEEL };
    }

    if (first === 'brain-puzzle') {
      return { route: PageRoute.BRAIN_PUZZLE, gameId: GameId.FORTUNE_WHEEL };
    }
    if (first === 'action-reflex') {
      return { route: PageRoute.ACTION_REFLEX, gameId: GameId.FORTUNE_WHEEL };
    }
    if (first === 'luck') {
      return { route: PageRoute.LUCK, gameId: GameId.FORTUNE_WHEEL };
    }
    if (first === 'about') {
      return { route: PageRoute.ABOUT, gameId: GameId.FORTUNE_WHEEL };
    }
    if (first === 'privacy') {
      return { route: PageRoute.PRIVACY, gameId: GameId.FORTUNE_WHEEL };
    }
    if (first === 'contact') {
      return { route: PageRoute.CONTACT, gameId: GameId.FORTUNE_WHEEL };
    }
    if (first === 'terms') {
      return { route: PageRoute.TERMS, gameId: GameId.FORTUNE_WHEEL };
    }

    return this.createDefaultLocation();
  }

  /**
   * ハッシュフォールバック方式でURLを更新します。
   */
  private applyHashUrl(location: AppLocation, replace: boolean): void {
    try {
      const relativeSegment = this.toRelativePath(location);
      const nextHash = `#/${relativeSegment}`;
      if (window.location.hash === nextHash) {
        return;
      }

      if (replace) {
        const url = new URL(window.location.href);
        url.hash = nextHash;
        window.location.replace(url.toString());
      } else {
        window.location.hash = nextHash;
      }
    } catch (error) {
      console.error('[RouterService] ハッシュURLの更新に失敗しました:', error);
    }
  }
}

export const routerService = new RouterService();
