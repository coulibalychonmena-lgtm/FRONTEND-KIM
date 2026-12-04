/** Modèles d'IA : principal et secours, test, niveau de service. Changer l'ordre = niveau 3. */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import type { components } from '../../../shared/api/generated-api-types';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { SelectField } from '../../../shared/ui/SelectField';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useAiModelMutations, useAiModels } from './api/settings-api';

const NO_FALLBACK = '';

function Form({ config }: { config: components['schemas']['AiModelConfig'] }) {
  const { t } = useI18n();
  const { save, test } = useAiModelMutations();
  const { ask, dialog } = useSensitiveAction();
  const [primary, setPrimary] = useState(config.primary_model_id);
  const [fallback, setFallback] = useState(config.fallback_model_id ?? NO_FALLBACK);
  const options = config.available_models.map((model) => ({ value: model.id, label: `${model.label}${model.is_free ? ` (${t('ai.free')})` : ''}` }));
  return (
    <div className="stack">
      <p>{t('ai.service_level', { level: config.service_level })}</p>
      <SelectField label={t('ai.primary')} help={t('ai.primary_help')} value={primary} options={options} onValueChange={setPrimary} />
      <SelectField label={t('ai.fallback')} help={t('ai.fallback_help')} value={fallback} options={[{ value: NO_FALLBACK, label: t('ai.none') }, ...options]} onValueChange={setFallback} />
      <div className="row">
        <Button onClick={() => test.mutate(primary)} isBusy={test.isPending}>{t('ai.test')}</Button>
        <Button variant="primary" disabled={primary === config.primary_model_id && (fallback || null) === config.fallback_model_id} onClick={() => ask({
          level: 3, action: 'ai_model_change', objectId: primary, objectName: t('ai.object_name'), requiresTypedName: false,
          consequence: 'ai.consequence', confirmLabel: 'ai.confirm',
          onConfirm: async (ticket) => { await save.mutateAsync({ primary, fallback: fallback || null, ticket }); },
        })}>{t('content.save')}</Button>
      </div>
      {test.data ? <p role="status">{t(test.data.ok ? 'ai.test_ok' : 'ai.test_ko', { ms: test.data.latency_ms, message: test.data.message })}</p> : null}
      {test.error ? <p className="field__error" role="alert">{describeApiError(test.error, t)}</p> : null}
      {dialog}
    </div>
  );
}

export function AiModelsPanel() {
  const models = useAiModels();
  return <DataState query={models} emptyTitle="state.empty">{(config) => <Form key={`${config.primary_model_id}-${config.fallback_model_id}`} config={config} />}</DataState>;
}
