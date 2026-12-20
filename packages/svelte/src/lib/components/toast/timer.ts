/** A timer that can be paused and resumed with the time left. */
export interface PausableTimer {
	/** Restarts with a full `duration` in milliseconds. `Infinity`, or anything above 2147483647, never ends. Stays paused if it was paused. */
	start(duration: number): void;
	/** Holds the time left. Does nothing when already paused. */
	pause(): void;
	/** Carries on with the time left. Does nothing when not paused. */
	resume(): void;
	/** Cancels the timer without calling `onend`. */
	stop(): void;
	/** Milliseconds left; `Infinity` for a timer that never ends. */
	readonly remaining: number;
}

/** The longest delay `setTimeout` takes; a longer one fires at once, so it counts as never ending. */
const MAX_DELAY = 2147483647;

/** Makes a timer that calls `onend` once, when its time has run out. It does not run until `start`. */
export function createPausableTimer(onend: () => void): PausableTimer {
	let remaining = Infinity;
	let handle: ReturnType<typeof setTimeout> | undefined;
	let startedAt = 0;
	let paused = false;
	let ended = true;

	function clear(): void {
		if (handle === undefined) return;

		clearTimeout(handle);
		handle = undefined;
	}

	function schedule(): void {
		if (ended || remaining === Infinity) return;

		startedAt = performance.now();
		handle = setTimeout(() => {
			handle = undefined;
			ended = true;
			remaining = 0;
			onend();
		}, remaining);
	}

	return {
		start(duration) {
			clear();
			remaining = duration > MAX_DELAY ? Infinity : duration;
			ended = false;
			if (!paused) schedule();
		},
		pause() {
			if (paused) return;

			paused = true;
			if (handle === undefined) return;

			clear();
			remaining = Math.max(0, remaining - (performance.now() - startedAt));
		},
		resume() {
			if (!paused) return;

			paused = false;
			schedule();
		},
		stop() {
			clear();
			ended = true;
		},
		get remaining() {
			if (handle === undefined) return remaining;

			return Math.max(0, remaining - (performance.now() - startedAt));
		}
	};
}
