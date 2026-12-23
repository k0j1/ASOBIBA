/**
 * SNSシェア・画像保存・クリップボード連携サービスクラス（厳格なOOP設計）
 * Web Share API（画像ファイル添付）による X・Instagram への共有、
 * および未対応ブラウザ向けの画像保存＋投稿テキスト自動コピーを一元管理します。
 */

import { AppConfig } from './AppConfig';
import type { GameResultSharePayload, GeneratedResultCard } from './ResultCardImageGenerator';

export interface ShareActionFeedback {
  readonly ok: boolean;
  readonly message: string;
}

export class SocialShareService {
  /**
   * X / Instagram 投稿用の日本語キャプションとハッシュタグを組み立てます。
   */
  public buildShareText(payload: GameResultSharePayload): string {
    const statSummary = payload.stats
      .slice(0, 3)
      .map((s) => `${s.label}:${s.value}`)
      .join(' / ');

    const tagSet = new Set<string>(['ASOBIBA', 'あそびば', 'ミニゲーム']);
    for (const tag of payload.hashtags ?? []) {
      const cleaned = tag.replace(/^#+/, '').trim();
      if (cleaned) {
        tagSet.add(cleaned);
      }
    }
    const hashtagsLine = Array.from(tagSet)
      .map((tag) => `#${tag}`)
      .join(' ');

    const lines = [
      `【${AppConfig.SITE_NAME}｜${payload.gameTitle}】`,
      `${payload.primaryLabel}：${payload.primaryResult}`,
      statSummary ? statSummary : '',
      payload.comment,
      AppConfig.SITE_URL,
      hashtagsLine,
    ].filter((line) => line.length > 0);

    return lines.join('\n');
  }

  /**
   * 端末が画像ファイル付きの Web Share API（X・Instagramアプリへの直接共有）に対応しているか判定します。
   */
  public canNativeShareFile(file: File | null): boolean {
    try {
      if (!file || typeof navigator === 'undefined') {
        return false;
      }
      if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
        return false;
      }
      return navigator.canShare({ files: [file] });
    } catch {
      return false;
    }
  }

  /**
   * クリップボードへの画像コピーに対応しているか判定します。
   */
  public canCopyImageToClipboard(): boolean {
    try {
      return (
        typeof navigator !== 'undefined' &&
        typeof navigator.clipboard?.write === 'function' &&
        typeof ClipboardItem !== 'undefined'
      );
    } catch {
      return false;
    }
  }

  /**
   * 画像つきで X・Instagram へシェアします。
   * Web Share API（画像添付）対応環境では共有シートを直接起動し、
   * 未対応環境（一部PCブラウザ等）では画像保存＋投稿テキストコピーを自動実行します。
   */
  public async shareResultWithImage(
    payload: GameResultSharePayload,
    card: GeneratedResultCard
  ): Promise<ShareActionFeedback> {
    if (this.canNativeShareFile(card.file)) {
      try {
        await navigator.share({
          title: `${AppConfig.SITE_NAME}｜${payload.gameTitle}`,
          text: this.buildShareText(payload),
          files: [card.file],
        });
        return {
          ok: true,
          message: '共有シートを開きました！XやInstagramを選んで投稿してください。',
        };
      } catch (error) {
        // ユーザーによる共有キャンセルは正常系として静かに扱う
        if (error instanceof DOMException && error.name === 'AbortError') {
          return {
            ok: true,
            message: '共有をキャンセルしました。',
          };
        }
        console.error('[SocialShareService] Web Share API の共有に失敗しました:', error);
      }
    }

    // 直接シェア未対応または失敗時の安全なフォールバック（画像保存＋投稿テキストコピー）
    const saveResult = this.downloadCardImage(card);
    const copyResult = await this.copyCaption(payload);

    if (saveResult.ok && copyResult.ok) {
      return {
        ok: true,
        message:
          '結果画像を保存＆投稿用テキストをコピーしました！XやInstagramの投稿画面で画像を添付し、本文を貼り付けてシェアしてください。',
      };
    }
    if (saveResult.ok) {
      return {
        ok: true,
        message: '結果画像を保存しました！XやInstagramの投稿画面から画像を選んでシェアしてください。',
      };
    }
    return {
      ok: false,
      message: '直接シェアできなかったため、プレビュー画像を長押し保存してXやInstagramから投稿してください。',
    };
  }

  /**
   * 生成した PNG リザルト画像を端末へダウンロード保存します。
   */
  public downloadCardImage(card: GeneratedResultCard): ShareActionFeedback {
    try {
      if (typeof document === 'undefined') {
        return { ok: false, message: '画像を保存できませんでした。' };
      }

      const objectUrl = URL.createObjectURL(card.blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = card.fileName;
      anchor.rel = 'noopener';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      window.setTimeout(() => {
        try {
          URL.revokeObjectURL(objectUrl);
        } catch {
          // 既に解放済みの場合は無視
        }
      }, 2000);

      return {
        ok: true,
        message: '結果画像を保存しました！XやInstagramの投稿に添付できます。',
      };
    } catch (error) {
      console.error('[SocialShareService] 画像のダウンロードに失敗しました:', error);
      return {
        ok: false,
        message: '画像の保存に失敗しました。プレビュー画像を長押しして保存してください。',
      };
    }
  }

  /**
   * 投稿用キャプション（結果＋ハッシュタグ）をクリップボードへコピーします。
   */
  public async copyCaption(payload: GameResultSharePayload): Promise<ShareActionFeedback> {
    const text = this.buildShareText(payload);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return {
          ok: true,
          message: '投稿用テキストとハッシュタグをコピーしました！',
        };
      }
      return this.copyTextFallback(text);
    } catch (error) {
      console.warn('[SocialShareService] Clipboard API が使えないためフォールバック実行:', error);
      return this.copyTextFallback(text);
    }
  }

  /**
   * PNG 画像をクリップボードへコピーします。
   */
  public async copyCardImage(card: GeneratedResultCard): Promise<ShareActionFeedback> {
    try {
      if (!this.canCopyImageToClipboard()) {
        return {
          ok: false,
          message: 'このブラウザは画像コピーに未対応です。「画像を保存」をお使いください。',
        };
      }
      const item = new ClipboardItem({ 'image/png': card.blob });
      await navigator.clipboard.write([item]);
      return {
        ok: true,
        message: '画像をコピーしました！Xなどの投稿画面でそのまま貼り付けできます。',
      };
    } catch (error) {
      console.error('[SocialShareService] 画像のクリップボードコピーに失敗しました:', error);
      return {
        ok: false,
        message: '画像のコピーに失敗しました。「画像を保存」から添付してください。',
      };
    }
  }

  /**
   * 非SSL環境や一部モバイルブラウザ向けのテキストコピーフォールバック
   */
  private copyTextFallback(text: string): ShareActionFeedback {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', 'true');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const succeeded = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (succeeded) {
        return {
          ok: true,
          message: '投稿用テキストとハッシュタグをコピーしました！',
        };
      }
      return {
        ok: false,
        message: 'コピーに失敗しました。',
      };
    } catch (error) {
      console.error('[SocialShareService] フォールバックコピーに失敗しました:', error);
      return {
        ok: false,
        message: 'コピーに失敗しました。',
      };
    }
  }
}

export const socialShareService = new SocialShareService();
