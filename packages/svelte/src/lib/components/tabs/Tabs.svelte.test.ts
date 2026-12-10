import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import { validateTabsItems } from './tabs-model.svelte.js';
import TabsTestHost from './TabsTestHost.svelte';

const ignore = ['data-testid'];

test('links every tab to its panel and keeps to its contract', async () => {
	const screen = await render(TabsTestHost, { withActions: true });
	const root = screen.getByTestId('tabs');
	const list = screen.getByRole('tablist', { name: 'Sections' });
	const overview = screen.getByRole('tab', { name: 'Overview' });
	const disabled = screen.getByRole('tab', { name: 'Disabled' });
	const panel = screen.getByRole('tabpanel', { name: 'Overview' });

	await expect.element(list).toHaveAttribute('aria-orientation', 'horizontal');
	await expect.element(overview).toHaveAttribute('aria-selected', 'true');
	await expect.element(overview).toHaveAttribute('tabindex', '0');
	await expect.element(overview).toHaveAttribute('type', 'button');
	await expect.element(overview).toHaveAttribute('data-selected');
	await expect.element(disabled).toBeDisabled();
	await expect.element(disabled).toHaveAttribute('data-disabled');
	await expect.element(disabled).toHaveAttribute('tabindex', '-1');
	await expect.element(panel).toHaveAttribute('aria-labelledby', overview.element().id);
	await expect.element(panel).toHaveAttribute('tabindex', '0');
	await expect.element(overview).toHaveAttribute('aria-controls', panel.element().id);
	expect(document.querySelectorAll('[role="tabpanel"]')).toHaveLength(4);
	expect(document.querySelectorAll('[role="tabpanel"]:not([hidden])')).toHaveLength(1);
	expectContract(root.element(), 'tabs', { ignore });
});

test('sends class and attributes to the root and listProps to the list', async () => {
	const screen = await render(TabsTestHost, { variant: 'pill', size: 'small' });
	const root = screen.getByTestId('tabs');
	const list = screen.getByRole('tablist');

	await expect.element(root).toHaveClass('custom-tabs', { exact: true });
	await expect.element(root).toHaveAttribute('data-variant', 'pill');
	await expect.element(root).toHaveAttribute('data-size', 'small');
	await expect.element(root).toHaveAttribute('data-sizing', 'content');
	await expect.element(list).toHaveClass('custom-list', { exact: true });
	await expect.element(list).toHaveAttribute('data-testid', 'list');
	await expect.element(list).toHaveAttribute('data-variant', 'pill');
});

test('keeps the tablist limited to tabs and its hidden indicator', async () => {
	const screen = await render(TabsTestHost);
	const list = screen.getByRole('tablist').element();
	const tabs = [...list.querySelectorAll(':scope > [role="tab"]')];

	expect(tabs).toHaveLength(4);
	expect([...list.children].filter((child) => !child.hasAttribute('aria-hidden'))).toEqual(tabs);
	expect(list.querySelector('[data-ui-tabs-indicator]')).toHaveAttribute('aria-hidden', 'true');
});

