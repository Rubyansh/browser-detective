"use client";

import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="border border-[#2a2a2a] bg-[#111] p-6 max-w-xl mx-auto mt-10">
          <p className="font-mono text-sm text-white/50 mb-4">
            Unable to access some browser APIs. This is usually due to
            browser security policies.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="font-mono text-xs font-bold uppercase tracking-wider
                       border border-[#f97316] px-4 py-1.5 text-[#f97316]
                       hover:bg-[#f97316] hover:text-black transition-colors duration-150"
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
