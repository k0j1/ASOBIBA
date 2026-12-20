/**
 * 耐障害性ローカル画像表示コンポーネント（OOP・自動リトライ＆代替表示対応）
 * 一時的な通信瞬断やサブパス配信時のパス差異に対し、候補URL切替および
 * 短時間バックオフ再試行を自動実行し、すべて失敗した場合のみフォールバック要素を表示します。
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppConfig } from '../../core/AppConfig';

export interface ResilientImageProps {
  /** public 配下の相対アセットパス */
  readonly relativePath: string;
  readonly alt: string;
  readonly className?: string;
  readonly decoding?: 'sync' | 'async' | 'auto';
  readonly fetchPriority?: 'high' | 'low' | 'auto';
  readonly fallback: React.ReactNode;
  readonly logContext?: string;
}

const RETRY_DELAY_MS = 450;

export const ResilientImage: React.FC<ResilientImageProps> = ({
  relativePath,
  alt,
  className = '',
  decoding = 'async',
  fetchPriority,
  fallback,
  logContext = 'ResilientImage',
}) => {
  const candidates = useMemo(
    () => AppConfig.resolvePublicAssetCandidates(relativePath),
    [relativePath]
  );

  const [attemptIndex, setAttemptIndex] = useState<number>(0);
  const [retryCount, setRetryCount] = useState<number>(0);
  const [failed, setFailed] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setAttemptIndex(0);
    setRetryCount(0);
    setFailed(false);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [relativePath]);

  if (failed) {
    return <>{fallback}</>;
  }

  const baseSrc = candidates[Math.min(attemptIndex, candidates.length - 1)] ?? '';
  const activeSrc =
    retryCount > 0
      ? `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}retry=${retryCount}`
      : baseSrc;

  const handleError = (): void => {
    try {
      // 1. 別の候補URLが残っていれば即座に切り替え
      if (attemptIndex + 1 < candidates.length) {
        setAttemptIndex((prev) => prev + 1);
        return;
      }

      // 2. 一時的な開発サーバー起動・通信瞬断に備え1回だけ時間を置いて再試行
      if (retryCount < 1) {
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setAttemptIndex(0);
          setRetryCount((prev) => prev + 1);
        }, RETRY_DELAY_MS);
        return;
      }

      // 3. すべて失敗した場合はフォールバック描画へ安全に切り替え
      console.warn(
        `[${logContext}] 画像を取得できなかったためフォールバック描画を使用します:`,
        baseSrc
      );
      setFailed(true);
    } catch (error) {
      console.warn(`[${logContext}] 画像エラー処理中に例外が発生しました:`, error);
      setFailed(true);
    }
  };

  return (
    <img
      src={activeSrc}
      alt={alt}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onError={handleError}
      className={className}
    />
  );
};
