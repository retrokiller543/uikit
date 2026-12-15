// Shared by tests of code that calls `reportError`; excluded from the package.
import { afterEach, beforeEach, expect } from 'vitest';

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
