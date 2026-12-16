/**
 * 起動時スプラッシュ画面のページ読み込み完了監視サービス（厳格OOP）
 * ブラウザの window load イベント、Webフォント、主要画像アセットの読み込み完了を統合監視し、
 * 最小表示時間とフェイルセーフ上限時間を保証したうえでスプラッシュ終了タイミングを通知します。
 */

import { AppConfig } from './AppConfig';

export interface SplashWaitOptions {
  /** キャッシュヒット時にも不自然な一瞬のチラつきを防ぐ最小表示時間（ms） */
  readonly minDisplayMs?: number;
  /** 通信遅延・オフライン時でもアプリ操作不能を防ぐフェイルセーフ最大待機時間（ms） */
  readonly maxWaitMs?: number;
}

export class SplashLoaderService {
  private static readonly DEFAULT_MIN_DISPLAY_MS = 850;
  private static readonly DEFAULT_MAX_WAIT_MS = 5000;

  /**
   * 起動時に先読みを完了させたい主要アセットURL一覧を返します。
   */
  public getCriticalAssetUrls(): readonly string[] {
    return [
      AppConfig.resolvePublicAsset(AppConfig.SPLASH_ASSETS.logo),
      AppConfig.resolvePublicAsset(AppConfig.HERO_ASSETS.background),
      AppConfig.resolvePublicAsset(AppConfig.HERO_ASSETS.boyCharacter),
      AppConfig.resolvePublicAsset(AppConfig.HERO_ASSETS.catCharacter),
      AppConfig.resolvePublicAsset(AppConfig.FEATURED_ASSETS.wizardCharacter),
    ];
  }

  /**
   * ページ全体の読み込み完了（load + フォント + 主要画像）と最小表示時間を待機します。
   * 呼び出し元のアンマウント時にキャンセル可能な関数と Promise を返します。
   */
  public waitUntilPageReady(options: SplashWaitOptions = {}): {
    readonly promise: Promise<void>;
    readonly cancel: () => void;
  } {
    const minDisplayMs = options.minDisplayMs ?? SplashLoaderService.DEFAULT_MIN_DISPLAY_MS;
    const maxWaitMs = options.maxWaitMs ?? SplashLoaderService.DEFAULT_MAX_WAIT_MS;

    const cleanups: Array<() => void> = [];
    let cancelled = false;

    const minDelayPromise = new Promise<void>((resolve) => {
      const timerId = window.setTimeout(resolve, minDisplayMs);
      cleanups.push(() => window.clearTimeout(timerId));
    });

    const maxTimeoutPromise = new Promise<void>((resolve) => {
      const timerId = window.setTimeout(() => {
        if (!cancelled) {
          console.warn(
            '[SplashLoaderService] 読み込み上限時間に達したためスプラッシュ画面を終了します。'
          );
        }
        resolve();
      }, maxWaitMs);
      cleanups.push(() => window.clearTimeout(timerId));
    });

    const pageResourcesPromise = Promise.all([
      this.waitForWindowLoad(cleanups),
      this.waitForFontsReady(),
      this.preloadImages(this.getCriticalAssetUrls()),
    ])
      .then(() => undefined)
      .catch((error) => {
        console.error('[SplashLoaderService] ページ読み込み監視中にエラーが発生しました:', error);
      });

    const promise = Promise.all([
      minDelayPromise,
      Promise.race([pageResourcesPromise, maxTimeoutPromise]),
    ])
      .then(() => undefined)
      .catch((error) => {
        console.error('[SplashLoaderService] スプラッシュ待機処理でエラーが発生しました:', error);
      });

    const cancel = (): void => {
      cancelled = true;
      for (const cleanup of cleanups) {
        try {
          cleanup();
        } catch {
          // クリーンアップ時の例外は無視して安全に解放
        }
      }
      cleanups.length = 0;
    };

    return { promise, cancel };
  }

  /**
   * ブラウザの window load 完了を待機します。すでに complete の場合は即座に解決します。
   */
  private waitForWindowLoad(cleanups: Array<() => void>): Promise<void> {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return Promise.resolve();
    }
    if (document.readyState === 'complete') {
      return Promise.resolve();
    }

    return new Promise<void>((resolve) => {
      const handleLoad = (): void => {
        window.removeEventListener('load', handleLoad);
        resolve();
      };
      window.addEventListener('load', handleLoad, { once: true });
      cleanups.push(() => window.removeEventListener('load', handleLoad));
    });
  }

  /**
   * Webフォント（Google Fonts等）の読み込み完了を安全に待機します。
   */
  private waitForFontsReady(): Promise<void> {
    try {
      if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
        return document.fonts.ready.then(() => undefined).catch(() => undefined);
      }
    } catch (error) {
      console.warn('[SplashLoaderService] フォント読み込み状態の取得に失敗しました:', error);
    }
    return Promise.resolve();
  }

  /**
   * 指定された画像URL群を並列先読みします（個別失敗時も全体を止めず安全に継続）。
   */
  private preloadImages(urls: readonly string[]): Promise<void> {
    if (typeof Image === 'undefined') {
      return Promise.resolve();
    }

    const tasks = urls.map(
      (url) =>
        new Promise<void>((resolve) => {
          try {
            const img = new Image();
            img.onload = () => resolve();
            img.onerror = () => {
              console.warn('[SplashLoaderService] 画像の先読みに失敗しました:', url);
              resolve();
            };
            img.src = url;
            if (img.complete) {
              resolve();
            }
          } catch {
            resolve();
          }
        })
    );

    return Promise.all(tasks).then(() => undefined);
  }
}

export const splashLoaderService = new SplashLoaderService();
