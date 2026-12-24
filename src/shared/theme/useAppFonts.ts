import { BricolageGrotesque_400Regular } from '@expo-google-fonts/bricolage-grotesque/400Regular';
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { useFonts } from 'expo-font';
import { Platform } from 'react-native';

/**
 * Loads the app fonts and reports whether the UI may render. The web never waits: its static HTML
 * is already visible and falls back to system fonts. A failed download must not block the app.
 */
export function useAppFonts(): boolean {
  const [areFontsLoaded, loadError] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_800ExtraBold,
    JetBrainsMono_500Medium,
  });
  return Platform.OS === 'web' || areFontsLoaded || loadError !== null;
}
