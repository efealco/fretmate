import { StatusBar } from 'expo-status-bar';

import { useDocumentLanguage } from '@/shared/i18n';
import { AppShell } from '@/shared/layout';
import { SplashGate } from '@/shared/splash';
import { useAppFonts } from '@/shared/theme';

export default function RootLayout() {
  const isReady = useAppFonts();
  useDocumentLanguage();

  if (!isReady) return null;
  return (
    <SplashGate>
      <StatusBar style="light" />
      <AppShell />
    </SplashGate>
  );
}
