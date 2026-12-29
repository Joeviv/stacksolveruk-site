// Services paused for now: off every page, menu, form and suggestion, with their old address sent to /services.
// To bring one back, take its id out of paused-services.json: nothing else has to change.
//   - cyber-essentials-plus: paused until StackSolver UK holds its own certificate (decision of 29 Dec 2026).
import ids from './paused-services.json';

export const PAUSED_SERVICES: ReadonlySet<string> = new Set(ids);
/** The ids that are not paused, in the same order. */
export const notPaused = (list: string[]) => list.filter((id) => !PAUSED_SERVICES.has(id));
/** Ranking weights without the paused services. */
export const weightsNotPaused = (w: Record<string, number>) => Object.fromEntries(Object.entries(w).filter(([id]) => !PAUSED_SERVICES.has(id)));
/** True when the service with the highest weight is paused. */
export const leadsToPaused = (w: Record<string, number>) => {
  const top = Object.entries(w).sort((a, b) => b[1] - a[1])[0];
  return Boolean(top && PAUSED_SERVICES.has(top[0]));
};
