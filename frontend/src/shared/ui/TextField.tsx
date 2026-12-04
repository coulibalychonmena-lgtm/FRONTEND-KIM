/**
 * Champ de texte (une ligne ou plusieurs). À quoi je sers : saisie accessible avec aide et erreur liées.
 */
import { useId, type InputHTMLAttributes } from 'react';
import { Field } from './Field';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  help?: string;
  error?: string | null;
  multiline?: boolean;
}

export function TextField({ label, value, onValueChange, help, error, multiline = false, ...inputProps }: TextFieldProps) {
  const id = useId();
  return (
    <Field id={id} label={label} help={help} error={error}>
      {(describedBy) =>
        multiline ? (
          <textarea
            id={id}
            className="input"
            value={value}
            required={inputProps.required}
            maxLength={inputProps.maxLength}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            onChange={(event) => onValueChange(event.target.value)}
          />
        ) : (
          <input
            {...inputProps}
            id={id}
            className="input"
            value={value}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            onChange={(event) => onValueChange(event.target.value)}
          />
        )
      }
    </Field>
  );
}
