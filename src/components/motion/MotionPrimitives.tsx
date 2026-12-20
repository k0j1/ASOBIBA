/**
 * ASOBIBA モーションプリミティブ集（bencho.dev / originkit.dev / transitions.dev 参考）
 * スプリング数値カウンター（AnimatedNumber）、勝利パーティクル演出（CelebrationBurst）、
 * 軽快なセクション出現（ScrollReveal）をすべてグローバルテーマ準拠で提供します。
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ASOBIBA_THEME } from '../../theme/theme';

export interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  durationMs?: number;
}

/**
 * スコアや統計値が滑らかにカウントアップ／ダウンするマイクロインタラクション数値表示
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  suffix = '',
  prefix = '',
  className = '',
  durationMs = 340,
}) => {
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevValueRef = useRef<number>(value);

  useEffect(() => {
    const startVal = prevValueRef.current;
    prevValueRef.current = value;

    if (reducedMotion || startVal === value) {
      setDisplayValue(value);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      // easeOutExpo 風の軽快な減速カーブ
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const next = Math.round(startVal + (value - startVal) * eased);
      setDisplayValue(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [value, durationMs, reducedMotion]);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {displayValue.toLocaleString('ja-JP')}
      {suffix}
    </span>
  );
};

export interface CelebrationBurstProps {
  triggerKey: number;
  className?: string;
}

interface BurstParticle {
  readonly id: number;
  readonly angleDeg: number;
  readonly distance: number;
  readonly size: number;
  readonly color: string;
  readonly shape: 'star' | 'diamond' | 'square';
}

const BURST_COLORS = [
  ASOBIBA_THEME.colors.tarotGold,
  ASOBIBA_THEME.colors.pinkBtnTop,
  ASOBIBA_THEME.colors.orangeBtnTop,
  ASOBIBA_THEME.colors.blueBtnTop,
  ASOBIBA_THEME.colors.gaugePerfect,
];

const PARTICLES: readonly BurstParticle[] = Array.from({ length: 16 }, (_, idx) => ({
  id: idx,
  angleDeg: idx * (360 / 16) + (idx % 2 === 0 ? 6 : -6),
  distance: 58 + (idx % 3) * 28,
  size: 7 + (idx % 3) * 3,
  color: BURST_COLORS[idx % BURST_COLORS.length],
  shape: idx % 3 === 0 ? 'star' : idx % 3 === 1 ? 'diamond' : 'square',
}));

/**
 * 勝利・大当たり・PERFECT達成時に弾ける軽量ドット絵風パーティクルバースト
 */
export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({
  triggerKey,
  className = '',
}) => {
  const reducedMotion = useReducedMotion();

  if (triggerKey <= 0 || reducedMotion) {
    return null;
  }

  return (
    <div
      key={triggerKey}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-20 ${className}`}
    >
      {PARTICLES.map((p) => {
        const rad = (p.angleDeg * Math.PI) / 180;
        const tx = Math.cos(rad) * p.distance;
        const ty = Math.sin(rad) * p.distance;
        return (
          <motion.span
            key={p.id}
            initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
            animate={{ x: tx, y: ty, scale: [0.6, 1.25, 0.2], opacity: [1, 1, 0], rotate: 140 }}
            transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              borderRadius: p.shape === 'star' ? '9999px' : '2px',
            }}
            className="absolute shadow-sm"
          />
        );
      })}
    </div>
  );
};

export interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/**
 * スクロール到達時に200ms級の高速・自然なフェードインを行うセクションラッパー
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  className = '',
}) => {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.28, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
