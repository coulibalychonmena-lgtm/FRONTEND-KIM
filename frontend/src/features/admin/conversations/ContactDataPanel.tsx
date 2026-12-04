/** Droits de l'usager (Administrateur) : exporter ou supprimer ses données. Niveau 3 : code de double vérification. */
import { useI18n } from '../../../i18n/i18n';
import { Button } from '../../../shared/ui/Button';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useContactDataActions } from './api/chats-api';

export function ContactDataPanel({ contactId, contactLabel }: { contactId: string; contactLabel: string }) {
  const { t } = useI18n();
  const { exportData, deleteData } = useContactDataActions(contactId);
  const { ask, dialog } = useSensitiveAction();
  const askExport = () => ask({
    level: 3, action: 'contact_export', objectId: contactId, objectName: contactLabel, requiresTypedName: false,
    consequence: 'contact.export_consequence', confirmLabel: 'contact.export_confirm',
    onConfirm: async (ticket) => { window.open((await exportData(ticket)).download_url, '_blank', 'noopener,noreferrer'); },
  });
  const askDelete = () => ask({
    level: 3, action: 'contact_delete', objectId: contactId, objectName: contactLabel, requiresTypedName: true,
    consequence: 'contact.delete_consequence', confirmLabel: 'contact.delete_confirm',
    onConfirm: async (ticket) => { await deleteData(ticket); },
  });
  return (
    <section className="card stack" aria-labelledby="contact-data-title">
      <h2 id="contact-data-title">{t('contact.title')}</h2>
      <p className="muted">{t('contact.help')}</p>
      <div className="row">
        <Button onClick={askExport}>{t('contact.export')}</Button>
        <Button variant="danger" onClick={askDelete}>{t('contact.delete')}</Button>
      </div>
      {dialog}
    </section>
  );
}
