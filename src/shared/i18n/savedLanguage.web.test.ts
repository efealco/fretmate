import { act, renderHook } from '@testing-library/react-native';

import { subscribeToExternalChanges } from '@/shared/storage';

import { setLanguage, useSavedLanguage } from './savedLanguage.web';

jest.mock('@/shared/storage', () => ({ subscribeToExternalChanges: jest.fn() }));

const [sharedKey, notifyExternalChange] =
  jest.mocked(subscribeToExternalChanges).mock.lastCall ?? [];

function installLocalStorage(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true });
}

function blockLocalStorage() {
  const deny = () => {
    throw new Error('Site data is blocked');
  };
  installLocalStorage({ getItem: deny, setItem: deny });
}

describe('saved language on the web', () => {
  it('shares the `lang` entry with efealco.tech', async () => {
    const setItem = jest.fn();
    installLocalStorage({ getItem: () => null, setItem });

    await act(() => setLanguage('en'));

    expect(setItem).toHaveBeenCalledWith('lang', 'en');
  });

  it('follows a language picked in another frame', async () => {
    const { result } = await renderHook(() => useSavedLanguage());
    installLocalStorage({ getItem: () => 'tr', setItem: jest.fn() });

    await act(() => notifyExternalChange?.());

    expect(sharedKey).toBe('lang');
    expect(result.current).toBe('tr');
  });

  it('still switches when site data is blocked', async () => {
    const { result } = await renderHook(() => useSavedLanguage());
    blockLocalStorage();

    await act(() => setLanguage('en'));

    expect(result.current).toBe('en');
  });
});
