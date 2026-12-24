import { StyleSheet, View } from 'react-native';

import { useLanguage } from '@/shared/i18n';
import { theme } from '@/shared/theme';
import { IconButton, Text } from '@/shared/ui';

import type { LocalDay } from '../domain/localDay';
import { sessionDay, sessionDuration, type PracticeSession } from '../domain/session';
import { usePracticeTranslation } from '../strings';
import { formatRelativeDay } from './formatDay';
import { formatDuration } from './formatDuration';
import { TrashIcon } from './practiceIcons';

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
      <View style={styles.description}>
        <Text variant="label">{focus}</Text>
        <Text variant="caption" color="inkSoft">
          {day}
        </Text>
      </View>
      <Text variant="number">{duration}</Text>
      <IconButton
        icon={TrashIcon}
        accessibilityLabel={t('deleteSession', { focus, duration, day })}
        onPress={() => onDelete(session)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
  description: { flex: 1 },
});
