// Shared by tests of code that calls `reportError`; excluded from the package.
import { afterEach, beforeEach, expect, vi } from 'vitest';

/** A mock that throws an error with this message the first time it is called. */
export const failing = (message = 'broken') =>
	vi.fn().mockImplementationOnce(() => {
		throw new Error(message);
	});

/** Catches the errors reported to the window, so they are asserted and do not fail the run. */
export function catchReportedErrors(): { errors: unknown[]; stop: () => void } {
	const errors: unknown[] = [];
	const listener = (event: ErrorEvent) => {
		event.preventDefault();
		event.stopImmediatePropagation();
		errors.push(event.error);
	};

	window.addEventListener('error', listener, true);

	return { errors, stop: () => window.removeEventListener('error', listener, true) };
}

/**
 * Catches the rejections nobody handled, so they are asserted and do not fail the run. `flush` waits
 * until those of every promise rejected so far, and of the promises derived from them, have arrived.
 * It rejects a marker twice: the events of one turn come in the order of rejection, so the first
 * marker can come before a derived promise, and the second only comes after that whole turn.
 */
export function catchUnhandledRejections(): {
	reasons: unknown[];
	flush: () => Promise<void>;
	stop: () => void;
} {
	const reasons: unknown[] = [];
	const flushes = new Map<unknown, () => void>();
	const listener = (event: PromiseRejectionEvent) => {
		const flushed = flushes.get(event.reason);

		event.preventDefault();
		event.stopImmediatePropagation();

		if (flushed) flushed();
		else reasons.push(event.reason);
	};

	const rejectMarker = () =>
		new Promise<void>((resolve) => {
			const marker = new Error('flush');

			flushes.set(marker, resolve);
			void Promise.reject(marker);
		});

	window.addEventListener('unhandledrejection', listener, true);

	return {
		reasons,
		flush: async () => {
			await rejectMarker();
			await rejectMarker();
		},
		stop: () => window.removeEventListener('unhandledrejection', listener, true)
	};
}

/** Registers hooks that catch the errors reported in each test and fail it if there were any. */
export function expectNoReportedErrors(): void {
	let reported: ReturnType<typeof catchReportedErrors>;

	beforeEach(() => {
		reported = catchReportedErrors();
	});

	afterEach(() => {
		reported.stop();
		expect(reported.errors).toEqual([]);
	});
}
