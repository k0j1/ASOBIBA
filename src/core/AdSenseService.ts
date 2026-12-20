/**
 * Google AdSense 広告管理サービス（OOP）
 * スクリプトの読み込み確認、React SPA における重複 push 防止、
 * 広告ブロッカーやオフライン環境でのエラー耐性をカプセル化します。
 */

export interface AdSenseUnitConfig {
  readonly client: string;
  readonly slot: string;
  readonly format: string;
  readonly layoutKey: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export class AdSenseService {
  /** ASOBIBA 標準の Google AdSense インフィード／流体広告ユニット設定 */
  public static readonly DEFAULT_CONFIG: AdSenseUnitConfig = {
    client: 'ca-pub-2980262928639137',
    slot: '8493248748',
    format: 'fluid',
    layoutKey: '-6k+ez-7-6k+cs',
  };

  private static readonly SCRIPT_BASE_URL =
    'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';

  /** 同一 <ins> 要素への重複 push を防ぐための弱参照セット */
  private readonly initializedElements = new WeakSet<HTMLElement>();

  /**
   * ページ内に Google AdSense スクリプトが存在するか確認し、未読み込みの場合は安全に追加します。
   */
  public ensureScriptLoaded(client: string = AdSenseService.DEFAULT_CONFIG.client): void {
    try {
      if (typeof document === 'undefined' || !document.head) {
        return;
      }
      const existing = document.querySelector<HTMLScriptElement>(
        `script[src*="${AdSenseService.SCRIPT_BASE_URL}"]`
      );
      if (existing) {
        return;
      }
      const script = document.createElement('script');
      script.async = true;
      script.src = `${AdSenseService.SCRIPT_BASE_URL}?client=${encodeURIComponent(client)}`;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    } catch (error) {
      console.error('[AdSenseService] AdSenseスクリプトの初期化に失敗しました:', error);
    }
  }

  /**
   * 指定された <ins class="adsbygoogle"> 要素に対して広告描画を1回だけリクエストします。
   */
  public requestAd(
    insElement: HTMLElement | null,
    client: string = AdSenseService.DEFAULT_CONFIG.client
  ): boolean {
    try {
      if (typeof window === 'undefined' || !insElement) {
        return false;
      }

      // すでに初期化済み、または AdSense 側でステータス付与済みの場合は重複 push を回避
      if (
        this.initializedElements.has(insElement) ||
        insElement.getAttribute('data-adsbygoogle-status')
      ) {
        return false;
      }

      this.ensureScriptLoaded(client);
      this.initializedElements.add(insElement);

      const queue = window.adsbygoogle ?? [];
      window.adsbygoogle = queue;
      queue.push({});
      return true;
    } catch (error) {
      console.error('[AdSenseService] 広告リクエストの実行に失敗しました:', error);
      return false;
    }
  }
}

export const adSenseService = new AdSenseService();
