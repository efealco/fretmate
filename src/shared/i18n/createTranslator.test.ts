import { act, renderHook } from '@testing-library/react-native';

import { createTranslator } from './createTranslator';
import { setLanguage } from './savedLanguage';

const useTranslation = createTranslator({
  tr: { greeting: 'Merhaba {name}', plain: 'Düz' },
  en: { greeting: 'Hello {name}', plain: 'Plain' },
});

describe('createTranslator', () => {
  it('follows the chosen language', async () => {
    const { result } = await renderHook(() => useTranslation());

    await act(() => setLanguage('tr'));
    expect(result.current('plain')).toBe('Düz');

    await act(() => setLanguage('en'));
    expect(result.current('plain')).toBe('Plain');
  });

  it('fills placeholders and leaves unknown ones visible', async () => {
    await act(() => setLanguage('en'));
    const { result } = await renderHook(() => useTranslation());

    expect(result.current('greeting', { name: 'Efe' })).toBe('Hello Efe');
    expect(result.current('greeting')).toBe('Hello {name}');
  });

  it('requires the same keys in both languages', () => {
    // @ts-expect-error `onlyTurkish` has no English text.
    createTranslator({ tr: { onlyTurkish: 'Var' }, en: {} });
  });
});
