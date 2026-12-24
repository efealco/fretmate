import { StyleSheet, View } from 'react-native';

import { useLanguage } from '@/shared/i18n';
import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import type { LocalDay } from '../domain/localDay';
import { sessionDay, sessionDuration, type PracticeSession } from '../domain/session';
import { usePracticeTranslation } from '../strings';
import { FocusFigure } from './FocusFigure';
import { formatRelativeDay } from './formatDay';
import { formatDuration } from './formatDuration';
import { TrashIcon } from './practiceIcons';
import { QuietButton } from './QuietButton';

interface SessionRowProps {
  session: PracticeSession;
  today: LocalDay;
  onDelete: (session: PracticeSession) => void;
}

export function SessionRow({ session, today, onDelete }: SessionRowProps) {
  const t = usePracticeTranslation();
  const language = useLanguage();

  const focus = t(session.focus);
  const duration = formatDuration(t, sessionDuration(session));
  const day = formatRelativeDay(t, sessionDay(session), today, language);

  return (
    <View style={styles.row}>
      <FocusFigure focus={session.focus} color="amber" size={36} />
      <View style={styles.description}>
        <Text variant="label">{focus}</Text>
        <Text variant="caption" color="muted">
          {day}
        </Text>
      </View>
      <Text variant="number">{duration}</Text>
      <QuietButton
        icon={TrashIcon}
        accessibilityLabel={t('deleteSession', { focus, duration, day })}
        onPress={() => onDelete(session)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md, minHeight: 58 },
  description: { flex: 1 },
});
