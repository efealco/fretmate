import type { ComponentRef, RefObject } from 'react';
import type { View } from 'react-native';

/** Phones and tablets set the dial by touch or through the accessibility actions. */
export function useDesktopTempoInput(_dial: RefObject<ComponentRef<typeof View> | null>): void {}
