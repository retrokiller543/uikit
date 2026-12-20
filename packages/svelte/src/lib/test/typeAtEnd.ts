import { userEvent, type Locator } from 'vitest/browser';

/**
 * Focuses a field and types `text` after what it holds. The fake clock stands still meanwhile,
 * however long the browser takes: `userEvent.type`, `fill` and `click` advance it while they wait,
 * which can run a pending debounce, and `userEvent.keyboard` does not.
 */
export async function typeAtEnd(field: Locator, text: string): Promise<void> {
	(field.element() as HTMLElement).focus();
	await userEvent.keyboard(`{End}${text}`);
}
