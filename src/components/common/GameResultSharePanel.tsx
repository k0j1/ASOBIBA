/**
 * ゲーム結果画像シェアパネルコンポーネント（再利用可能な共通UI）
 * ゲーム終了後に生成された正方形PNGリザルト画像をプレビューし、
 * 「画像つきでX・Instagramへシェア」ボタンおよび画像保存・コピー機能を提供します。
 * 色・角丸・シャドウ・フォントはすべてグローバルテーマCSS変数（--asobiba-*）のみを使用します。
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  resultCardImageGenerator,
  type GameResultSharePayload,
  type GeneratedResultCard,
} from '../../core/ResultCardImageGenerator';
import { socialShareService } from '../../core/SocialShareService';

export interface GameResultSharePanelProps {
  readonly payload: GameResultSharePayload;
  readonly tone?: 'light' | 'dark';
  readonly className?: string;
}

export const GameResultSharePanel: React.FC<GameResultSharePanelProps> = ({
  payload,
  tone = 'light',
  className = '',
}) => {
  const [generatedCard, setGeneratedCard] = useState<GeneratedResultCard | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(true);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ readonly ok: boolean; readonly message: string } | null>(null);
  const [isPreviewExpanded, setIsPreviewExpanded] = useState<boolean>(false);

  // ペイロード内容の安定キー（同じ結果での不要な再描画を防止）
  const payloadSignature = useMemo(() => JSON.stringify(payload), [payload]);

  useEffect(() => {
    let cancelled = false;
    setIsGenerating(true);
    setGenerationError(null);

    resultCardImageGenerator
      .generate(payload)
      .then((card) => {
        if (!cancelled) {
          setGeneratedCard(card);
          setIsGenerating(false);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          console.error('[GameResultSharePanel] リザルト画像の生成エラー:', error);
          setGenerationError('結果画像の生成に失敗しました。再読み込みしてお試しください。');
          setIsGenerating(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [payloadSignature]);

  const canCopyImage = useMemo(() => socialShareService.canCopyImageToClipboard(), []);

  const showTransientFeedback = useCallback((ok: boolean, message: string) => {
    setFeedback({ ok, message });
  }, []);

  const handleShareWithImage = useCallback(async () => {
    if (!generatedCard) {
      return;
    }
    const result = await socialShareService.shareResultWithImage(payload, generatedCard);
    showTransientFeedback(result.ok, result.message);
  }, [generatedCard, payload, showTransientFeedback]);

  const handleDownload = useCallback(() => {
    if (!generatedCard) {
      return;
    }
    const result = socialShareService.downloadCardImage(generatedCard);
    showTransientFeedback(result.ok, result.message);
  }, [generatedCard, showTransientFeedback]);

  const handleCopyImage = useCallback(async () => {
    if (!generatedCard) {
      return;
    }
    const result = await socialShareService.copyCardImage(generatedCard);
    showTransientFeedback(result.ok, result.message);
  }, [generatedCard, showTransientFeedback]);

  const handleCopyCaption = useCallback(async () => {
    const result = await socialShareService.copyCaption(payload);
    showTransientFeedback(result.ok, result.message);
  }, [payload, showTransientFeedback]);

  const isDark = tone === 'dark';

  const containerStyle: React.CSSProperties = {
    backgroundColor: isDark ? 'var(--asobiba-tarot-surface)' : 'var(--asobiba-card-bg)',
    borderColor: isDark ? 'var(--asobiba-tarot-gold)' : 'var(--asobiba-card-border)',
    borderRadius: 'var(--asobiba-radius-lg)',
    boxShadow: 'var(--asobiba-shadow-card)',
    color: isDark ? 'var(--asobiba-tarot-text)' : 'var(--asobiba-text-primary)',
  };

  const subtleBoxStyle: React.CSSProperties = {
    backgroundColor: isDark ? 'var(--asobiba-tarot-bg-deep)' : 'var(--asobiba-page-bg)',
    borderColor: isDark ? 'var(--asobiba-tarot-gold)' : 'var(--asobiba-divider-gold)',
    borderRadius: 'var(--asobiba-radius-md)',
  };

  return (
    <section
      aria-label="ゲーム結果の画像シェア"
      className={`w-full border-[3px] p-4 sm:p-5 text-left ${className}`}
      style={containerStyle}
    >
      {/* ヘッダー */}
      <div className="flex items-center gap-2 mb-3">
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-full shrink-0"
          style={{
            backgroundColor: isDark ? 'var(--asobiba-tarot-gold)' : 'var(--asobiba-ribbon-orange-top)',
            color: isDark ? 'var(--asobiba-tarot-bg-deep)' : 'var(--asobiba-text-inverse)',
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10l4-4 4 4" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v10" />
          </svg>
        </span>
        <div>
          <h4
            className="text-sm sm:text-base font-black leading-tight"
            style={{
              color: isDark ? 'var(--asobiba-tarot-gold-soft)' : 'var(--asobiba-text-primary)',
            }}
          >
            結果を画像でシェアしよう！
          </h4>
          <p
            className="text-[11px] font-bold"
            style={{
              color: isDark ? 'var(--asobiba-tarot-text-muted)' : 'var(--asobiba-text-muted)',
            }}
          >
            X や Instagram にぴったりの結果カード画像を自動作成
          </p>
        </div>
      </div>

      {/* メイン領域：正方形プレビュー + シェアボタン */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* 生成画像プレビュー */}
        <div className="sm:col-span-5 flex flex-col items-center">
          <div
            className="w-full flex items-center justify-center border-2 p-2 overflow-hidden"
            style={subtleBoxStyle}
          >
            {isGenerating ? (
              <div
                className="w-full py-12 flex flex-col items-center justify-center gap-2 text-xs font-bold"
                style={{
                  color: isDark ? 'var(--asobiba-tarot-text-muted)' : 'var(--asobiba-text-muted)',
                }}
              >
                <span className="animate-pulse">結果カード画像を生成中...</span>
              </div>
            ) : generationError ? (
              <div
                className="w-full py-8 px-3 text-center text-xs font-bold"
                style={{ color: 'var(--asobiba-status-error)' }}
              >
                {generationError}
              </div>
            ) : generatedCard ? (
              <button
                type="button"
                onClick={() => setIsPreviewExpanded(true)}
                className="group relative block cursor-pointer focus:outline-none"
                title="クリックして結果画像を拡大表示"
              >
                <img
                  src={generatedCard.dataUrl}
                  alt={`${payload.gameTitle}の結果カード画像`}
                  className="block mx-auto object-contain max-h-[210px] transition-transform duration-200 group-hover:scale-[1.02]"
                  style={{ borderRadius: 'var(--asobiba-radius-sm)' }}
                />
                <span
                  className="mt-1.5 inline-block text-[11px] font-bold"
                  style={{
                    color: isDark ? 'var(--asobiba-tarot-gold-soft)' : 'var(--asobiba-text-muted)',
                  }}
                >
                  タップで拡大 / 長押し保存OK
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {/* シェアアクションボタン群 */}
        <div className="sm:col-span-7 flex flex-col gap-2.5">
          {/* メインCTA：画像つきでX・Instagramへシェア */}
          <button
            type="button"
            onClick={() => void handleShareWithImage()}
            disabled={!generatedCard}
            className="asobiba-btn-pink w-full py-3.5 px-4 text-sm sm:text-base font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            style={{ borderRadius: 'var(--asobiba-radius-md)' }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>画像つきでX・Instagramへシェア</span>
          </button>

          {/* 補助ボタン行（画像保存・画像コピー・文章コピー） */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!generatedCard}
              className="flex-1 min-w-[116px] py-2 px-3 text-xs font-extrabold border-2 flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:translate-y-0.5 disabled:opacity-60"
              style={{
                backgroundColor: isDark ? 'var(--asobiba-tarot-bg-deep)' : 'var(--asobiba-cream-bg)',
                borderColor: isDark ? 'var(--asobiba-tarot-gold)' : 'var(--asobiba-cream-border)',
                color: isDark ? 'var(--asobiba-tarot-text)' : 'var(--asobiba-text-primary)',
                borderRadius: 'var(--asobiba-radius-sm)',
                boxShadow: isDark ? 'none' : 'var(--asobiba-shadow-cream-btn)',
              }}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
              <span>画像を保存</span>
            </button>

            {canCopyImage && (
              <button
                type="button"
                onClick={() => void handleCopyImage()}
                disabled={!generatedCard}
                className="flex-1 min-w-[110px] py-2 px-3 text-xs font-extrabold border-2 flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:translate-y-0.5 disabled:opacity-60"
                style={{
                  backgroundColor: isDark ? 'var(--asobiba-tarot-bg-deep)' : 'var(--asobiba-card-bg-tint)',
                  borderColor: isDark ? 'var(--asobiba-tarot-gold)' : 'var(--asobiba-card-border)',
                  color: isDark ? 'var(--asobiba-tarot-text)' : 'var(--asobiba-text-primary)',
                  borderRadius: 'var(--asobiba-radius-sm)',
                }}
              >
                <span>画像をコピー</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleCopyCaption()}
              className="flex-1 min-w-[110px] py-2 px-3 text-xs font-extrabold border-2 flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:translate-y-0.5"
              style={{
                backgroundColor: isDark ? 'var(--asobiba-tarot-bg-deep)' : 'var(--asobiba-card-bg-tint)',
                borderColor: isDark ? 'var(--asobiba-tarot-gold)' : 'var(--asobiba-card-border)',
                color: isDark ? 'var(--asobiba-tarot-text)' : 'var(--asobiba-text-primary)',
                borderRadius: 'var(--asobiba-radius-sm)',
              }}
            >
              <span>文章をコピー</span>
            </button>
          </div>

          {/* フィードバックメッセージ */}
          {feedback && (
            <div
              role="status"
              className="px-3 py-2 text-xs font-bold border-2 leading-relaxed"
              style={{
                backgroundColor: isDark ? 'var(--asobiba-tarot-bg-deep)' : 'var(--asobiba-page-bg)',
                borderColor: feedback.ok
                  ? 'var(--asobiba-status-success)'
                  : 'var(--asobiba-status-warning)',
                color: isDark ? 'var(--asobiba-tarot-text)' : 'var(--asobiba-text-primary)',
                borderRadius: 'var(--asobiba-radius-sm)',
              }}
            >
              {feedback.message}
            </div>
          )}
        </div>
      </div>

      {/* 拡大プレビューモーダル */}
      {isPreviewExpanded && generatedCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="結果カード画像の拡大プレビュー"
          onClick={() => setIsPreviewExpanded(false)}
          className="fixed inset-0 flex items-center justify-center p-4"
          style={{
            backgroundColor: 'var(--asobiba-share-backdrop)',
            zIndex: 'var(--asobiba-z-modal)',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full border-[3px] p-4 flex flex-col items-center gap-3"
            style={{
              backgroundColor: isDark ? 'var(--asobiba-tarot-surface)' : 'var(--asobiba-card-bg)',
              borderColor: isDark ? 'var(--asobiba-tarot-gold)' : 'var(--asobiba-card-border-strong)',
              borderRadius: 'var(--asobiba-radius-lg)',
              boxShadow: 'var(--asobiba-shadow-featured)',
            }}
          >
            <img
              src={generatedCard.dataUrl}
              alt={`${payload.gameTitle}の結果カード画像（拡大）`}
              className="max-h-[70vh] w-auto object-contain"
              style={{ borderRadius: 'var(--asobiba-radius-md)' }}
            />
            <div className="w-full flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="asobiba-btn-orange px-4 py-2 text-xs font-black cursor-pointer"
                style={{ borderRadius: 'var(--asobiba-radius-md)' }}
              >
                この画像を保存する
              </button>
              <button
                type="button"
                onClick={() => setIsPreviewExpanded(false)}
                className="px-4 py-2 text-xs font-extrabold border-2 cursor-pointer"
                style={{
                  backgroundColor: isDark ? 'var(--asobiba-tarot-bg-deep)' : 'var(--asobiba-cream-bg)',
                  borderColor: isDark ? 'var(--asobiba-tarot-gold)' : 'var(--asobiba-cream-border)',
                  color: isDark ? 'var(--asobiba-tarot-text)' : 'var(--asobiba-text-primary)',
                  borderRadius: 'var(--asobiba-radius-md)',
                }}
              >
                とじる
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
