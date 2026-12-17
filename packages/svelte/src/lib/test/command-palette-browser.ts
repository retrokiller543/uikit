// Browser-mode helpers of the CommandPalette tests, apart from the fixtures the server test imports.
import { render } from 'vitest-browser-svelte';
import CommandPaletteTestHost from '../components/command-palette/CommandPaletteTestHost.svelte';

/** Attributes the test host adds that the contract does not list. */
export const ignore = ['data-testid'];

/** Renders the test host with `props` and opens the palette from its button. */
export async function open(props: Record<string, unknown> = {}) {
	const screen = await render(CommandPaletteTestHost, props);

	await screen.getByRole('button', { name: 'Open palette' }).click();

	return screen;
}
