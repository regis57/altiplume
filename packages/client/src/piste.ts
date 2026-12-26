/**
 * Qui se pose où : les règles d'atterrissage du serveur (`canLand`, dans
 * `packages/server/src/game/sim.ts`), pour ce que l'écran annonce avant le clic.
 */

/** De la plus courte à la plus longue ; l'eau à part. Le même ordre que le serveur. */
export const RUNWAY_ORDER: Readonly<Record<string, number>> = { ledge: -1, clearing: 0, short: 1, medium: 2, long: 3, water: 4 };

/**
 * Un hydravion se pose sur l'eau, et seulement là. Un planeur se pose sur une corniche et
 * sur toutes les pistes, mais pas entre les arbres d'une clairière. Les autres demandent
 * une piste au moins aussi longue que la leur.
 */
export function lands(plane: { readonly runway: string }, stop: { readonly runway: string }): boolean {
  if (plane.runway === 'water' || stop.runway === 'water') return plane.runway === stop.runway;
  if (plane.runway === 'ledge' && stop.runway === 'clearing') return false;
  return (RUNWAY_ORDER[plane.runway] ?? 9) <= (RUNWAY_ORDER[stop.runway] ?? -9);
}
