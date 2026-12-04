/** Données : purge des données expirées et suppression du contenu de démonstration. Niveau 3, nom à saisir. */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { Button } from '../../../shared/ui/Button';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useDataMutations } from './api/settings-api';

export function DataPanel() {
  const { t } = useI18n();
  const { purge, deleteDemo } = useDataMutations();
  const { ask, dialog } = useSensitiveAction();
  const [lastCount, setLastCount] = useState<number | null>(null);
  const askPurge = (kind: 'conversations' | 'requests') => ask({
    level: 3, action: 'data_purge', objectId: kind, objectName: t(`data.purge_${kind}`), requiresTypedName: true,
    consequence: 'data.purge_consequence', confirmLabel: 'data.purge_confirm',
    onConfirm: async (ticket) => { setLastCount((await purge(kind, ticket)).deleted_count); },
  });
  return (
    <div className="stack">
      <section className="card stack">
        <h2>{t('data.title')}</h2>
        <p className="muted">{t('data.help')}</p>
        <div className="row">
          <Button variant="danger" onClick={() => askPurge('conversations')}>{t('data.purge_conversations')}</Button>
          <Button variant="danger" onClick={() => askPurge('requests')}>{t('data.purge_requests')}</Button>
        </div>
        {lastCount !== null ? <p role="status">{t('data.deleted', { count: lastCount })}</p> : null}
      </section>
      <section className="card stack">
        <h2>{t('data.demo_title')}</h2>
        <p className="muted">{t('data.demo_help')}</p>
        <Button variant="danger" onClick={() => ask({
          level: 3, action: 'demo_content_delete', objectId: 'demo', objectName: t('data.demo_name'), requiresTypedName: true,
          consequence: 'data.demo_consequence', confirmLabel: 'data.demo_confirm',
          onConfirm: async (ticket) => { setLastCount((await deleteDemo(ticket)).deleted_count); },
        })}>{t('data.demo_button')}</Button>
      </section>
      {dialog}
    </div>
  );
}
