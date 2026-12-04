/**
 * Hook d'écran : ouvre SensitiveActionDialog pour UNE action et rend l'élément à afficher.
 * Aucun écran ne recrée sa propre boîte de confirmation (guide §6.3).
 * Qui m'appelle : tous les écrans qui suppriment, bloquent, refusent, reprennent la main…
 * Ce que je ne fais pas : décider du niveau (l'appelant le fixe selon le guide §6.1).
 */
import { useState, type ReactNode } from 'react';
import { SensitiveActionDialog, type SensitiveActionDialogProps } from '../../../shared/ui/SensitiveActionDialog';

type SensitiveActionConfig = Omit<SensitiveActionDialogProps, 'onClose'>;

export function useSensitiveAction(): { ask: (config: SensitiveActionConfig) => void; dialog: ReactNode } {
  const [config, setConfig] = useState<SensitiveActionConfig | null>(null);
  return {
    ask: setConfig,
    dialog: config ? <SensitiveActionDialog {...config} onClose={() => setConfig(null)} /> : null,
  };
}
