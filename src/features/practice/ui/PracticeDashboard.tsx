import { StyleSheet, View } from 'react-native';

import { useLayoutMode } from '@/shared/layout';
import { theme } from '@/shared/theme';

import { QuickLogCard } from './QuickLogCard';
import { SessionsCard } from './SessionsCard';
import { TimerCard } from './TimerCard';
import { TodayCard } from './TodayCard';
import { WeekCard } from './WeekCard';

export function PracticeDashboard() {
  const hasTwoColumns = useLayoutMode() === 'sidebar';
  const columnStyle = [styles.column, hasTwoColumns && styles.sharedWidth];
  return (
    <View style={[styles.dashboard, hasTwoColumns && styles.sideBySide]}>
      <View style={columnStyle}>
        <TimerCard />
        <QuickLogCard />
      </View>
      <View style={columnStyle}>
        <TodayCard />
        <WeekCard />
        <SessionsCard />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dashboard: { gap: theme.spacing.md },
  sideBySide: { flexDirection: 'row', alignItems: 'flex-start' },
  column: { gap: theme.spacing.md },
  sharedWidth: { flex: 1 },
});
