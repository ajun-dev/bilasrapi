import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ID_COPY } from '../../../application/copy/idCopy';
import { Button } from './Button';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('BilasRapi ErrorBoundary caught an error:', error, info.componentStack);
  }

  private readonly handleReset = (): void => {
    this.setState({ hasError: false });
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-4 py-12">
          <section
            role="alert"
            className="w-full rounded-xl border border-[#FECACA] bg-white p-6 text-center"
          >
            <h1 className="text-lg font-semibold text-[#0F172A]">{ID_COPY.errorBoundary.title}</h1>
            <p className="mt-2 text-sm text-[#475569]">{ID_COPY.errorBoundary.description}</p>
            <div className="mt-5 flex justify-center">
              <Button variant="primary" onClick={this.handleReset}>
                {ID_COPY.errorBoundary.reloadCta}
              </Button>
            </div>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
