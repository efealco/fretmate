import { StatusBar } from 'expo-status-bar';

import { DeviceFrameInsets } from '@/shared/device';
import { useDocumentLanguage } from '@/shared/i18n';
import { AppShell } from '@/shared/layout';
import { useAppFonts } from '@/shared/theme';

export default function RootLayout() {
  const isReady = useAppFonts();
  useDocumentLanguage();

  if (!isReady) return null;
  return (
    <DeviceFrameInsets>
      <StatusBar style="dark" />
      <AppShell />
    </DeviceFrameInsets>
  );
}
