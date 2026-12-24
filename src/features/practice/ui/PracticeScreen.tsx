import { Screen } from '@/shared/ui';

import { useIsPracticeLogLoaded } from '../state/useIsPracticeLogLoaded';
import { usePracticeSession } from '../state/usePracticeSession';
import { usePracticeTranslation } from '../strings';
import { HeroFrame } from './HeroFrame';
import { HistorySection } from './HistorySection';
import { PracticeFrame } from './PracticeFrame';
import { PracticeHero } from './PracticeHero';
import { StringRing } from './StringRing';
import { WeekSection } from './WeekSection';

export function PracticeScreen() {
  const t = usePracticeTranslation();
  const isLoaded = useIsPracticeLogLoaded();
  return (
    <Screen title={t('title')} isTitleHidden>
      {isLoaded ? <Practice /> : <PracticeFrame hero={<HeroFrame ring={renderStillRing} />} />}
    </Screen>
  );
}

function Practice() {
  const session = usePracticeSession();
  return (
    <PracticeFrame hero={<PracticeHero session={session} />}>
      <WeekSection saveCount={session.saveCount} />
      <HistorySection session={session} />
    </PracticeFrame>
  );
}

const noTime = () => 0;

/** Stands in until the saved practice is read. */
function renderStillRing(size: number) {
  return (
    <StringRing
      size={size}
      progress={0}
      fretCount={0}
      isSounding={false}
      pluckKey={0}
      getElapsedMs={noTime}
    />
  );
}
