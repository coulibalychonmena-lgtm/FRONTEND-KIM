/**
 * Image légère : chargement différé, espace réservé (pas de saut de page), remplacée par un cadre vide
 * en mode économie de données (guide F-9).
 * Ce que je ne fais pas : choisir la taille servie (le serveur fournit des WebP adaptés).
 */
import { useDataSaver } from '../hooks/useDataSaver';

interface ResponsiveImageProps { src: string; alt: string; width: number; height: number; className?: string }

export function ResponsiveImage({ src, alt, width, height, className }: ResponsiveImageProps) {
  const { isActive } = useDataSaver();
  const reservedSpace = { aspectRatio: `${width} / ${height}` };
  if (isActive) return <div className={`responsive-image ${className ?? ''}`} style={reservedSpace} role="img" aria-label={alt} />;
  return <img className={`responsive-image ${className ?? ''}`} src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" style={reservedSpace} />;
}
