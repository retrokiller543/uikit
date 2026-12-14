import { userEvent } from 'vitest/browser';

/** Selects everything in the focused field and types `text` over it. */
export async function typeOver(text: string) {
	await userEvent.keyboard('{Control>}a{/Control}');
	await userEvent.keyboard(text);
}
