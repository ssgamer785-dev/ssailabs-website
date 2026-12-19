/**
 * Ignores taps for a moment. After an action that removes what was under the
 * finger (a deleted post leaves the feed at once), a quick second tap would
 * otherwise land on whatever slid into its place and open it. The tap that
 * started the action has already been delivered; only the next ones are held.
 */
export function ignoreTapsBriefly(ms = 700): void {
  const hold = (event: Event) => { event.preventDefault(); event.stopPropagation(); };
  window.addEventListener('click', hold, true);
  window.setTimeout(() => window.removeEventListener('click', hold, true), ms);
}
