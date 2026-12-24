/** Where a stage light drifts to and back from, relative to its own size. */
export interface Drift {
  seconds: number;
  translateX: `${number}%`;
  translateY: `${number}%`;
  scale: number;
}
