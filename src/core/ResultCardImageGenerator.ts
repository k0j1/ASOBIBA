/**
 * ゲーム結果シェア用カード画像ジェネレータークラス（厳格なOOP設計）
 * HTML5 Canvas を用いて X / Instagram 投稿に最適な正方形（1080×1080）PNG リザルトカードを動的生成します。
 * すべての配色・フォント定義は単一のグローバルテーマ（ASOBIBA_THEME / PIXEL_ART_PALETTE）から参照します。
 */

import { AppConfig } from './AppConfig';
import { ASOBIBA_THEME, PIXEL_ART_PALETTE } from '../theme/theme';

export type ShareCardThemeVariant = 'default' | 'tarot';

export interface ShareResultStat {
  readonly label: string;
  readonly value: string;
}

export interface GameResultSharePayload {
  /** ゲーム固有ID（ファイル名やハッシュタグ生成に使用） */
  readonly gameId: string;
  /** ゲーム表示名 */
  readonly gameTitle: string;
  /** リザルト種別バッジ（例：CLEAR! / GAME OVER / 今日の運勢） */
  readonly badgeLabel: string;
  /** 最も大きく強調するメイン結果（例：1,240 pt / 大吉 / 8連勝） */
  readonly primaryResult: string;
  /** メイン結果の補助ラベル（例：最終スコア / 引いたカード） */
  readonly primaryLabel: string;
  /** 結果カードに表示する詳細指標（最大4件） */
  readonly stats: readonly ShareResultStat[];
  /** 結果カード下部に表示するコメント・ひとこと */
  readonly comment: string;
  /** SNS投稿時のハッシュタグ候補（# なし配列） */
  readonly hashtags?: readonly string[];
  /** カードのビジュアルテーマ（通常RPG調 / タロット神秘調） */
  readonly themeVariant?: ShareCardThemeVariant;
  /** メイン結果カード上部のアクセント色（テーマトークン色推奨） */
  readonly accentColor?: string;
}

export interface GeneratedResultCard {
  readonly width: number;
  readonly height: number;
  readonly dataUrl: string;
  readonly blob: Blob;
  readonly file: File;
  readonly fileName: string;
}

export class ResultCardImageGenerator {
  private static readonly CARD_SIZE = 1080;

