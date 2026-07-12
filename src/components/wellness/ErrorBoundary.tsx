'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(err: unknown): State {
    const message = err instanceof Error ? err.message : 'unknown error';
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    if (typeof window !== 'undefined') window.location.reload();
  };

  handleReset = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('quiet-day-store');
        localStorage.removeItem('quiet-day-lang');
      } catch {
        /* ignore */
      }
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center gap-4">
          <div className="text-5xl">🌿</div>
          <h1 className="text-2xl font-semibold">Что-то пошло не так</h1>
          <p className="text-muted-foreground max-w-md text-sm">
            Произошла ошибка при отрисовке приложения. Попробуйте перезагрузить страницу.
            Если ошибка повторяется, можно сбросить локальные данные — это вернёт приложение
            к начальному состоянию.
          </p>
          <pre className="text-xs text-muted-foreground bg-muted p-2 rounded max-w-md overflow-auto">
            {this.state.message}
          </pre>
          <div className="flex gap-2">
            <Button onClick={this.handleReload}>Перезагрузить</Button>
            <Button variant="outline" onClick={this.handleReset}>
              Сбросить данные
            </Button>
          </div>
        </div>
      );
    }
    return <>{this.props.children}</>;
  }
}
