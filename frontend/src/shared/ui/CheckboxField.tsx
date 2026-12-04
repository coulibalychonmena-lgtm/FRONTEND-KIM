/** Case à cocher avec zone tactile ≥ 44 px. */
import { useId } from 'react';

interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  help?: string;
}

export function CheckboxField({ label, checked, onCheckedChange, help }: CheckboxFieldProps) {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  return (
    <div className="field">
      <div className="checkbox">
        <input id={id} type="checkbox" checked={checked} aria-describedby={helpId} onChange={(event) => onCheckedChange(event.target.checked)} />
        <label htmlFor={id}>{label}</label>
      </div>
      {help ? <p id={helpId} className="field__help">{help}</p> : null}
    </div>
  );
}
