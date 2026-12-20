// Shared by tests that need a stylesheet of their own; excluded from the package.
import { onTestFinished } from 'vitest';

/** Adds a stylesheet at the end of the document's head until the running test has finished. */
export function addStyles(css: string): void {
	const style = document.createElement('style');

	style.textContent = css;
	document.head.append(style);
	onTestFinished(() => style.remove());
}
