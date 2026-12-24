import { use, useCallback, type PropsWithChildren } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { useLayoutMode, type LayoutMode } from '@/shared/device';
import { useSettleAnimation } from '@/shared/motion';
import { theme, withAlpha } from '@/shared/theme';

import { IconButton } from './IconButton';
import type { SheetAxis } from './sheetDismissal';
import { CloseIcon } from './sheetIcons';
import { useUiTranslation } from './strings';
import { Text } from './Text';
import { useSheetDrag } from './useSheetDrag';

interface SheetSurfaceProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  /** Called when the sheet has left the window. */
  onClosed: () => void;
}

const sheetAxes: Record<LayoutMode, SheetAxis> = { tabs: 'y', sidebar: 'x' };

/** 1 while the sheet is in place, 0 while it is outside the window. */
function useOpenness(isOpen: boolean, onClosed: () => void): Animated.Value {
  const onSettled = useCallback(() => {
    if (!isOpen) onClosed();
  }, [isOpen, onClosed]);
  return useSettleAnimation(isOpen ? 1 : 0, { from: 0, onSettled });
}

/** The visible part of a `BottomSheet`: backdrop, sheet and header. */
export function SheetSurface({
  title,
  isOpen,
  onClose,
  onClosed,
  children,
}: PropsWithChildren<SheetSurfaceProps>) {
  const t = useUiTranslation();
  const layoutMode = useLayoutMode();
  const axis = sheetAxes[layoutMode];
  const { width, height } = useWindowDimensions();
  const bottomInset = use(SafeAreaInsetsContext)?.bottom ?? 0;
  const openness = useOpenness(isOpen, onClosed);
  const { offset, handlers } = useSheetDrag(axis, onClose);

  const closedOffset = openness.interpolate({
    inputRange: [0, 1],
    outputRange: [axis === 'y' ? height : width, 0],
  });
  const shift = Animated.add(closedOffset, offset);

  return (
    <View style={[styles.container, containerStyles[layoutMode]]}>
      {/* Not a button: a second, unlabelled way to close would only confuse screen readers. */}
      <Animated.View
        aria-hidden
        onStartShouldSetResponder={() => true}
        onResponderRelease={onClose}
        style={[styles.backdrop, { opacity: openness }]}
      />
      <Animated.View
        style={[
          styles.sheet,
          sheetStyles[layoutMode],
          { transform: [axis === 'y' ? { translateY: shift } : { translateX: shift }] },
        ]}
      >
        <View {...handlers} style={styles.header}>
          {layoutMode === 'tabs' && <View style={styles.grip} />}
          <Text variant="heading" style={styles.title}>
            {title}
          </Text>
          <IconButton icon={CloseIcon} accessibilityLabel={t('close')} onPress={onClose} />
        </View>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: theme.spacing.lg + bottomInset },
          ]}
        >
          {children}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: withAlpha('night', 0.72) },
  sheet: {
    borderWidth: 1,
    borderColor: theme.colors.line,
    backgroundColor: theme.colors.surface,
    boxShadow: `0px 0px 60px ${withAlpha('night', 0.9)}`,
  },
  // Selecting the title or scrolling the page would take the drag over in a browser.
  header: {
    userSelect: 'none',
    touchAction: 'none',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    paddingLeft: theme.spacing.lg,
    paddingRight: theme.spacing.md,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
  },
  title: { flex: 1 },
  grip: {
    position: 'absolute',
    top: theme.spacing.sm,
    left: '50%',
    width: 44,
    height: 4,
    marginLeft: -22,
    borderRadius: theme.radii.pill,
    backgroundColor: withAlpha('muted', 0.5),
  },
  content: { paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.sm },
});

const containerStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  tabs: { justifyContent: 'flex-end' },
  sidebar: { alignItems: 'flex-end', padding: theme.spacing.md },
});

const sheetStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  tabs: {
    maxHeight: '86%',
    borderBottomWidth: 0,
    borderTopLeftRadius: theme.radii.lg,
    borderTopRightRadius: theme.radii.lg,
  },
  sidebar: { flex: 1, width: 400, maxWidth: '100%', borderRadius: theme.radii.lg },
});
