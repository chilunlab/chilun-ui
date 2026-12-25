import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string | number;
  componentName?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || '组件预览渲染时发生异常',
    };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-amber-500/40 bg-amber-500/5 p-6 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-amber-500/15 text-amber-500">
            <AlertTriangle className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              {this.props.componentName ? `${this.props.componentName} ` : ''}预览渲染遇到异常
            </p>
            <p className="text-muted-foreground max-w-md text-xs break-all">
              {this.state.errorMessage}
            </p>
            <p className="text-muted-foreground text-xs">
              仍可在下方完整查看并复制该组件的全部源码与配置。
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
          >
            <RotateCcw className="size-3.5" />
            重新尝试渲染
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
