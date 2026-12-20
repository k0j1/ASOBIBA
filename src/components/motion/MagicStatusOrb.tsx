/**
 * マジックステータスオーブコンポーネント（orbui.dev のライブ状態ビジュアルを参考にRPG風へ昇華）
 * ゲームの進行状態（待機 / プレイ中 / チャージ演出 / 勝利 / 注意）を
 * 光のオーブと明確なテキストラベルのペアで直感的に表現します。
 */

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type MagicOrbState = 'idle' | 'active' | 'charging' | 'victory' | 'danger';

export interface MagicStatusOrbProps {
  state: MagicOrbState;
  label: string;
  detail?: string;
  size?: 'sm' | 'md';
  tone?: 'light' | 'dark';
}

const ORB_COLOR_MAP: Record<MagicOrbState, string> = {
  idle: 'var(--asobiba-orb-idle)',
  active: 'var(--asobiba-orb-active)',
  charging: 'var(--asobiba-tarot-gold)',
  victory: 'var(--asobiba-orb-victory)',
  danger: 'var(--asobiba-orb-danger)',
};

export const MagicStatusOrb: React.FC<MagicStatusOrbProps> = ({
  state,
  label,
  detail,
  size = 'md',
  tone = 'light',
}) => {
  const reducedMotion = useReducedMotion();
  const coreColor = ORB_COLOR_MAP[state];
  const orbSize = size === 'sm' ? 30 : 38;

  return (
    <div
      className={`inline-flex items-center gap-[var(--asobiba-space-sm)] px-[var(--asobiba-space-md)] py-[var(--asobiba-space-xs)] rounded-[var(--asobiba-radius-md)] border-2 ${
        tone === 'dark'
          ? 'bg-[var(--asobiba-tarot-surface)] border-[var(--asobiba-tarot-gold)] text-[var(--asobiba-tarot-text)]'
          : 'bg-[var(--asobiba-card-bg)] border-[var(--asobiba-card-border-strong)] text-[var(--asobiba-text-primary)] shadow-[var(--asobiba-shadow-card)]'
      }`}
    >
      {/* 発光オーブ本体 */}
      <div
        aria-hidden="true"
        style={{ width: orbSize, height: orbSize }}
        className="relative flex items-center justify-center shrink-0"
      >
        {/* パルス波紋リング */}
        {(state === 'active' || state === 'charging' || state === 'victory') && (
          <span
            style={{ borderColor: coreColor }}
            className="asobiba-orb-ring absolute inset-0 rounded-full border-2"
          />
        )}

        {/* 軌道リング */}
        <span
          style={{
            borderTopColor: 'transparent',
            borderRightColor: coreColor,
            borderBottomColor: coreColor,
            borderLeftColor: 'transparent',
          }}
          className={`absolute inset-[2px] rounded-full border-2 opacity-75 ${
            state === 'charging' || state === 'active' ? 'asobiba-orb-orbit' : ''
          }`}
        />

        {/* コアクリスタル */}
        <motion.span
          animate={
            reducedMotion
              ? undefined
              : state === 'charging'
              ? { scale: [0.92, 1.15, 0.92] }
              : state === 'victory'
              ? { scale: [1, 1.2, 1] }
              : state === 'danger'
              ? { x: [-2, 2, -2, 0] }
              : { scale: 1 }
          }
          transition={{
            duration: state === 'charging' ? 0.9 : 0.45,
            repeat: state === 'charging' ? Infinity : 0,
            ease: 'easeInOut',
          }}
          style={{
            background: `radial-gradient(circle at 32% 30%, var(--asobiba-text-inverse) 0%, ${coreColor} 58%, var(--asobiba-outline-indigo) 100%)`,
            boxShadow: `0 0 12px ${coreColor}`,
            width: Math.round(orbSize * 0.62),
            height: Math.round(orbSize * 0.62),
          }}
          className="rounded-full block"
        />
      </div>

      {/* 明確な状態テキスト（色のみに依存しないアクセシブル表示） */}
      <div className="min-w-0 text-left leading-tight">
        <div className="text-[length:var(--asobiba-text-sm)] font-black whitespace-nowrap">
          {label}
        </div>
        {detail && (
          <div
            className={`text-[length:var(--asobiba-text-xs)] font-bold truncate ${
              tone === 'dark'
                ? 'text-[var(--asobiba-tarot-text-muted)]'
                : 'text-[var(--asobiba-text-muted)]'
            }`}
          >
            {detail}
          </div>
        )}
      </div>
    </div>
  );
};
