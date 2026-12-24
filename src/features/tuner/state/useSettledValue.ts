import { useEffect, useState } from 'react';

/** Follows `value` only once it has stayed the same for `delayMs`. */
export function useSettledValue<T extends string | number>(value: T, delayMs: number): T {
  const [settledValue, setSettledValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettledValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settledValue;
}
