// Opening and closing regions through Trigger and the controller.
import { expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import AppShellControlsTestHost from './AppShellControlsTestHost.svelte';
import { expectContract } from '../../test/contract.js';
import { box, layoutsOf, regionElement, renderShell, wide } from '../../test/app-shell-fixtures.js';

const [header, sidebar] = wide;
const collapsible = layoutsOf(wide, [header, { ...sidebar, presentation: 'collapsible' }]);
const trigger = () => page.getByTestId('trigger');
const controller = () => page.getByTestId('controller');

test('Trigger controls its region and toggles it on click', async () => {
	const onopenchange = vi.fn();

	await renderShell({ layouts: collapsible, onopenchange });

	const button = trigger().element();

	expectContract(button, 'app-shell', { part: 'trigger', ignore: ['data-testid'] });
	expect(button).toHaveAttribute('aria-controls', regionElement('sidebar')!.id);
	expect(button).toHaveAttribute('aria-expanded', 'true');
	expect(button).toHaveTextContent('Menu open');

	await trigger().click();

	expect(button).toHaveAttribute('aria-expanded', 'false');
	expect(button).toHaveTextContent('Menu closed');
	expect(regionElement('sidebar')).not.toBeVisible();
	expect(onopenchange).toHaveBeenCalledExactlyOnceWith({
		region: 'sidebar',
		open: false,
		source: 'trigger'
	});

	await trigger().click();

	expect(regionElement('sidebar')).toBeVisible();
	expect(onopenchange).toHaveBeenLastCalledWith({
		region: 'sidebar',
		open: true,
		source: 'trigger'
	});
});

test('the controller reads the mode and opens, closes and toggles regions', async () => {
	const onopenchange = vi.fn();

	await renderShell({ layouts: collapsible, onopenchange });

	expect(controller()).toHaveTextContent('wide open');

	await page.getByRole('button', { name: 'Close sidebar' }).click();

	expect(controller()).toHaveTextContent('wide closed');
	expect(trigger()).toHaveAttribute('aria-expanded', 'false');
	expect(regionElement('sidebar')).not.toBeVisible();

	await page.getByRole('button', { name: 'Close sidebar' }).click();
	await page.getByRole('button', { name: 'Toggle sidebar' }).click();

	expect(controller()).toHaveTextContent('wide open');

	await page.getByRole('button', { name: 'Toggle sidebar' }).click();
	await page.getByRole('button', { name: 'Open sidebar' }).click();

	expect(onopenchange.mock.calls.map(([change]) => change)).toEqual([
		{ region: 'sidebar', open: false, source: 'controller' },
		{ region: 'sidebar', open: true, source: 'controller' },
		{ region: 'sidebar', open: false, source: 'controller' },
		{ region: 'sidebar', open: true, source: 'controller' }
	]);
});

test('Trigger renders only in its modes', async () => {
	const screen = await renderShell({ triggerModes: ['narrow'] });

	expect(trigger().query()).toBeNull();

	await screen.rerender({ mode: 'narrow' });

	expect(trigger()).toBeVisible();
});

test('visible: false hides a region and its room without changing its open state', async () => {
	const screen = await renderShell({ layouts: collapsible, sidebarVisible: false });

	expect(regionElement('sidebar')).not.toBeVisible();
	expect(box('content')).toEqual([0, 40, 400, 260]);
	expect(trigger()).toHaveAttribute('aria-expanded', 'false');
	expect(controller()).toHaveTextContent('wide open');

	await screen.rerender({ sidebarVisible: true });

	expect(regionElement('sidebar')).toBeVisible();
	expect(box('content')).toEqual([100, 40, 300, 260]);
	expect(trigger()).toHaveAttribute('aria-expanded', 'true');
});

test.each([
	['docked inline', layoutsOf()],
	['left out of the layout', layoutsOf(wide, [header])]
])('Trigger claims no expanded state for a region %s', async (_, layouts) => {
	await renderShell({ layouts });

	expect(trigger()).not.toHaveAttribute('aria-expanded');
	expect(trigger()).not.toHaveAttribute('aria-controls');
});

test('Trigger claims the expanded state only while its region follows the open state', async () => {
	const screen = await renderShell({ layouts: collapsible });

	expect(trigger()).toHaveAttribute('aria-expanded', 'true');

	await screen.rerender({ layouts: layoutsOf() });

	expect(trigger()).not.toHaveAttribute('aria-expanded');
	expect(trigger()).not.toHaveAttribute('aria-controls');
});

test('a button attached again shows the current expanded state', async () => {
	const screen = await render(AppShellControlsTestHost, { presentation: 'collapsible' });

	await trigger().click();
	await screen.rerender({ button: false });
	await screen.rerender({ button: true });

	expect(trigger()).toHaveAttribute('aria-expanded', 'false');
	expect(trigger()).toHaveAttribute('aria-controls', regionElement('panel')!.id);

	await trigger().click();

	expect(trigger()).toHaveAttribute('aria-expanded', 'true');
});

test('the Region custom controls of a region that is not openable do nothing', async () => {
	const onopenchange = vi.fn();

	await render(AppShellControlsTestHost, { onopenchange });
	await page.getByRole('button', { name: 'Header controls' }).click();

	expect(page.getByTestId('header-state')).toHaveTextContent('open after 1');
	expect(onopenchange).not.toHaveBeenCalled();
});

test("an Area's custom controls open, close and toggle its region", async () => {
	const onopenchange = vi.fn();
	const state = () => page.getByTestId('panel-state');

	await render(AppShellControlsTestHost, { onopenchange });
	await page.getByRole('button', { name: 'Close panel' }).click();

	expect(state()).toHaveTextContent('closed');

	await page.getByRole('button', { name: 'Open panel' }).click();

	expect(state()).toHaveTextContent('open');

	await page.getByRole('button', { name: 'Toggle panel' }).click();

	expect(state()).toHaveTextContent('closed');
	expect(onopenchange.mock.calls.map(([change]) => change.open)).toEqual([false, true, false]);
});
