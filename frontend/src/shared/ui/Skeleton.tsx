/** Squelette de chargement (état « chargement » de chaque écran, guide F-5). */
export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="stack" aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className="skeleton" style={{ inlineSize: `${100 - index * 12}%` }} />
      ))}
    </div>
  );
}
