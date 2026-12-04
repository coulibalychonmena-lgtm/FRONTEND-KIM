/**
 * Canal WhatsApp : activer, arrêter (niveau 3 : Kim cesse de répondre), maintenance, santé de la liaison.
 * Réactiver = niveau 1, sans ticket.
 */
import { useI18n } from '../../../i18n/i18n';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { StatusBadge } from '../../../shared/ui/StatusBadge';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useChannelMutation, useChannels, useWhatsAppStatus, type ChannelWrite } from './api/settings-api';

export function ChannelPanel() {
  const { t, language } = useI18n();
  const channels = useChannels();
  const status = useWhatsAppStatus();
  const mutation = useChannelMutation();
  const { ask, dialog } = useSensitiveAction();
  const change = (body: ChannelWrite, isStopping: boolean) => ask({
    level: isStopping ? 3 : 1, action: isStopping ? 'channel_change' : null, objectId: 'whatsapp', objectName: 'WhatsApp', requiresTypedName: isStopping,
    consequence: isStopping ? 'channel.stop_consequence' : 'channel.change_consequence', confirmLabel: isStopping ? 'channel.stop_confirm' : 'channel.change_confirm',
    onConfirm: async (ticket) => { await mutation.mutateAsync({ body, ticket }); },
  });
  return (
    <div className="stack">
      <DataState query={channels} emptyTitle="state.empty" isEmpty={(items) => items.length === 0}>
        {(items) => items.map((channel) => (
          <section key={channel.channel} className="card stack" aria-labelledby="channel-title">
            <h2 id="channel-title">WhatsApp</h2>
            <StatusBadge label={t(channel.enabled ? 'channel.enabled' : 'channel.disabled')} tone={channel.enabled ? 'success' : 'danger'} />
            {channel.maintenance_mode ? <StatusBadge label={t('channel.maintenance_on')} tone="warning" /> : null}
            <div className="row">
              <Button variant={channel.enabled ? 'danger' : 'primary'} onClick={() => change({ enabled: !channel.enabled, maintenance_mode: channel.maintenance_mode }, channel.enabled)}>{t(channel.enabled ? 'channel.stop' : 'channel.start')}</Button>
              <Button onClick={() => change({ enabled: channel.enabled, maintenance_mode: !channel.maintenance_mode }, false)}>{t(channel.maintenance_mode ? 'channel.maintenance_off' : 'channel.maintenance')}</Button>
            </div>
          </section>
        ))}
      </DataState>
      <DataState query={status} emptyTitle="state.empty">
        {(data) => (
          <section className="card stack" aria-labelledby="link-title">
            <h2 id="link-title">{t('channel.link')}</h2>
            <StatusBadge label={t(data.webhook_verified ? 'channel.webhook_ok' : 'channel.webhook_ko')} tone={data.webhook_verified ? 'success' : 'danger'} />
            <p>{t('channel.failures', { count: data.recent_delivery_failures })}</p>
            {data.last_message_received_at ? <p className="muted">{t('channel.last_received', { date: formatDateTime(data.last_message_received_at, language) })}</p> : null}
          </section>
        )}
      </DataState>
      {dialog}
    </div>
  );
}
