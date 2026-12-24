import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import type { PracticeSession } from '../domain/session';
import { deleteSession, restoreSession } from '../state/practiceActions';
import { usePracticeLog } from '../state/practiceStore';
import { useToday } from '../state/useClock';
import type { PracticeSessionControls } from '../state/usePracticeSession';
import { usePracticeTranslation } from '../strings';
import { HorizontalString } from './HorizontalString';
import { PlusIcon, UndoIcon } from './practiceIcons';
import { QuickLogSheet } from './QuickLogSheet';
import { QuietButton } from './QuietButton';
import { SessionRow } from './SessionRow';

const FIRST_COUNT = 3;
const MORE_COUNT = 10;

export function HistorySection({
  session: { saveCount, log },
}: {
  session: PracticeSessionControls;
}) {
  const t = usePracticeTranslation();
  const today = useToday();
  const sessions = usePracticeLog((practiceLog) => practiceLog.sessions);
  const [visibleCount, setVisibleCount] = useState(FIRST_COUNT);
  const [deletedSession, setDeletedSession] = useState<PracticeSession | null>(null);
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);

  const isFirstRun = sessions.length === 0 && deletedSession === null;
  const openQuickLog = () => setIsQuickLogOpen(true);
  const remove = (session: PracticeSession) => {
    deleteSession(session.id);
    setDeletedSession(session);
  };
  const undo = (session: PracticeSession) => {
    restoreSession(session);
    setDeletedSession(null);
  };

  return (
    <View>
      <View style={styles.header}>
        <Text variant="heading" style={styles.heading}>
          {t(isFirstRun ? 'firstSessionHeading' : 'sessionsHeading')}
        </Text>
        <QuietButton icon={PlusIcon} label={t('quickLogHeading')} onPress={openQuickLog} />
      </View>
      <HorizontalString pluckKey={saveCount} />
      {isFirstRun && <Text color="muted">{t('firstSession')}</Text>}
      <View aria-live="polite">
        {deletedSession && <DeletedNotice onUndo={() => undo(deletedSession)} />}
      </View>
      {sessions.slice(0, visibleCount).map((session) => (
        <SessionRow key={session.id} session={session} today={today} onDelete={remove} />
      ))}
      {sessions.length > visibleCount && (
        <View style={styles.more}>
          <Button
            label={t('showMore')}
            variant="secondary"
            onPress={() => setVisibleCount((count) => count + MORE_COUNT)}
          />
        </View>
      )}
      <QuickLogSheet isOpen={isQuickLogOpen} onClose={() => setIsQuickLogOpen(false)} onLog={log} />
    </View>
  );
}

function DeletedNotice({ onUndo }: { onUndo: () => void }) {
  const t = usePracticeTranslation();
  return (
    <View style={styles.header}>
      <Text variant="label" color="muted">
        {t('sessionDeleted')}
      </Text>
      <QuietButton icon={UndoIcon} label={t('undo')} onPress={onUndo} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  heading: { flexShrink: 1 },
  more: { alignItems: 'center', paddingTop: theme.spacing.md },
});
