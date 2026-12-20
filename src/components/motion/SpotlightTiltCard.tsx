/**
 * スポットライト＆3Dスプリングチルトカードコンポーネント（hover.dev 参考）
 * ポインター位置に応じた柔らかな光のスポットライトと控えめな立体傾き（±3.5°）で
 * ドット絵の鮮明さを損なわずに心地よいホバーインタラクションを提供します。
 */

import React, { useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export interface SpotlightTiltCardProps {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'button';
  onClick?: () => void;
  ariaLabel?: string;
  maxTiltDeg?: number;
}

export const SpotlightTiltCard: React.FC<SpotlightTiltCardProps> = ({
  children,
  className = '',
  as = 'div',
  onClick,
  ariaLabel,
  maxTiltDeg = 3.5,
}) => {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLElement | null>(null);
  const [tiltTransform, setTiltTransform] = useState<string>('');

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType === 'touch') {
      return;
    }
    try {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      el.style.setProperty('--spot-x', `${x}px`);
      el.style.setProperty('--spot-y', `${y}px`);

      const nx = (x / rect.width) * 2 - 1; // -1..1
      const ny = (y / rect.height) * 2 - 1; // -1..1
      const rotY = Number((nx * maxTiltDeg).toFixed(2));
      const rotX = Number((-ny * maxTiltDeg).toFixed(2));
      setTiltTransform(`perspective(720px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-2px)`);
    } catch (error) {
      console.error('[SpotlightTiltCard] ホバー計算に失敗しました:', error);
    }
  };

  const handlePointerLeave = () => {
    setTiltTransform('');
  };

  const sharedStyle: React.CSSProperties =
    !reducedMotion && tiltTransform
      ? { transform: tiltTransform, transition: 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)' }
      : { transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' };

  const sharedClass = `asobiba-spotlight-card ${className}`;

  if (as === 'button') {
    return (
      <button
        ref={(node) => {
          cardRef.current = node;
        }}
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={sharedStyle}
        className={sharedClass}
      >
        <span aria-hidden="true" className="asobiba-spotlight-glow" />
        {children}
      </button>
    );
  }

  if (as === 'article') {
    return (
      <article
        ref={(node) => {
          cardRef.current = node;
        }}
        aria-label={ariaLabel}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={sharedStyle}
        className={sharedClass}
      >
        <span aria-hidden="true" className="asobiba-spotlight-glow" />
        {children}
      </article>
    );
  }

  return (
    <div
      ref={(node) => {
        cardRef.current = node;
      }}
      onClick={onClick}
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={sharedStyle}
      className={sharedClass}
    >
      <span aria-hidden="true" className="asobiba-spotlight-glow" />
      {children}
    </div>
  );
};