test('binds value, starts from defaultValue and reports changes with their source', async () => {
	const onchange = vi.fn();
	const screen = await render(TabsTestHost, { initialValue: 'activity', onchange });

	await expect
		.element(screen.getByRole('tab', { name: 'Activity' }))
		.toHaveAttribute('aria-selected', 'true');
	await screen.getByRole('tab', { name: 'Settings' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('settings');
	expect(onchange).toHaveBeenCalledOnce();
	expect(onchange).toHaveBeenCalledWith(
		expect.objectContaining({
			value: 'settings',
			previousValue: 'activity',
			item: expect.objectContaining({ detail: 'Settings panel' }),
			previousItem: expect.objectContaining({ id: 'activity' }),
			source: 'pointer',
			tab: screen.getByRole('tab', { name: 'Settings' }).element()
		})
	);

	await screen.getByRole('tab', { name: 'Settings' }).click();
	expect(onchange).toHaveBeenCalledOnce();

	const uncontrolled = await render(TabsTestHost, { bound: false, defaultValue: 'settings' });
	await expect
		.element(uncontrolled.getByRole('tab', { name: 'Settings' }).last())
		.toHaveAttribute('aria-selected', 'true');
});

test('selects the first enabled item when value names none, without reporting a change', async () => {
	const onchange = vi.fn();
	const screen = await render(TabsTestHost, {
		initialItems: [
			{ id: 'disabled', label: 'Disabled', disabled: true, detail: 'Disabled panel' },
			{ id: 'overview', label: 'Overview', detail: 'Overview panel' }
		],
		initialValue: 'disabled',
		onchange
	});

	await expect.element(screen.getByTestId('value')).toHaveTextContent('overview');
	await expect.element(screen.getByRole('tabpanel', { name: 'Overview' })).toBeVisible();
	expect(onchange).not.toHaveBeenCalled();
});

test('moves the selection to the enabled item at the removed one’s index', async () => {
	const screen = await render(TabsTestHost, { initialValue: 'activity' });

	await screen.getByRole('button', { name: 'Remove selected' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('settings');

	await screen.getByRole('button', { name: 'Remove selected' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('overview');
	await expect
		.element(screen.getByRole('tab', { name: 'Overview' }))
		.toHaveAttribute('aria-selected', 'true');

	await screen.getByRole('button', { name: 'Select disabled' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('overview');
});

test('loads from empty items and selects once they arrive', async () => {
	const screen = await render(TabsTestHost, { initialItems: [] });

	await expect.element(screen.getByTestId('value')).toHaveTextContent('none');
	expect(screen.getByRole('tab').elements()).toHaveLength(0);

	await screen.getByRole('button', { name: 'Load tabs' }).click();
	await expect.element(screen.getByTestId('value')).toHaveTextContent('overview');
	await expect.element(screen.getByRole('tabpanel', { name: 'Overview' })).toBeVisible();
});

test('label and panel snippets receive the item and its state', async () => {
	const screen = await render(TabsTestHost, { withLabel: true });
	const overview = screen.getByRole('tab', { name: 'Overview' });

	await expect.element(overview).toHaveTextContent('Overview*');
	await expect
		.element(screen.getByTestId('panel-activity'))
		.toHaveTextContent('Activity panel 3/4');
	await screen.getByRole('tab', { name: 'Activity' }).click();
	await expect.element(overview).not.toHaveTextContent('*');
});

test('actions render in a bar beside the tablist, outside it', async () => {
	const screen = await render(TabsTestHost, { withActions: true });
	const bar = screen.getByTestId('tabs').element().querySelector('[data-ui-tabs-bar]')!;
	const list = screen.getByRole('tablist').element();
	const action = screen.getByRole('button', { name: 'Add view' });

	expect(bar.contains(list)).toBe(true);
	expect(bar.contains(action.element())).toBe(true);
	expect(list.contains(action.element())).toBe(false);
	expect(action.element().closest('[data-ui-tabs-actions]')).not.toBeNull();
	expect(screen.getByRole('tab').elements()).toHaveLength(4);
	await expect.element(screen.getByTestId('actions-state')).toHaveTextContent('4 overview');

	await screen.getByRole('tab', { name: 'Settings' }).click();
	await expect.element(screen.getByTestId('actions-state')).toHaveTextContent('4 settings');
});

test('renders no bar without actions', async () => {
	const screen = await render(TabsTestHost);
	const root = screen.getByTestId('tabs').element();

	expect(root.querySelector('[data-ui-tabs-bar]')).toBeNull();
	expect(screen.getByRole('tablist').element().parentElement).toBe(root);
});

test('rejects blank and duplicate ids', () => {
	expect(() => validateTabsItems([{ id: ' ', label: 'Blank' }])).toThrow('non-empty id');
	expect(() =>
		validateTabsItems([
			{ id: 'a', label: 'First' },
			{ id: 'a', label: 'Second' }
		])
	).toThrow('"a" is not unique');
	expect(validateTabsItems([{ id: 'a', label: 'A' }])).toHaveLength(1);
});
