import { isLanguage, resolveDeviceLanguage } from './language';

describe('isLanguage', () => {
  it.each(['tr', 'en'])('accepts %s', (value) => expect(isLanguage(value)).toBe(true));
  it.each(['de', '', null])('rejects %p', (value) => expect(isLanguage(value)).toBe(false));
});

describe('resolveDeviceLanguage', () => {
  it('picks the most preferred supported language', () => {
    expect(resolveDeviceLanguage(['de', 'tr', 'en'])).toBe('tr');
  });

  it('falls back to English when no device language is supported', () => {
    expect(resolveDeviceLanguage(['de', null])).toBe('en');
  });
});
