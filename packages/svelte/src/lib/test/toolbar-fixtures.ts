// Shared by the Toolbar tests; excluded from the package.
import type { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';

/** What `render` resolves to. */
export type Screen = Awaited<ReturnType<typeof render>>;

/** The button of the toolbar test host with this accessible name. */
export function item(screen: Screen, name: string) {
	return screen.getByRole('button', { name });
}

/** Puts focus on the toolbar's tab stop, by tabbing in from the button before it. */
export async function enter(screen: Screen): Promise<void> {
	await item(screen, 'Before').click();
	await userEvent.tab();
}
