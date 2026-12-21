// Shared by the tests that depend on the writing direction; excluded from the package.
import { onTestFinished } from 'vitest';

/** Sets the document's text direction until the test ends. */
export function setDirection(dir: 'ltr' | 'rtl'): void {
	document.documentElement.dir = dir;
	onTestFinished(() => document.documentElement.removeAttribute('dir'));
}
