/** The browser fires `storage` only in the frames that did not make the change. */
export function subscribeToExternalChanges(storageKey: string, onChange: () => void): void {
  const isServerRendering = typeof window === 'undefined';
  if (isServerRendering) return;

  window.addEventListener('storage', (event) => {
    if (event.key === storageKey) onChange();
  });
}
