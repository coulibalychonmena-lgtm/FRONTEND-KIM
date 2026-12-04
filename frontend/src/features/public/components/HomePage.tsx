/** Page d'accueil : légère (< 150 Ko, guide F-9). Tout le contenu vient de l'API ; le chat est sur WhatsApp. */
import { ContactSection } from './ContactSection';
import { CatalogueSection } from './CatalogueSection';
import { HeroSection } from './HeroSection';
import { OpeningHoursSection } from './OpeningHoursSection';

export function HomePage() {
  return (
    <div className="stack">
      <HeroSection />
      <OpeningHoursSection />
      <CatalogueSection kind="rooms" title="home.rooms" />
      <CatalogueSection kind="activities" title="home.activities" />
      <CatalogueSection kind="events" title="home.events" />
      <CatalogueSection kind="news" title="home.news" />
      <ContactSection />
    </div>
  );
}
