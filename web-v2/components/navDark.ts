/**
 * Which dark chapters currently sit under the nav.
 *
 * A single boolean on <html> was fine while one section claimed it. With more
 * than one, whichever fired last would win and a section scrolling away could
 * switch the nav back to light while another still held it. A claim set makes
 * the outcome depend on what is actually on screen rather than on event order.
 */
const claims = new Set<string>();

/** Height of the sticky nav — a chapter owns the bar once it covers this band. */
export const NAV_H = 72;

export function setNavDark(id: string, on: boolean) {
  if (on === claims.has(id)) return;
  if (on) claims.add(id);
  else claims.delete(id);
  document.documentElement.toggleAttribute("data-nav-dark", claims.size > 0);
}
