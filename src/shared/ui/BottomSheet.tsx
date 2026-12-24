import { useCallback, useState, type PropsWithChildren } from 'react';
import { Modal } from 'react-native';

import { SheetSurface } from './SheetSurface';

export interface BottomSheetProps {
  title: string;
  isOpen: boolean;
  /** Called by the close button, a tap outside, a pull towards the edge, Escape and Android back. */
  onClose: () => void;
}

/**
 * Modal sheet: from the bottom on a phone, from the right on wide windows. `Modal` keeps the focus
 * inside, returns it afterwards, and hides the rest of the app from screen readers.
 */
export function BottomSheet({
  title,
  isOpen,
  onClose,
  children,
}: PropsWithChildren<BottomSheetProps>) {
  const [isPresent, setIsPresent] = useState(isOpen);
  const removeOnceClosed = useCallback(() => setIsPresent(false), []);
  if (isOpen && !isPresent) setIsPresent(true);

  if (!isPresent) return null;
  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
      aria-label={title}
    >
      <SheetSurface title={title} isOpen={isOpen} onClose={onClose} onClosed={removeOnceClosed}>
        {children}
      </SheetSurface>
    </Modal>
  );
}
