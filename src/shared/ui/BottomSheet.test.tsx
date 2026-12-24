import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { setLanguage } from '@/shared/i18n';

import { BottomSheet } from './BottomSheet';

const LEAVE_MS = 2000;

const sheet = (isOpen: boolean, onClose = () => {}) => (
  <BottomSheet title="Tuning" isOpen={isOpen} onClose={onClose}>
    <Text>Drop D</Text>
  </BottomSheet>
);

describe('BottomSheet', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await act(() => setLanguage('en'));
  });
  afterEach(() => jest.useRealTimers());

  it('renders nothing until it is opened', async () => {
    await render(sheet(false));

    expect(screen.queryByText('Drop D')).toBeNull();
  });

  it('asks to be closed', async () => {
    const onClose = jest.fn();
    await render(sheet(true, onClose));

    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('is removed after it has moved away', async () => {
    const { rerender } = await render(sheet(true));
    await act(() => jest.advanceTimersByTime(LEAVE_MS));

    await rerender(sheet(false));
    expect(screen.getByText('Drop D')).toBeTruthy();

    await act(() => jest.advanceTimersByTime(LEAVE_MS));
    expect(screen.queryByText('Drop D')).toBeNull();
  });
});
