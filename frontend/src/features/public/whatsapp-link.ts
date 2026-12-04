/** Construit le lien « Écrire à Kim sur WhatsApp » (wa.me) à partir du numéro saisi par l'administration. */
export function buildWhatsAppLink(whatsappNumber: string, prefilledText: string): string | null {
  const digits = whatsappNumber.replace(/\D/g, '');
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(prefilledText)}`;
}
