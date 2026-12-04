/**
 * Bandeau d'accueil : nom du Centre, mission et bouton « Écrire à Kim sur WhatsApp ».
 * Ce que je ne fais pas : ouvrir un chat web (Kim vit sur WhatsApp seulement).
 */
import { useI18n } from '../../../i18n/i18n';
import { DataState } from '../../../shared/ui/DataState';
import { ResponsiveImage } from '../../../shared/ui/ResponsiveImage';
import { usePublicBackgrounds, usePublicCenterInformation } from '../api/public-api';
import { buildWhatsAppLink } from '../whatsapp-link';

const HERO_IMAGE_WIDTH = 1200;
const HERO_IMAGE_HEIGHT = 600;

export function HeroSection() {
  const { t } = useI18n();
  const information = usePublicCenterInformation();
  const backgrounds = usePublicBackgrounds();
  const backgroundUrl = backgrounds.data?.find((background) => background.image_url)?.image_url ?? null;

  return (
    <section className="hero" aria-labelledby="page-title">
      {backgroundUrl ? <ResponsiveImage className="hero__image" src={backgroundUrl} alt="" width={HERO_IMAGE_WIDTH} height={HERO_IMAGE_HEIGHT} /> : null}
      <div className="hero__content">
        <DataState query={information} emptyTitle="state.empty">
          {(center) => {
            const link = buildWhatsAppLink(center.whatsapp_number, t('home.whatsapp_prefill'));
            return (
              <div className="stack">
                <h1 id="page-title" tabIndex={-1}>{center.name}</h1>
                <p>{center.mission}</p>
                {link ? <a className="button whatsapp-cta" href={link} target="_blank" rel="noopener noreferrer">{t('home.whatsapp_cta')}</a> : null}
                <p className="muted">{t('home.whatsapp_hint')}</p>
              </div>
            );
          }}
        </DataState>
      </div>
    </section>
  );
}
