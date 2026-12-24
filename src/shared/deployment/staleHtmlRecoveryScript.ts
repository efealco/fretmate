/** Long enough for a reloaded page to request its scripts again on a slow connection. */
const RELOAD_PAUSE_MS = 60_000;

/**
 * Serialised into the page below, so it must not refer to anything outside its own body. That rules
 * out syntax Babel compiles to a helper import, such as array destructuring.
 */
function reloadWhenAppScriptIsMissing(page: Window, reloadPauseMs: number): void {
  // Frames of one tab share sessionStorage; without the name, one frame's reload blocks the others.
  const reloadedAtKey = `fretmate-reloaded-at:${page.name}`;

  function isAppScript(target: Partial<HTMLScriptElement> | null): boolean {
    return target?.tagName === 'SCRIPT' && Boolean(target.src?.includes('/_expo/'));
  }

  function isResultOfReload(): boolean {
    const navigations = page.performance.getEntriesByType('navigation');
    return (navigations[0] as PerformanceNavigationTiming | undefined)?.type === 'reload';
  }

  function claimReload(): boolean {
    try {
      const reloadedAt = Number(page.sessionStorage.getItem(reloadedAtKey));
      if (Date.now() - reloadedAt < reloadPauseMs) return false;
      page.sessionStorage.setItem(reloadedAtKey, String(Date.now()));
      return true;
    } catch {
      // Site data is blocked, so the browser's own record is the only trace of an earlier reload.
      return !isResultOfReload();
    }
  }

  function handleError(event: Event): void {
    if (!isAppScript(event.target as Partial<HTMLScriptElement> | null) || !claimReload()) return;
    page.removeEventListener('error', handleError, true);
    page.location.reload();
  }

  // Resource errors do not bubble; only the capture phase reaches the window.
  page.addEventListener('error', handleError, true);
}

/**
 * Each deployment deletes the previous hashed bundles while browsers may still hold the HTML that
 * names them. Reloading revalidates that HTML. Inline, because the app's own code is what is missing.
 */
export const staleHtmlRecoveryScript = `(${reloadWhenAppScriptIsMissing})(window, ${RELOAD_PAUSE_MS});`;
