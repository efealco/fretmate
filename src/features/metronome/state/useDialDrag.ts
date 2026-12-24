import { useMemo, useState } from 'react';
import { PanResponder, type GestureResponderHandlers } from 'react-native';

import { grabDial, turnDial, type DialDrag, type DialOffset } from '../domain/dialTurn';
import { useMetronomeSettings } from './useMetronomeSettings';

interface DialDragging {
  isDragging: boolean;
  /**
   * Spread these on a square view of two radii. Its children must let touches through, because
   * positions are measured from whatever was touched.
   */
  handlers: GestureResponderHandlers;
}

function createDialResponder(radius: number, onDraggingChange: (isDragging: boolean) => void) {
  let grabbedAt: DialOffset = { x: 0, y: 0 };
  let drag: DialDrag = { tempo: 0, angle: null };
  const release = () => onDraggingChange(false);

  return PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: ({ nativeEvent: { locationX, locationY } }) => {
      grabbedAt = { x: locationX - radius, y: locationY - radius };
      drag = grabDial(useMetronomeSettings.getState().tempo, grabbedAt, radius);
      onDraggingChange(true);
    },
    onPanResponderMove: (_event, { dx, dy }) => {
      drag = turnDial(drag, { x: grabbedAt.x + dx, y: grabbedAt.y + dy }, radius);
      useMetronomeSettings.getState().setTempo(drag.tempo);
    },
    onPanResponderRelease: release,
    onPanResponderTerminate: release,
  });
}

/** Sets the tempo by dragging round the dial. */
export function useDialDrag(radius: number): DialDragging {
  const [isDragging, setIsDragging] = useState(false);
  const responder = useMemo(() => createDialResponder(radius, setIsDragging), [radius]);
  return { isDragging, handlers: responder.panHandlers };
}
