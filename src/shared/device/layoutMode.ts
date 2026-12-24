/** 'sidebar' on wide windows, 'tabs' (bottom tab bar) on narrow ones. */
export type LayoutMode = 'sidebar' | 'tabs';

export const SIDEBAR_MIN_WIDTH = 900;

export function resolveLayoutMode(windowWidth: number): LayoutMode {
  return windowWidth >= SIDEBAR_MIN_WIDTH ? 'sidebar' : 'tabs';
}
