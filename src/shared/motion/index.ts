export { AnimatedPath, type AnimatedPathProps } from './AnimatedPath';
export { approach, smoothStep } from './easing';
export { readFrameClock, type FrameListener } from './frameLoop';
export { MotionScope } from './MotionScope';
export {
  pathAlong,
  smoothPath,
  stringBlurPath,
  stringPath,
  wavePath,
  type Point,
  type WaveShape,
} from './paths';
export { pluckEnvelope, STRING_PLUCK, type PluckTiming } from './pluck';
export { setPathData } from './setPathData';
export { StringWave, usePluckTime, type StringWaveProps } from './StringWave';
export { useFrameLoop } from './useFrameLoop';
export { useReducedMotion } from './useReducedMotion';
export { useSettleAnimation } from './useSettleAnimation';
export { WaveBundle, type WaveBundleProps } from './WaveBundle';