  /**
   * 結果ペイロードから正方形（1080×1080）の高解像度 PNG リザルトカードを生成します。
   */
  public async generate(payload: GameResultSharePayload): Promise<GeneratedResultCard> {
    try {
      if (typeof document === 'undefined') {
        throw new Error('ブラウザ環境ではないため画像を生成できません。');
      }

      // Webフォント読み込み完了を安全に待機（タイムアウト保護付き）
      await this.waitForFontsSafely();

      const size = ResultCardImageGenerator.CARD_SIZE;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas 2D コンテキストの取得に失敗しました。');
      }

      const isTarot = payload.themeVariant === 'tarot';
      if (isTarot) {
        this.drawTarotBackdrop(ctx, size, size);
      } else {
        this.drawFantasyBackdrop(ctx, size, size);
      }

      this.drawOuterFrame(ctx, size, size, isTarot);
      this.drawTopBrandHeader(ctx, size, isTarot);
      this.drawMainResultCard(ctx, size, payload, isTarot);
      this.drawBottomFooter(ctx, size, size, isTarot);

      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const blob = await this.canvasToBlob(canvas, dataUrl);
      const fileName = this.buildFileName(payload.gameId);
      const file = new File([blob], fileName, { type: 'image/png' });

      return {
        width: size,
        height: size,
        dataUrl,
        blob,
        file,
        fileName,
      };
    } catch (error) {
      console.error('[ResultCardImageGenerator] リザルト画像の生成に失敗しました:', error);
      throw error instanceof Error
        ? error
        : new Error('結果画像の生成中にエラーが発生しました。');
    }
  }

  /**
   * Webフォントの準備を最大700msまで待機します（オフライン時でも描画をブロックしない）。
   */
  private async waitForFontsSafely(): Promise<void> {
    try {
      if (!('fonts' in document) || !document.fonts?.ready) {
        return;
      }
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => {
          window.setTimeout(resolve, 700);
        }),
      ]);
    } catch {
      // フォント待機失敗時はシステムフォントへ安全にフォールバック
    }
  }

  /**
   * Canvas から Blob を安全に変換します。
   */
  private canvasToBlob(canvas: HTMLCanvasElement, fallbackDataUrl: string): Promise<Blob> {
    return new Promise((resolve, reject) => {
      try {
        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob((blob) => {
            if (blob) {
              resolve(blob);
            } else {
              try {
                resolve(this.dataUrlToBlob(fallbackDataUrl));
              } catch (convErr) {
                reject(convErr);
              }
            }
          }, 'image/png');
        } else {
          resolve(this.dataUrlToBlob(fallbackDataUrl));
        }
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * DataURL から Blob を生成するフォールバック変換
   */
  private dataUrlToBlob(dataUrl: string): Blob {
    const parts = dataUrl.split(',');
    const byteString = atob(parts[1] ?? '');
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uint8 = new Uint8Array(arrayBuffer);
    for (let i = 0; i < byteString.length; i += 1) {
      uint8[i] = byteString.charCodeAt(i);
    }
    return new Blob([arrayBuffer], { type: 'image/png' });
  }

  /**
   * 安全なPNGファイル名を生成します。
   */
  private buildFileName(gameId: string): string {
    const safeId = gameId.replace(/[^a-zA-Z0-9_-]/g, '');
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `asobiba-${safeId || 'result'}-${y}${m}${d}.png`;
  }

  /**
   * 通常ASOBIBAファンタジー背景（青空＋草原＋キラキラ星ドット）を描画します。
   */
  private drawFantasyBackdrop(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {
    const { colors } = ASOBIBA_THEME;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, colors.heroSkyTop);
    skyGrad.addColorStop(0.42, colors.heroSkyMid);
    skyGrad.addColorStop(0.74, colors.pageBg);
    skyGrad.addColorStop(1, colors.pageBgSubtle);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // 放射状のやわらかい光輪
    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.34,
      60,
      width * 0.5,
      height * 0.34,
      width * 0.72
    );
    glow.addColorStop(0, colors.spotlightWarm);
    glow.addColorStop(1, 'rgba(255, 248, 231, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // 雲シルエット
    ctx.save();
    ctx.fillStyle = PIXEL_ART_PALETTE.cloud;
    ctx.globalAlpha = 0.72;
    this.drawCloud(ctx, width * 0.14, height * 0.11, 1.1);
    this.drawCloud(ctx, width * 0.84, height * 0.14, 0.95);
    this.drawCloud(ctx, width * 0.18, height * 0.87, 0.8);
    this.drawCloud(ctx, width * 0.85, height * 0.85, 0.9);
    ctx.restore();

    // 下部のピクセル草原ライン
    const grassHeight = Math.round(height * 0.085);
    const grassY = height - grassHeight;
    ctx.fillStyle = colors.heroGrassLight;
    ctx.fillRect(0, grassY, width, grassHeight);
    ctx.fillStyle = colors.heroGrassMid;
    ctx.fillRect(0, grassY + 18, width, grassHeight - 18);
    ctx.fillStyle = colors.heroGrassDark;
    ctx.fillRect(0, height - 22, width, 22);

    // キラキラ星デコレーション
    this.drawSparkleCluster(ctx, width, height, false);
  }

  /**
   * タロット占い専用の神秘的な夜空・星屑背景を描画します。
   */
  private drawTarotBackdrop(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {
    const { colors } = ASOBIBA_THEME;
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, colors.tarotBgDeep);
    bgGrad.addColorStop(0.5, colors.tarotBgMid);
    bgGrad.addColorStop(1, colors.tarotBgDeep);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 魔法陣風の同心円装飾
    ctx.save();
    ctx.strokeStyle = colors.tarotGold;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.48, width * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([12, 14]);
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.48, width * 0.37, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    this.drawSparkleCluster(ctx, width, height, true);
  }

  /**
   * 外周のRPG額縁フレームを描画します。
   */
  private drawOuterFrame(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    isTarot: boolean
  ): void {
    const { colors } = ASOBIBA_THEME;
    const pad = 28;
    ctx.save();
    ctx.strokeStyle = isTarot ? colors.tarotGold : colors.cardBorderStrong;
    ctx.lineWidth = 6;
    this.roundRectPath(ctx, pad, pad, width - pad * 2, height - pad * 2, 34);
    ctx.stroke();

    ctx.strokeStyle = isTarot ? colors.tarotGoldSoft : colors.wheelGoldRimInner;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    this.roundRectPath(ctx, pad + 10, pad + 10, width - (pad + 10) * 2, height - (pad + 10) * 2, 26);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * 上部の ASOBIBA ロゴヘッダーを描画します。
   */
  private drawTopBrandHeader(
    ctx: CanvasRenderingContext2D,
    width: number,
    isTarot: boolean
  ): void {
    const { colors, typography } = ASOBIBA_THEME;
    const topY = 74;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // サイトロゴタイトル（アウトライン付き）
    ctx.font = `900 52px ${typography.fontFamilyBase}`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = isTarot ? colors.tarotBgDeep : colors.textOutlineBrown;
    ctx.strokeText(`${AppConfig.SITE_NAME} ${AppConfig.SITE_NAME_JA}`, width / 2, topY);
    ctx.fillStyle = isTarot ? colors.tarotGold : colors.textLogoGold;
    ctx.fillText(`${AppConfig.SITE_NAME} ${AppConfig.SITE_NAME_JA}`, width / 2, topY);

    // サブコピー
    ctx.font = `700 22px ${typography.fontFamilyBase}`;
    ctx.fillStyle = isTarot ? colors.tarotTextMuted : colors.textOutlineBrown;
    ctx.fillText(AppConfig.CATCHPHRASE, width / 2, topY + 46);
    ctx.restore();
  }

  /**
   * 中央のメインリザルトカード（リボン見出し・強調スコア・詳細指標・コメント）を描画します。
   */
  private drawMainResultCard(
    ctx: CanvasRenderingContext2D,
    width: number,
    payload: GameResultSharePayload,
    isTarot: boolean
  ): void {
    const { colors, typography } = ASOBIBA_THEME;

    const cardX = 68;
    const cardW = width - cardX * 2;
    const cardY = 162;
    const cardH = 756;

    // カード本体の影＋背景
    ctx.save();
    ctx.shadowColor = isTarot ? 'rgba(0, 0, 0, 0.45)' : 'rgba(91, 40, 9, 0.22)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = isTarot ? colors.tarotSurface : colors.cardBg;
    this.roundRectPath(ctx, cardX, cardY, cardW, cardH, 36);
    ctx.fill();
    ctx.restore();

    // カード枠線
    ctx.save();
    ctx.strokeStyle = isTarot ? colors.tarotGold : colors.cardBorderStrong;
    ctx.lineWidth = 6;
    this.roundRectPath(ctx, cardX, cardY, cardW, cardH, 36);
    ctx.stroke();
    ctx.restore();

    // 上部リボン（ゲーム名）
    const ribbonW = Math.min(cardW - 84, 700);
    const ribbonH = 72;
    const ribbonX = (width - ribbonW) / 2;
    const ribbonY = cardY - ribbonH / 2 + 8;

    const ribbonGrad = ctx.createLinearGradient(0, ribbonY, 0, ribbonY + ribbonH);
    if (isTarot) {
      ribbonGrad.addColorStop(0, colors.ribbonPurpleTop);
      ribbonGrad.addColorStop(1, colors.ribbonPurpleBottom);
    } else {
      ribbonGrad.addColorStop(0, colors.ribbonOrangeTop);
      ribbonGrad.addColorStop(1, colors.ribbonOrangeBottom);
    }

    ctx.save();
    ctx.fillStyle = ribbonGrad;
    this.roundRectPath(ctx, ribbonX, ribbonY, ribbonW, ribbonH, 22);
    ctx.fill();
    ctx.strokeStyle = isTarot ? colors.tarotGold : colors.ribbonOrangeBorder;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 34px ${typography.fontFamilyBase}`;
    ctx.fillStyle = colors.textInverse;
    ctx.fillText(payload.gameTitle, width / 2, ribbonY + ribbonH / 2 + 1, ribbonW - 44);
    ctx.restore();

    // リザルト種別バッジ（例: CLEAR! / 今日のタロット）
    const badgeY = ribbonY + ribbonH + 44;
    const badgeText = payload.badgeLabel;
    ctx.save();
    ctx.font = `900 24px ${typography.fontFamilyBase}`;
    const badgeTextWidth = ctx.measureText(badgeText).width;
    const badgeW = Math.min(cardW - 80, Math.max(220, badgeTextWidth + 68));
    const badgeH = 44;
    const badgeX = (width - badgeW) / 2;

    const badgeFill = payload.accentColor || (isTarot ? colors.tarotGold : colors.pinkBtnBottom);
    ctx.fillStyle = badgeFill;
    this.roundRectPath(ctx, badgeX, badgeY - badgeH / 2, badgeW, badgeH, 999);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isTarot ? colors.tarotBgDeep : colors.textInverse;
    ctx.fillText(badgeText, width / 2, badgeY + 1, badgeW - 30);
    ctx.restore();

    // メイン結果ハイライトボックス
    const heroBoxX = cardX + 46;
    const heroBoxW = cardW - 92;
    const heroBoxY = badgeY + 42;
    const heroBoxH = 210;

    ctx.save();
    const heroGrad = ctx.createLinearGradient(heroBoxX, heroBoxY, heroBoxX, heroBoxY + heroBoxH);
    if (isTarot) {
      heroGrad.addColorStop(0, colors.tarotBgMid);
      heroGrad.addColorStop(1, colors.tarotBgDeep);
    } else {
      heroGrad.addColorStop(0, colors.cardBgTint);
      heroGrad.addColorStop(1, colors.pageBgSubtle);
    }
    ctx.fillStyle = heroGrad;
    this.roundRectPath(ctx, heroBoxX, heroBoxY, heroBoxW, heroBoxH, 28);
    ctx.fill();
    ctx.strokeStyle = isTarot ? colors.tarotGold : colors.dividerGold;
    ctx.lineWidth = 4;
    ctx.stroke();

    // メイン結果ラベル
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 24px ${typography.fontFamilyBase}`;
    ctx.fillStyle = isTarot ? colors.tarotGoldSoft : colors.textSecondary;
    ctx.fillText(payload.primaryLabel, width / 2, heroBoxY + 46, heroBoxW - 48);

    // メイン結果値（文字長に応じて自動サイズ調整）
    const primaryFontSize = this.computeResponsiveFontSize(payload.primaryResult, 84, 44);
    ctx.font = `900 ${primaryFontSize}px ${typography.fontFamilyBase}`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = isTarot ? colors.tarotBgDeep : colors.cardBg;
    ctx.strokeText(payload.primaryResult, width / 2, heroBoxY + 132, heroBoxW - 56);
    ctx.fillStyle = isTarot
      ? colors.tarotGold
      : payload.accentColor || colors.ribbonIndigoBottom;
    ctx.fillText(payload.primaryResult, width / 2, heroBoxY + 132, heroBoxW - 56);
    ctx.restore();

    // 詳細スタッツグリッド（最大4項目）
    const visibleStats = payload.stats.slice(0, 4);
    const statsTopY = heroBoxY + heroBoxH + 32;
    const statCount = Math.max(visibleStats.length, 1);
    const cols = Math.min(statCount, 3);
    const rows = Math.ceil(visibleStats.length / cols);
    const gap = 18;
    const statW = (heroBoxW - gap * (cols - 1)) / cols;
    const statH = rows > 1 ? 104 : 124;

    visibleStats.forEach((stat, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = heroBoxX + col * (statW + gap);
      const y = statsTopY + row * (statH + gap);

      ctx.save();
      ctx.fillStyle = isTarot ? colors.tarotBgDeep : colors.pageBg;
      this.roundRectPath(ctx, x, y, statW, statH, 20);
      ctx.fill();
      ctx.strokeStyle = isTarot ? colors.tarotGold : colors.cardBorder;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 20px ${typography.fontFamilyBase}`;
      ctx.fillStyle = isTarot ? colors.tarotTextMuted : colors.textMuted;
      ctx.fillText(stat.label, x + statW / 2, y + statH * 0.32, statW - 24);

      ctx.font = `900 32px ${typography.fontFamilyBase}`;
      ctx.fillStyle = isTarot ? colors.tarotText : colors.textPrimary;
      ctx.fillText(stat.value, x + statW / 2, y + statH * 0.68, statW - 24);
      ctx.restore();
    });

    // ひとことコメント枠
    const statsBottomY = statsTopY + rows * statH + Math.max(0, rows - 1) * gap;
    const commentY = statsBottomY + 28;
    const commentBottomLimit = cardY + cardH - 30;
    const commentH = Math.max(128, commentBottomLimit - commentY);

    ctx.save();
    ctx.fillStyle = isTarot ? colors.tarotBgMid : colors.newTrayBg;
    this.roundRectPath(ctx, heroBoxX, commentY, heroBoxW, commentH, 22);
    ctx.fill();
    ctx.strokeStyle = isTarot ? colors.tarotGoldSoft : colors.newTrayBorder;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const commentFontSize = 24;
    ctx.font = `800 ${commentFontSize}px ${typography.fontFamilyBase}`;
    ctx.fillStyle = isTarot ? colors.tarotText : colors.textPrimary;

    const wrappedLines = this.wrapText(ctx, payload.comment, heroBoxW - 60, 3);
    const lineHeight = commentFontSize * 1.48;
    const totalTextH = wrappedLines.length * lineHeight;
    const startTextY = commentY + (commentH - totalTextH) / 2 + lineHeight / 2;

    wrappedLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startTextY + idx * lineHeight);
    });
    ctx.restore();
  }

  /**
   * 下部のプレイ日付・ハッシュタグ・ブランドフッターを描画します。
   */
  private drawBottomFooter(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    isTarot: boolean
  ): void {
    const { colors, typography } = ASOBIBA_THEME;
    const footerY = height - 84;

    const now = new Date();
    const dateLabel = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 24px ${typography.fontFamilyBase}`;
    ctx.fillStyle = isTarot ? colors.tarotGoldSoft : colors.textInverse;
    ctx.lineWidth = 6;
    ctx.strokeStyle = isTarot ? colors.tarotBgDeep : colors.textOutlineBrown;
    const footerLine = `#ASOBIBA  #あそびば  •  ${dateLabel}`;
    ctx.strokeText(footerLine, width / 2, footerY);
    ctx.fillText(footerLine, width / 2, footerY);

    ctx.font = `700 18px ${typography.fontFamilyBase}`;
    ctx.fillStyle = isTarot ? colors.tarotTextMuted : colors.textInverse;
    ctx.strokeText(`ブラウザですぐ遊べるミニゲーム広場  Ver.${AppConfig.VERSION}`, width / 2, footerY + 34);
    ctx.fillText(`ブラウザですぐ遊べるミニゲーム広場  Ver.${AppConfig.VERSION}`, width / 2, footerY + 34);
    ctx.restore();
  }

  /**
   * 雲の丸シルエットを描画します。
   */
  private drawCloud(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number): void {
    ctx.beginPath();
    ctx.arc(cx - 42 * scale, cy + 8 * scale, 28 * scale, 0, Math.PI * 2);
    ctx.arc(cx, cy - 8 * scale, 38 * scale, 0, Math.PI * 2);
    ctx.arc(cx + 44 * scale, cy + 6 * scale, 30 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * 4点星キラキラ装飾を四隅に散りばめます。
   */
  private drawSparkleCluster(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    isTarot: boolean
  ): void {
    const spots: readonly [number, number, number][] = [
      [0.11, 0.16, 18],
      [0.89, 0.18, 22],
      [0.08, 0.52, 14],
      [0.92, 0.54, 16],
      [0.13, 0.84, 18],
      [0.87, 0.82, 20],
    ];
    ctx.save();
    ctx.fillStyle = isTarot ? ASOBIBA_THEME.colors.tarotGold : PIXEL_ART_PALETTE.goldLight;
    for (const [rx, ry, size] of spots) {
      this.drawFourPointStar(ctx, width * rx, height * ry, size);
    }
    ctx.restore();
  }

  /**
   * 4点星を描画します。
   */
  private drawFourPointStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number
  ): void {
    const inner = radius * 0.34;
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx + inner, cy - inner);
    ctx.lineTo(cx + radius, cy);
    ctx.lineTo(cx + inner, cy + inner);
    ctx.lineTo(cx, cy + radius);
    ctx.lineTo(cx - inner, cy + inner);
    ctx.lineTo(cx - radius, cy);
    ctx.lineTo(cx - inner, cy - inner);
    ctx.closePath();
    ctx.fill();
  }

  /**
   * 角丸矩形パスを構築します。
   */
  private roundRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ): void {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  /**
   * 文字列長に応じてメイン結果のフォントサイズを調整します。
   */
  private computeResponsiveFontSize(text: string, maxPx: number, minPx: number): number {
    const len = Array.from(text).length;
    if (len <= 6) {
      return maxPx;
    }
    if (len <= 10) {
      return Math.round(maxPx * 0.78);
    }
    if (len <= 15) {
      return Math.round(maxPx * 0.62);
    }
    return minPx;
  }

  /**
   * 日本語・英数字混在テキストを指定幅に収まるよう折り返します。
   */
  private wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    maxLines: number
  ): string[] {
    const chars = Array.from(text.trim());
    const lines: string[] = [];
    let current = '';

    for (const ch of chars) {
      if (ch === '\n') {
        lines.push(current);
        current = '';
        continue;
      }
      const next = current + ch;
      if (ctx.measureText(next).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
        if (lines.length === maxLines - 1) {
          break;
        }
      } else {
        current = next;
      }
    }

    if (current.length > 0 && lines.length < maxLines) {
      lines.push(current);
    }

    // 収まりきらなかった場合は末尾を省略記号に整形
    const usedLength = lines.join('').length;
    if (usedLength < chars.length && lines.length > 0) {
      const lastIndex = lines.length - 1;
      lines[lastIndex] = `${lines[lastIndex].slice(0, -1)}…`;
    }

    return lines;
  }
}

export const resultCardImageGenerator = new ResultCardImageGenerator();
