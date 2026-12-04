/** Rend les champs d'une fiche selon sa description. Chaque champ affiche son aide : l'effet sur ce que dit Kim (CDC §8.5). */
import { useI18n } from '../../../i18n/i18n';
import { SelectField } from '../../../shared/ui/SelectField';
import { TextField } from '../../../shared/ui/TextField';
import type { FormValues } from './content-form-mapping';
import type { ContentResourceConfig } from './content-resources';

interface ContentFieldInputsProps {
  config: ContentResourceConfig;
  values: FormValues;
  errorField: string | null;
  errorMessage: string | null;
  onChange: (name: string, value: string) => void;
}

export function ContentFieldInputs({ config, values, errorField, errorMessage, onChange }: ContentFieldInputsProps) {
  const { t } = useI18n();
  return (
    <>
      {config.fields.map((field) => {
        const common = { label: t(field.label), help: t(field.help), error: errorField === field.name ? errorMessage : null, value: values[field.name] ?? '' };
        if (field.type === 'select') {
          return <SelectField key={field.name} {...common} options={(field.options ?? []).map((option) => ({ value: option.value, label: t(option.label) }))} onValueChange={(value) => onChange(field.name, value)} />;
        }
        return (
          <TextField
            key={field.name}
            {...common}
            multiline={field.type === 'textarea'}
            type={field.type === 'number' ? 'number' : field.type === 'datetime' ? 'datetime-local' : 'text'}
            inputMode={field.type === 'number' ? 'numeric' : undefined}
            onValueChange={(value) => onChange(field.name, value)}
          />
        );
      })}
    </>
  );
}
