import type { RenderResult } from 'vitest-browser-svelte';

/**
 * Presses the button with this exact accessible name by calling its DOM `click()`. The pointer
 * does not move and focus stays where it is, so a test can change the host from outside the
 * component under test without taking focus from it.
 */
export function press(screen: Pick<RenderResult<any>, 'getByRole'>, name: string) {
	(screen.getByRole('button', { name, exact: true }).element() as HTMLButtonElement).click();
}
