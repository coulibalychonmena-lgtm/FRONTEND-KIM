/**
 * Formulaire d'une fiche (création ou modification) : brouillon / publié, champs, image.
 * Ce que je ne fais pas : valider les règles (capacité, âge, créneau…) : l'erreur du serveur s'affiche à côté du champ.
 */
import { useI18n } from '../../../i18n/i18n';
import type { components } from '../../../shared/api/generated-api-types';
import { SelectField } from '../../../shared/ui/SelectField';
import type { ContentEntry } from './api/content-api';
import type { FormValues } from './content-form-mapping';
import type { ContentResourceConfig } from './content-resources';
import { ContentFormFooter } from './ContentFormFooter';
import { ContentFieldInputs } from './ContentFieldInputs';
import { ImageUploader } from './ImageUploader';
import { useContentDangerActions } from './useContentDangerActions';
import { useContentForm } from './useContentForm';

type PublicationStatus = components['schemas']['PublicationStatus'];

interface ContentFormProps { config: ContentResourceConfig; entry?: ContentEntry; prefill?: FormValues; isSaved: boolean; onSaved: () => void }

export function ContentForm({ config, entry, prefill, isSaved, onSaved }: ContentFormProps) {
  const { t } = useI18n();
  const form = useContentForm(config, entry, prefill, onSaved);
  const danger = useContentDangerActions(config.resource, form.body, form.setStatus);
  const hasFieldError = form.apiError?.fieldName != null;

  return (
    <form className="stack" onSubmit={(event) => void form.save(event)}>
      <SelectField label={t('content.field.status')} help={t('content.help.status')} value={form.status} onValueChange={(value) => form.setStatus(value as PublicationStatus)} options={[{ value: 'draft', label: t('content.status.draft') }, { value: 'published', label: t('content.status.published') }]} />
      <ContentFieldInputs config={config} values={form.values} errorField={form.apiError?.fieldName ?? null} errorMessage={form.apiError?.message ?? null} onChange={form.setValue} />
      {config.hasImage ? <ImageUploader currentUrl={form.image.url} onUploaded={(id, url) => form.setImage({ id, url })} /> : null}
      <ContentFormFooter entry={entry} failure={hasFieldError ? null : form.failure} isSaved={isSaved} isSaving={form.isSaving} onHide={danger.askHide} onDelete={danger.askDelete} />
      {danger.dialog}
    </form>
  );
}
