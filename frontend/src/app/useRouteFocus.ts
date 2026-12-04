/** Après un changement d'écran, place le focus sur le contenu pour les lecteurs d'écran et le clavier. */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function useRouteFocus(): void {
  const { pathname } = useLocation();
  useEffect(() => {
    const target = document.getElementById('page-title') ?? document.getElementById('main-content');
    target?.focus({ preventScroll: false });
  }, [pathname]);
}
