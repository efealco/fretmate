import { subscribeToExternalChanges } from './subscribeToExternalChanges.web';

/** Subscribes and returns a function that fires the `storage` event. */
function subscribeAndCaptureEvent(storageKey: string, onChange: () => void) {
  const addEventListener = jest.fn();
  window.addEventListener = addEventListener;
  subscribeToExternalChanges(storageKey, onChange);

  const [eventType, listener] = addEventListener.mock.lastCall;
  expect(eventType).toBe('storage');
  return (key: string) => listener({ key });
}

describe('subscribeToExternalChanges on the web', () => {
  it('reports only changes to its own key', () => {
    const onChange = jest.fn();
    const fireStorageEvent = subscribeAndCaptureEvent('mine', onChange);

    fireStorageEvent('other');
    expect(onChange).not.toHaveBeenCalled();

    fireStorageEvent('mine');
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
