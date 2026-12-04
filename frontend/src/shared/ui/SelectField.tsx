/** Liste déroulante accessible. Les libellés sont déjà traduits par l'appelant. */
import { useId } from 'react';
import { Field } from './Field';

interface SelectOption { value: string; label: string }

interface SelectFieldProps {
  label: string;
  value: string;
  options: readonly SelectOption[];
  onValueChange: (value: string) => void;
  help?: string;
  error?: string | null;
}

export function SelectField({ label, value, options, onValueChange, help, error }: SelectFieldProps) {
  const id = useId();
  return (
    <Field id={id} label={label} help={help} error={error}>
      {(describedBy) => (
        <select id={id} className="input" value={value} aria-invalid={Boolean(error)} aria-describedby={describedBy} onChange={(event) => onValueChange(event.target.value)}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      )}
    </Field>
  );
}
