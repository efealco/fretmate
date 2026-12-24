/** A native app is the only writer of its storage, so there is nothing to listen to. */
export function subscribeToExternalChanges(_storageKey: string, _onChange: () => void): void {}
