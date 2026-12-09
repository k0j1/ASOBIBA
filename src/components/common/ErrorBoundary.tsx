/**
 * グローバルエラーバウンダリークラスコンポーネント
 * 予期しない描画エラーが発生してもサイト全体が真っ白にならず、安全に復旧できるようにします。
 */

import React from 'react';
import { RetroButton } from './RetroButton';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onResetHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || '予期しないエラーが発生しました。',
    };
  }

  public componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[ErrorBoundary] 画面描画中にエラーを捕捉しました:', error, info);
  }

  private handleRecover = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onResetHome) {
      this.props.onResetHome();
    }
  };

  public render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-[var(--asobiba-space-lg)]">
          <div className="asobiba-card max-w-md w-full p-[var(--asobiba-space-xl)] text-center">
            <h2 className="text-[length:var(--asobiba-text-lg)] font-black text-[var(--asobiba-status-error)] mb-[var(--asobiba-space-sm)]">
              画面の表示中にエラーが発生しました
            </h2>
            <p className="text-[length:var(--asobiba-text-sm)] text-[var(--asobiba-text-secondary)] mb-[var(--asobiba-space-lg)]">
              {this.state.errorMessage}
            </p>
            <RetroButton variant="orange" onClick={this.handleRecover}>
              トップページに戻る
            </RetroButton>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
