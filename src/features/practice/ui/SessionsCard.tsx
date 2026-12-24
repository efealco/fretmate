import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Button, Card, Text } from '@/shared/ui';

import type { PracticeSession } from '../domain/session';
import { deleteSession, restoreSession } from '../state/practiceActions';
import { usePracticeLog } from '../state/practiceStore';
import { useToday } from '../state/useClock';
import { usePracticeTranslation } from '../strings';
import { UndoIcon } from './practiceIcons';
import { SessionRow } from './SessionRow';

const RECENT_SESSION_COUNT = 8;

export function SessionsCard() {
  const t = usePracticeTranslation();
  const today = useToday();
  const sessions = usePracticeLog((log) => log.sessions);
  const [deletedSession, setDeletedSession] = useState<PracticeSession | null>(null);

  const remove = (session: PracticeSession) => {
    deleteSession(session.id);
    setDeletedSession(session);
  };
  const undo = (session: PracticeSession) => {
    restoreSession(session);
    setDeletedSession(null);
  };

  return (
    <Card>
      <View aria-live="polite">
        <Text variant="heading">{t('sessionsHeading')}</Text>
        {deletedSession && <DeletedNotice onUndo={() => undo(deletedSession)} />}
      </View>
      {sessions.length === 0 && (
        <Text variant="label" color="inkSoft">
          {t('noSessions')}
        </Text>
      )}
      {sessions.slice(0, RECENT_SESSION_COUNT).map((session) => (
        <SessionRow key={session.id} session={session} today={today} onDelete={remove} />
      ))}
    </Card>
  );
}

function DeletedNotice({ onUndo }: { onUndo: () => void }) {
  const t = usePracticeTranslation();
  return (
    <View style={styles.notice}>
      <Text variant="label" color="inkSoft">
        {t('sessionDeleted')}
      </Text>
      <Button label={t('undo')} variant="secondary" icon={UndoIcon} onPress={onUndo} />
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
  },
});
