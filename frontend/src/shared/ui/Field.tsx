/**
 * Enveloppe d'un champ : étiquette, aide (effet sur ce que dit Kim) et erreur À CÔTÉ du champ (CDC §8.2).
 * Qui m'appelle : TextField, SelectField, CheckboxField. Ce que je ne fais pas : valider la saisie.
 */
import type { ReactNode } from 'react';

interface FieldShellProps {
  id: string;
  label: string;
  help?: string;
  error?: string | null;
  children: (describedBy: string | undefined) => ReactNode;
}

export function Field({ id, label, help, error, children }: FieldShellProps) {
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      {children(describedBy)}
      {help ? <p id={helpId} className="field__help">{help}</p> : null}
      {error ? <p id={errorId} className="field__error" role="alert">{error}</p> : null}
    </div>
  );
}
