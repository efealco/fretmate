import { usePathname } from 'expo-router';

import { navigationItems } from './navigationItems';

/** Position of the current screen in the navigation; the first one for unknown addresses. */
export function useCurrentItemIndex(): number {
  const pathname = usePathname();
  return Math.max(
    0,
    navigationItems.findIndex(({ href }) => href === pathname),
  );
}
