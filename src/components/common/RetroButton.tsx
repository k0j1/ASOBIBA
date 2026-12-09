/**
 * 共通3Dレトロボタンコンポーネント
 * 色・角丸・シャドウはグローバルテーマのクラス（asobiba-btn-*）のみを使用します。
 */

import React from 'react';

export type RetroButtonVariant = 'pink' | 'orange' | 'blue' | 'cream';
export type RetroButtonSize = 'sm' | 'md' | 'lg';

export interface RetroButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: RetroButtonVariant;
  size?: RetroButtonSize;
  fullWidth?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

const SIZE_CLASSES: Record<RetroButtonSize, string> = {
  sm: 'px-3 py-1.5 text-[length:var(--asobiba-text-sm)] min-h-[36px]',
  md: 'px-5 py-2.5 text-[length:var(--asobiba-text-base)] min-h-[44px]',
  lg: 'px-7 py-3 text-[length:var(--asobiba-text-lg)] min-h-[52px]',
};

const VARIANT_CLASSES: Record<RetroButtonVariant, string> = {
  pink: 'asobiba-btn-pink',
  orange: 'asobiba-btn-orange',
  blue: 'asobiba-btn-blue',
  cream: 'asobiba-btn-cream',
};

export const RetroButton: React.FC<RetroButtonProps> = ({
  variant = 'orange',
  size = 'md',
  fullWidth = false,
  iconLeft,
  iconRight,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`asobiba-btn ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...rest}
    >
      {iconLeft && <span className="inline-flex items-center shrink-0">{iconLeft}</span>}
      <span>{children}</span>
      {iconRight && <span className="inline-flex items-center shrink-0">{iconRight}</span>}
    </button>
  );
};
