/** Pastille de statut : texte toujours présent (jamais la couleur seule). */
export type BadgeTone = 'neutral' | 'success' | 'danger' | 'warning';

export function StatusBadge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  return <span className={`badge${tone === 'neutral' ? '' : ` badge--${tone}`}`}>{label}</span>;
}
