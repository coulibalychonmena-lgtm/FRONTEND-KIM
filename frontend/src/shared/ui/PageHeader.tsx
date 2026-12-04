/** Titre de page (un seul <h1> par écran) avec actions à droite. */
import type { ReactNode } from 'react';

export function PageHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className="row row--between" style={{ marginBlockEnd: 'var(--space-4)' }}>
      <h1 tabIndex={-1} id="page-title">{title}</h1>
      {actions ? <div className="row">{actions}</div> : null}
    </div>
  );
}
