'use client';
import React from 'react';

class ErrorBoundary extends React.Component<{children: React.ReactNode}, { hasError: boolean, error: Error | null }> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Applikationen kraschade:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-screen bg-red-50 text-red-800 p-4 font-sans">
          <div className="border border-red-200 bg-white p-6 rounded shadow-lg max-w-md">
            <h2 className="text-lg font-bold mb-2">Ett fel uppstod</h2>
            <p className="text-sm font-mono bg-red-100 p-2 rounded mb-4 overflow-auto max-h-40">
              {this.state.error && this.state.error.toString()}
            </p>
            <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium"
            >
                Ladda om sidan
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
