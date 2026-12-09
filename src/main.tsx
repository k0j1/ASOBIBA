/**
 * ASOBIBA エントリーポイント
 * React ルートマウント前に単一グローバルテーマを適用して初回描画のちらつきを防ぎます。
 */

import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { themeManager } from './theme/theme';

themeManager.applyToDocument();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('ルート要素 (#root) が見つかりませんでした。');
}

createRoot(rootElement).render(<App />);
