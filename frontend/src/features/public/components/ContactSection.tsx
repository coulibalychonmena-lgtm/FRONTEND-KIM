/** Coordonnées du Centre et rappel des droits de l'usager sur WhatsApp (CDC §6.5). */
import { useI18n } from '../../../i18n/i18n';
import { DataState } from '../../../shared/ui/DataState';
import { usePublicCenterInformation } from '../api/public-api';

export function ContactSection() {
  const { t } = useI18n();
  const information = usePublicCenterInformation();
  return (
    <section aria-labelledby="contact-title" className="card stack">
      <h2 id="contact-title">{t('home.contact')}</h2>
      <DataState query={information} emptyTitle="state.empty">
        {(center) => (
          <>
            <p>{center.address}</p>
            <p><a href={`tel:${center.phone.replace(/\s/g, '')}`}>{center.phone}</a></p>
            <p><a href={`mailto:${center.email}`}>{center.email}</a></p>
            <ul className="row" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {center.social_links.map((link) => (
                <li key={link.network}><a href={link.url} target="_blank" rel="noopener noreferrer">{link.network}</a></li>
              ))}
            </ul>
          </>
        )}
      </DataState>
      <h3>{t('home.rights_title')}</h3>
      <p>{t('home.rights_text')}</p>
    </section>
  );
}
