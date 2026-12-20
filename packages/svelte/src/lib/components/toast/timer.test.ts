import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createPausableTimer } from './timer.js';

beforeEach(() => {
	vi.useFakeTimers();
});

afterEach(() => {
	vi.useRealTimers();
});

test('ends once after its duration', () => {
	const onend = vi.fn();
	createPausableTimer(onend).start(1000);

	vi.advanceTimersByTime(999);
	expect(onend).not.toHaveBeenCalled();
	vi.advanceTimersByTime(1);
	expect(onend).toHaveBeenCalledTimes(1);
	vi.advanceTimersByTime(5000);
	expect(onend).toHaveBeenCalledTimes(1);
});

test('resumes with the time left, not the full duration', () => {
	const onend = vi.fn();
	const timer = createPausableTimer(onend);
	timer.start(1000);

	vi.advanceTimersByTime(400);
	timer.pause();
	expect(timer.remaining).toBe(600);
	vi.advanceTimersByTime(10_000);
	expect(onend).not.toHaveBeenCalled();

	timer.resume();
	vi.advanceTimersByTime(599);
	expect(onend).not.toHaveBeenCalled();
	vi.advanceTimersByTime(1);
	expect(onend).toHaveBeenCalledTimes(1);
});

test('a second pause keeps the time already held', () => {
	const timer = createPausableTimer(() => {});
	timer.start(1000);

	vi.advanceTimersByTime(300);
	timer.pause();
	vi.advanceTimersByTime(300);
	timer.pause();
	expect(timer.remaining).toBe(700);
});

test('start while paused restarts the duration but waits for resume', () => {
	const onend = vi.fn();
	const timer = createPausableTimer(onend);
	timer.start(1000);
	timer.pause();

	timer.start(500);
	vi.advanceTimersByTime(10_000);
	expect(onend).not.toHaveBeenCalled();

	timer.resume();
	vi.advanceTimersByTime(500);
	expect(onend).toHaveBeenCalledTimes(1);
});

test('start restarts a running timer from the full duration', () => {
	const onend = vi.fn();
	const timer = createPausableTimer(onend);
	timer.start(1000);

	vi.advanceTimersByTime(900);
	timer.start(1000);
	vi.advanceTimersByTime(900);
	expect(onend).not.toHaveBeenCalled();
	vi.advanceTimersByTime(100);
	expect(onend).toHaveBeenCalledTimes(1);
});

test('an infinite duration never ends, also after pause and resume', () => {
	const onend = vi.fn();
	const timer = createPausableTimer(onend);
	timer.start(Infinity);
	timer.pause();
	timer.resume();

	vi.advanceTimersByTime(1e9);
	expect(onend).not.toHaveBeenCalled();
	expect(timer.remaining).toBe(Infinity);
});

test('stop cancels it, and resume does not bring it back', () => {
	const onend = vi.fn();
	const timer = createPausableTimer(onend);
	timer.start(1000);
	timer.pause();
	timer.stop();
	timer.resume();

	vi.advanceTimersByTime(5000);
	expect(onend).not.toHaveBeenCalled();
});

test('a duration above the timeout limit never ends instead of firing at once', () => {
	const onend = vi.fn();
	const timer = createPausableTimer(onend);
	timer.start(Number.MAX_SAFE_INTEGER);

	vi.advanceTimersByTime(1e6);
	expect(onend).not.toHaveBeenCalled();
	expect(timer.remaining).toBe(Infinity);

	timer.start(2147483647);
	vi.advanceTimersByTime(2147483647);
	expect(onend).toHaveBeenCalledTimes(1);
});

test.each([
	['back', -3_600_000],
	['forward', 3_600_000]
])('a system clock set %s does not change the time left', (_, jump) => {
	const onend = vi.fn();
	const timer = createPausableTimer(onend);
	timer.start(1000);

	vi.advanceTimersByTime(400);
	vi.setSystemTime(Date.now() + jump);
	expect(timer.remaining).toBe(600);
	timer.pause();
	timer.resume();

	vi.advanceTimersByTime(599);
	expect(onend).not.toHaveBeenCalled();
	vi.advanceTimersByTime(1);
	expect(onend).toHaveBeenCalledTimes(1);
});
