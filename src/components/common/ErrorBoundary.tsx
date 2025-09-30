import React from 'react';
import type { ErrorBoundaryProps, ErrorBoundaryState } from '../../types';
import { Icons } from '../../assets/icons';

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, error: error, errorInfo: null };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        this.setState({ errorInfo: errorInfo });
        console.error("Uncaught error in component tree:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center p-4 bg-secondary">
                    <div className="w-full max-w-2xl text-center p-8 rounded-lg bg-card border border-border shadow-2xl">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 mb-4"><Icons.Error /></div>
                        <h1 className="text-3xl font-bold text-destructive">Oops! Something went wrong.</h1>
                        <p className="mt-4 text-muted-foreground text-lg">An unexpected error occurred in the application.</p>
                        <p className="mt-1 text-muted-foreground">Please try refreshing the page. If the problem persists, contact our support team.</p>
                        <button onClick={() => window.location.reload()} className="mt-8 bg-primary text-primary-foreground font-bold py-3 px-8 rounded-md hover:bg-primary/90 transition-colors text-lg">Refresh Page</button>
                        {this.state.error && (
                            <details className="mt-8 text-left bg-secondary p-4 rounded-lg border border-border">
                                <summary className="cursor-pointer text-muted-foreground font-medium">View Error Details</summary>
                                <pre className="mt-3 text-xs text-destructive bg-background/50 p-3 rounded-md overflow-auto whitespace-pre-wrap">
                                    <code>{this.state.error.toString()}{this.state.errorInfo && `\n\n${this.state.errorInfo.componentStack}`}</code>
                                </pre>
                            </details>
                        )}
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}
