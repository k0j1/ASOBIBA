/**
 * 起動時スプラッシュ画面コンポーネント
 * ページ読み込み完了まで中央にブランドスプラッシュ画像を表示し、
 * 読み込み完了後にスムーズにフェードアウトしてメイン画面へ遷移します。
 */

import React, { useEffect, useState } from 'react';
import { AppConfig } from '../../core/AppConfig';
import { splashLoaderService } from '../../core/SplashLoaderService';

export interface SplashScreenProps {
  /** フェードアウト完了後に通知される任意コールバック */
  readonly onFinish?: () => void;
}

const FADE_OUT_DURATION_MS = 400;

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [imageError, setImageError] = useState<boolean>(false);

  const logoSrc = AppConfig.resolvePublicAsset(AppConfig.SPLASH_ASSETS.logo);

  useEffect(() => {
    let active = true;
    let fadeTimerId: number | undefined;

    const { promise, cancel } = splashLoaderService.waitUntilPageReady();

    promise.then(() => {
      if (!active) {
        return;
      }
      setIsExiting(true);
      fadeTimerId = window.setTimeout(() => {
        if (!active) {
          return;
        }
        setIsVisible(false);
        if (onFinish) {
          onFinish();
        }
      }, FADE_OUT_DURATION_MS);
    });

    return () => {
      active = false;
      cancel();
      if (fadeTimerId !== undefined) {
        window.clearTimeout(fadeTimerId);
      }
    };
  }, [onFinish]);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      role="presentation"
      aria-label="起動中スプラッシュ画面"
      aria-busy={!isExiting}
      className={`asobiba-splash-overlay ${isExiting ? 'asobiba-splash-overlay-exit' : ''}`}
    >
      {imageError ? (
        <div className="text-center">
          <p className="asobiba-logo-outline font-black text-[length:var(--asobiba-text-hero)] leading-none">
            {AppConfig.SITE_NAME}
          </p>
        </div>
      ) : (
        <img
          src={logoSrc}
          alt="KZEROGAME"
          decoding="sync"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onError={() => {
            console.error(
              '[SplashScreen] スプラッシュ画像の読み込みに失敗したため代替表示を使用します:',
              logoSrc
            );
            setImageError(true);
          }}
          className="asobiba-splash-logo select-none"
        />
      )}
    </div>
  );
};
