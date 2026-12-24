import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { useTapTempo } from '../state/useTapTempo';
import { useMetronomeTranslation } from '../strings';

export function TapTempo() {
  const t = useMetronomeTranslation();
  const tap = useTapTempo();
  return (
    <View style={styles.tapTempo}>
      <Button variant="secondary" label={t('tapTempo')} onPress={tap} />
      <Text variant="caption" color="inkSoft">
        {t('tapTempoHint')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tapTempo: { alignItems: 'center', gap: theme.spacing.sm },
});
