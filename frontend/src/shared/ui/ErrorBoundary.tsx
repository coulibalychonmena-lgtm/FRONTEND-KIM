/** Filet de sécurité : une erreur de rendu affiche une phrase humaine et « Réessayer », jamais un écran blanc. */
import { Component, type ReactNode } from 'react';

interface Props { title: string; retryLabel: string; children: ReactNode }

export class ErrorBoundary extends Component<Props, { hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override render() {
    if (!this.state.hasFailed) return this.props.children;
    return (
      <div className="state-box" role="alert">
        <p>{this.props.title}</p>
        <button type="button" className="button button--primary" onClick={() => this.setState({ hasFailed: false })}>{this.props.retryLabel}</button>
      </div>
    );
  }
}
