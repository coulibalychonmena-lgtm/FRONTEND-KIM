/** Télécharge un texte (CSV) côté navigateur sans passer par un lien du serveur. */
export function saveTextFile(fileName: string, content: string, mimeType = 'text/csv'): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
