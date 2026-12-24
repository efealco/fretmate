import { minutes } from './testing';
import { elapsedTime, isRunning, pauseTimer, resumeTimer, startTimer } from './timer';

const START = Date.parse('2026-05-04T18:00:00Z');

describe('practice timer', () => {
  it('counts from its start', () => {
    const timer = startTimer('t', START);
    expect(isRunning(timer)).toBe(true);
    expect(elapsedTime(timer, START + minutes(3))).toBe(minutes(3));
  });

  it('stands still while paused', () => {
    const timer = pauseTimer(startTimer('t', START), START + minutes(3));
    expect(isRunning(timer)).toBe(false);
    expect(elapsedTime(timer, START + minutes(50))).toBe(minutes(3));
  });

  it('leaves pauses out after resuming', () => {
    const paused = pauseTimer(startTimer('t', START), START + minutes(3));
    const resumed = resumeTimer(paused, START + minutes(10));
    expect(elapsedTime(resumed, START + minutes(12))).toBe(minutes(5));
  });

  it('ignores pausing or resuming twice', () => {
    const running = startTimer('t', START);
    expect(resumeTimer(running, START + minutes(1))).toEqual(running);
    const paused = pauseTimer(running, START + minutes(3));
    expect(pauseTimer(paused, START + minutes(9))).toEqual(paused);
  });

  it('never runs backwards when the device clock does', () => {
    const timer = startTimer('t', START);
    expect(elapsedTime(timer, START - minutes(5))).toBe(0);
    expect(elapsedTime(pauseTimer(timer, START - minutes(5)), START)).toBe(0);
  });

  it('survives being saved as JSON', () => {
    const timer = pauseTimer(startTimer('t', START), START + minutes(3));
    expect(JSON.parse(JSON.stringify(timer))).toEqual(timer);
  });
});
