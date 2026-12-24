import { useEffect, useState } from 'react';

import { loadPracticeLog } from './practiceStore';

/** False in static HTML and until the saved log is read, so nobody sees a log that is not theirs. */
export function useIsPracticeLogLoaded(): boolean {
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    void loadPracticeLog().then(() => setIsLoaded(true));
  }, []);
  return isLoaded;
}
