/**
 * 共通3Dレトロボタンコンポーネント
 * 色・角丸・シャドウはグローバルテーマのクラス（asobiba-btn-*）のみを使用し、
 * bencho.dev / originkit.dev 参考の心地よいスプリング押し心地と光沢スウィープ演出を備えます。
 */

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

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
  disabled,
  onClick,
  ...rest
}) => {
  const reducedMotion = useReducedMotion();
  const baseClass = `asobiba-btn asobiba-btn-sheen ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
    fullWidth ? 'w-full' : ''
  } ${className}`;

  if (reducedMotion) {
    return (
      <button type={type} disabled={disabled} onClick={onClick} className={baseClass} {...rest}>
        {iconLeft && <span className="inline-flex items-center shrink-0">{iconLeft}</span>}
        <span>{children}</span>
        {iconRight && <span className="inline-flex items-center shrink-0">{iconRight}</span>}
      </button>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { y: -2, scale: 1.02 }}
      whileTap={disabled ? undefined : { y: 2, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
      className={baseClass}
      {...(rest as Record<string, unknown>)}
    >
      {iconLeft && <span className="inline-flex items-center shrink-0">{iconLeft}</span>}
      <span>{children}</span>
      {iconRight && <span className="inline-flex items-center shrink-0">{iconRight}</span>}
    </motion.button>
  );
};
