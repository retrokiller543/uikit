// Shared by tests of code that calls `reportError`; excluded from the package.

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
