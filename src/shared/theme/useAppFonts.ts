import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { useFonts } from 'expo-font';
import { Platform } from 'react-native';

/**
 * Loads the app fonts and reports whether the UI may render. The web never waits: its static HTML
 * is already visible and falls back to system fonts. A failed download must not block the app.
 */
export function useAppFonts(): boolean {
  const [areFontsLoaded, loadError] = useFonts({
    Fraunces_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    JetBrainsMono_500Medium,
  });
  return Platform.OS === 'web' || areFontsLoaded || loadError !== null;
}
