// Moving an open drawer: its dialog stays modal, and the controller and `onopenchange` see no close.
import { expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import AppShellMovesTestHost from './AppShellMovesTestHost.svelte';
import { regionOrder } from '../../test/app-shell-fixtures.js';
import { Moves, movesLayouts } from '../../test/app-shell-shell.js';
import type { AppShellController } from './types.js';

const [header, tools, panel] = movesLayouts.default;

test('an open drawer moved to another edge stays modal and open, after the other regions as they reorder', async () => {
	const onopenchange = vi.fn();
	let controller!: AppShellController<typeof Moves.definition>;

	await render(AppShellMovesTestHost, {
		layouts: { default: [header, tools, { ...panel, presentation: 'drawer' }] },
		transition: false,
		onopenchange,
		oncontroller: (given) => (controller = given)
	});
	const dialog = page.getByRole('dialog', { name: 'Panel' });

	await expect.element(dialog).toBeVisible();
	expect(dialog.element().matches(':modal')).toBe(true);
	onopenchange.mockClear();

	controller.move('panel', 'start', 0);

	await expect.element(dialog).toHaveAttribute('data-edge', 'start');
	expect(dialog.element().matches(':modal')).toBe(true);
	expect(regionOrder()).toEqual(['header', 'tools', 'content', 'panel']);
	expect(controller.isOpen('panel')).toBe(true);

	controller.move('tools', 'end');

	await expect.poll(regionOrder).toEqual(['header', 'content', 'tools', 'panel']);
	expect(dialog.element().matches(':modal')).toBe(true);
	expect(onopenchange).not.toHaveBeenCalled();
});
