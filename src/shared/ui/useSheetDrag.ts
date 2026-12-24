import { useMemo, useState } from 'react';
import {
  Animated,
  PanResponder,
  type GestureResponderHandlers,
  type PanResponderGestureState,
} from 'react-native';

import { isDismissal, type SheetAxis, type SheetDrag } from './sheetDismissal';

/** Movement before a touch counts as a drag instead of a tap. */
const DRAG_START_DISTANCE = 4;

function readDrag(axis: SheetAxis, { dx, dy, vx, vy }: PanResponderGestureState): SheetDrag {
  return axis === 'x' ? { distance: dx, velocity: vx } : { distance: dy, velocity: vy };
}

interface SheetDragging {
  /** Distance the sheet is held away from its place. */
  offset: Animated.Value;
  /** Spread these on the part of the sheet that can be pulled. */
  handlers: GestureResponderHandlers;
}

/** Lets a sheet be pulled back to the edge it came from. */
export function useSheetDrag(axis: SheetAxis, onDismiss: () => void): SheetDragging {
  const [offset] = useState(() => new Animated.Value(0));

  const responder = useMemo(() => {
    const returnToPlace = () =>
      Animated.spring(offset, { toValue: 0, bounciness: 0, useNativeDriver: false }).start();

    return PanResponder.create({
      onMoveShouldSetPanResponder: (_event, gesture) =>
        Math.abs(readDrag(axis, gesture).distance) > DRAG_START_DISTANCE,
      onPanResponderMove: (_event, gesture) =>
        offset.setValue(Math.max(0, readDrag(axis, gesture).distance)),
      onPanResponderRelease: (_event, gesture) => {
        if (isDismissal(readDrag(axis, gesture))) onDismiss();
        else returnToPlace();
      },
      onPanResponderTerminate: returnToPlace,
    });
  }, [axis, offset, onDismiss]);

  return { offset, handlers: responder.panHandlers };
}
