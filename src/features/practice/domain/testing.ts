interface ProcessWithEnv {
  env: Partial<Record<string, string>>;
}

const { runInThisContext } = jest.requireActual<{
  runInThisContext: (code: string) => unknown;
}>('node:vm');

/**
 * Runs `test` with the machine set to another time zone. Jest gives tests a copy of `process.env`
 * that `Date` ignores, so this reaches for the real one.
 */
export function inTimeZone(timeZone: string, test: () => void): void {
  const { env } = runInThisContext('process') as ProcessWithEnv;
  const originalTimeZone = env.TZ;
  env.TZ = timeZone;
  try {
    test();
  } finally {
    if (originalTimeZone === undefined) delete env.TZ;
    else env.TZ = originalTimeZone;
  }
}

export const minutes = (count: number) => count * 60_000;
export const hours = (count: number) => minutes(count * 60);
