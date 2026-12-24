import { useEffect, type PropsWithChildren } from 'react';

/** The page draws the splash itself, see `SplashDocument`; this tells it that the app has started. */
export function SplashGate({ children }: PropsWithChildren) {
  useEffect(() => document.documentElement.setAttribute('data-app-ready', ''), []);
  return children;
}
