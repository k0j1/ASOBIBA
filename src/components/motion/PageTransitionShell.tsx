/**
 * ページトランジションシェル（transitions.dev 参考）
 * ルート切替時に GPU コンポジター限定（opacity / transform）の滑らかな画面遷移を提供します。
 */

import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface PageTransitionShellProps {
  transitionKey: string;
  children: React.ReactNode;
}

export const PageTransitionShell: React.FC<PageTransitionShellProps> = ({
  transitionKey,
  children,
}) => {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className="w-full">{children}</div>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={transitionKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};
