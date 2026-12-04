/** « Kim se charge… » : annonce poliment qu'une requête tarde (CDC §8.3), au lieu d'un écran figé. */
import { useI18n } from '../../i18n/i18n';
import { serverWakeStore } from '../api/server-wake-store';
import { useStore } from '../hooks/create-store';

export function SlowConnectionBanner() {
  const { t } = useI18n();
  const { isWaiting } = useStore(serverWakeStore);
  return <div role="status" aria-live="polite">{isWaiting ? <div className="banner">{t('state.server_waking')}</div> : null}</div>;
}
