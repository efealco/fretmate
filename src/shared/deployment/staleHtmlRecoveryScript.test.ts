import { staleHtmlRecoveryScript } from './staleHtmlRecoveryScript';

const APP_SCRIPT = {
  tagName: 'SCRIPT',
  src: 'https://efealco.tech/fretmate/app/_expo/static/js/web/entry-0a1b.js',
};

const blockedStorage = {
  getItem: () => {
    throw new Error('Site data is blocked');
  },
};

function createTabStorage() {
  const entries = new Map<string, string>();
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => void entries.set(key, value),
  };
}

interface PageOptions {
  name?: string;
  sessionStorage?: object;
  navigationType?: NavigationTimingType;
}

/** Runs the script as a freshly loaded page would. */
function loadPage({
  name = '',
  sessionStorage = createTabStorage(),
  navigationType = 'navigate',
}: PageOptions = {}) {
  const errorListeners = new Set<(event: object) => void>();
  const reload = jest.fn();
  const page = {
    name,
    sessionStorage,
    location: { reload },
    performance: { getEntriesByType: () => [{ type: navigationType }] },
    addEventListener: (_type: string, listener: () => void) => errorListeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => errorListeners.delete(listener),
  };
  new Function('window', staleHtmlRecoveryScript)(page);

  const failToLoad = (target: object) => errorListeners.forEach((listener) => listener({ target }));
  return { failToLoad, reload };
}

describe('staleHtmlRecoveryScript', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('reloads once when several app scripts are missing', () => {
    const { failToLoad, reload } = loadPage();

    failToLoad(APP_SCRIPT);
    failToLoad(APP_SCRIPT);

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['an image', { tagName: 'IMG', src: APP_SCRIPT.src }],
    ['a script from elsewhere', { tagName: 'SCRIPT', src: 'https://example.com/widget.js' }],
    ['an uncaught exception, whose target is the window', {}],
  ])('ignores %s', (_description, target) => {
    const { failToLoad, reload } = loadPage();

    failToLoad(target);

    expect(reload).not.toHaveBeenCalled();
  });

  it('does not reload again until the pause is over', () => {
    const sessionStorage = createTabStorage();
    loadPage({ sessionStorage }).failToLoad(APP_SCRIPT);

    const reloadedPage = loadPage({ sessionStorage });
    reloadedPage.failToLoad(APP_SCRIPT);
    expect(reloadedPage.reload).not.toHaveBeenCalled();

    jest.advanceTimersByTime(60_000);
    reloadedPage.failToLoad(APP_SCRIPT);
    expect(reloadedPage.reload).toHaveBeenCalledTimes(1);
  });

  it('lets each frame of a tab reload', () => {
    const sessionStorage = createTabStorage();
    const browserFrame = loadPage({ sessionStorage });
    const phoneFrame = loadPage({ sessionStorage, name: 'iphone' });

    browserFrame.failToLoad(APP_SCRIPT);
    phoneFrame.failToLoad(APP_SCRIPT);

    expect(browserFrame.reload).toHaveBeenCalledTimes(1);
    expect(phoneFrame.reload).toHaveBeenCalledTimes(1);
  });

  it('reloads once when site data is blocked', () => {
    const firstPage = loadPage({ sessionStorage: blockedStorage });
    const reloadedPage = loadPage({ sessionStorage: blockedStorage, navigationType: 'reload' });

    firstPage.failToLoad(APP_SCRIPT);
    firstPage.failToLoad(APP_SCRIPT);
    reloadedPage.failToLoad(APP_SCRIPT);

    expect(firstPage.reload).toHaveBeenCalledTimes(1);
    expect(reloadedPage.reload).not.toHaveBeenCalled();
  });
});
