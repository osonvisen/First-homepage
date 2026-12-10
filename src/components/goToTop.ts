/** The element at the very top of every page (the skip link), where "back to top" moves focus. */
export const TOP_ID = "top";

/** Scrolls up, removes the #section from the URL so a refresh stays at the top, and moves keyboard focus there. */
export function goToTop(focusTarget: HTMLElement | null): void {
  history.replaceState(history.state, "", location.pathname + location.search);
  // Focus without scrolling, so the CSS scroll-behavior (and reduced motion) decides how the page moves.
  focusTarget?.focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
}
