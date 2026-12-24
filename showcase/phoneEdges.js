/**
 * The app fills the phone only between the status bar and the home indicator. The scene repeats
 * its lights, splash and sheet with the same geometry and lets them run on past those two edges, so
 * that the screen looks like one picture. The app itself knows nothing of this.
 */
export function continueAppPastItsFrame(frame, scene, { onSplashStart }) {
  const splash = scene.querySelector('[data-part="splash"]');
  const splashLights = scene.querySelectorAll('[data-part="splash-light"]');
  const shade = scene.querySelector('[data-part="shade"]');
  const sheet = scene.querySelector('[data-part="sheet"]');
  let followedDocument = null;
  let isFollowing = false;

  function followSplash(app) {
    const appSplash = app.getElementById('splash');
    const isLeaving = app.documentElement.dataset.splash === 'leaving';
    splash.classList.toggle('is-leaving', isLeaving);
    splash.hidden = !appSplash;
    const appLights = appSplash?.querySelectorAll('[data-part="light"]') ?? [];
    appLights.forEach((light, index) => (splashLights[index].style.opacity = light.style.opacity));
    return Boolean(appSplash);
  }

  /** An open sheet darkens the app behind it and reaches beyond the lower edge. */
  function followSheet(app) {
    const modal = app.querySelector('[aria-modal="true"]');
    const backdrop = modal?.querySelector('[aria-hidden="true"]');
    const surface = backdrop?.nextElementSibling;
    shade.style.opacity = backdrop ? getComputedStyle(backdrop).opacity : 0;
    const hiddenHeight = surface
      ? Math.max(0, surface.getBoundingClientRect().top - app.documentElement.clientHeight)
      : null;
    sheet.style.translate = hiddenHeight === null ? '' : `0 ${hiddenHeight}px`;
    return Boolean(modal);
  }

  function runFrame() {
    const app = frame.contentDocument;
    const hasSplash = app !== null && followSplash(app);
    const hasSheet = app !== null && followSheet(app);
    isFollowing = hasSplash || hasSheet;
    if (isFollowing) requestAnimationFrame(runFrame);
  }

  function follow() {
    if (isFollowing) return;
    isFollowing = true;
    requestAnimationFrame(runFrame);
  }

  function startWith(app) {
    followedDocument = app;
    scene.classList.add('is-live'); // Starts the drifting together with the app's.
    onSplashStart();
    follow();
    // Sheets are added to and removed from the end of the body.
    new MutationObserver(follow).observe(app.body, { childList: true });
  }

  /** The `load` event alone would come too late: the splash runs while the app is still loading. */
  function waitForApp() {
    const app = frame.contentDocument;
    if (app === null || app === followedDocument) return;
    const isLoaded = app.readyState === 'complete' && app.URL !== 'about:blank';
    if (isLoaded || app.getElementById('splash')) startWith(app);
    else requestAnimationFrame(waitForApp);
  }

  frame.addEventListener('load', waitForApp); // The app may reload itself after a deployment.
  waitForApp();
}
