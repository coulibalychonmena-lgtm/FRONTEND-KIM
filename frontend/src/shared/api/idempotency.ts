/**
 * Clé d'idempotence (guide §16.2) : un renvoi après coupure réseau ne crée pas de doublon.
 * À utiliser une fois par intention de l'usager (par ouverture de formulaire), pas par tentative.
 */
export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}
