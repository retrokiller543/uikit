import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import NavTestHost from './NavTestHost.svelte';

test('renders a labelled nav of groups with named lists and keeps to its contract', async () => {
	const screen = await render(NavTestHost, { custom: true });
	const root = screen.getByTestId('root');
	const ignore = [
		'data-testid',
		'data-template-item',
		'data-is-current',
		'data-template-icon',
		'data-template-badge'
	];
	const navigation = screen.getByRole('navigation', { name: 'Main navigation' });

	await expect.element(navigation).toHaveClass('custom-nav', { exact: true });
	await expect.element(navigation).toHaveAttribute('data-orientation', 'vertical');
	await expect.element(screen.getByRole('list', { name: 'Ledger' })).toBeVisible();
	await expect.element(screen.getByRole('heading', { level: 2, name: 'Ledger' })).toBeVisible();
	expectContract(root.element(), 'nav', { ignore });
});

test('items with a destination are links and the current one has aria-current', async () => {
	const screen = await render(NavTestHost);
	const overview = screen.getByRole('link', { name: /Overview/ });

	await expect.element(overview).toHaveAttribute('href', '/');
	await expect.element(overview).toHaveAttribute('aria-current', 'page');
	await expect
		.element(screen.getByRole('link', { name: 'Accounts' }))
		.not.toHaveAttribute('aria-current');
	expect(screen.container.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
	expect(overview.element().closest('[data-ui-nav-item]')).toHaveAttribute('data-current');
});

test('an item with an onclick or without an href is a button, and onclick runs', async () => {
	const onaction = vi.fn();
	const screen = await render(NavTestHost, { onaction });
	const action = screen.getByRole('button', { name: 'Import' });

	expect(screen.getByRole('link', { name: 'Import' }).query()).toBeNull();
	await expect.element(action).toHaveAttribute('type', 'button');
	await expect.element(screen.getByRole('button', { name: 'Export' })).toBeEnabled();

	await action.click();

	expect(onaction).toHaveBeenCalledOnce();
});

test('a disabled item is a disabled button whose reason is described but visually hidden', async () => {
	const screen = await render(NavTestHost);
	const locked = screen.getByRole('button', { name: 'Locked' });
	const reason = screen.getByText('Requires an upgrade').element();

	expect(screen.getByRole('link', { name: 'Locked' }).query()).toBeNull();
	await expect.element(locked).toBeDisabled();
	expect(locked.element().getAttribute('aria-describedby')).toBe(reason.id);
	expect(reason).toHaveAttribute('data-ui-nav-reason');
	expect(reason.getBoundingClientRect().width).toBeLessThanOrEqual(1);
	expect(getComputedStyle(reason).position).toBe('absolute');
	await expect.element(locked).toHaveAccessibleDescription('Requires an upgrade');
});

test('a description shows below the label', async () => {
	const screen = await render(NavTestHost);

	await expect.element(screen.getByText('Everything')).toHaveAttribute('data-ui-nav-description');
});

test('the item, icon and badge snippets render inside the link and keep the structure', async () => {
	const screen = await render(NavTestHost, { custom: true });
	const link = screen.getByRole('link', { name: /Overview/ }).element();

	expect(link.querySelector('[data-template-item="overview"]')).toHaveAttribute(
		'data-is-current',
		'true'
	);
	expect(link.querySelector('[data-ui-nav-icon]')).toHaveAttribute('aria-hidden', 'true');
	expect(link.querySelector('[data-ui-nav-icon] [data-template-icon="overview"]')).not.toBeNull();
	expect(
		link.querySelector('[data-ui-nav-badge] [data-template-badge="overview"]')
	).toHaveTextContent('4');
	await expect.element(screen.getByRole('link', { name: 'Accounts 0' })).toBeVisible();
});

test('a collapsible group toggles its list with linked ARIA, starting open by default', async () => {
	const screen = await render(NavTestHost);
	const trigger = screen.getByRole('button', { name: 'Tools' });
	const rules = screen.getByText('Rules');

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	const content = document.getElementById(trigger.element().getAttribute('aria-controls')!)!;
	expect(content.getAttribute('aria-labelledby')).toBe(trigger.element().id);
	expect(trigger.element().closest('h2')).toHaveAttribute('data-ui-nav-group-label');
	await expect.element(rules).toBeVisible();

	await trigger.click();

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
	expect(content).toHaveProperty('hidden', true);
	await expect.element(rules).not.toBeVisible();
	expect(trigger.element().closest('[data-ui-nav-group]')).toHaveAttribute('data-state', 'closed');

	await trigger.click();

	await expect.element(rules).toBeVisible();
	expect(trigger.element().closest('[data-ui-nav-group]')).toHaveAttribute('data-state', 'open');
});

test('defaultOpen false starts a collapsible group closed, and a plain group has no trigger', async () => {
	const screen = await render(NavTestHost);
	const archive = screen.getByRole('button', { name: 'Archive' });

	await expect.element(archive).toHaveAttribute('aria-expanded', 'false');
	await expect.element(screen.getByText('Old books')).not.toBeVisible();
	expect(screen.getByRole('button', { name: 'Ledger' }).query()).toBeNull();

	await archive.click();

	await expect.element(screen.getByRole('link', { name: 'Old books' })).toBeVisible();
});

test('every group has its own ids, so repeated navs do not collide', async () => {
	const first = await render(NavTestHost);
	const second = await render(NavTestHost);
	const ids = [
		...first.container.querySelectorAll('[id]'),
		...second.container.querySelectorAll('[id]')
	]
		.map((element) => element.id)
		.filter((id) => id !== '');

	expect(ids.length).toBeGreaterThan(0);
	expect(new Set(ids).size).toBe(ids.length);
});

test('orientation is exposed as data-orientation', async () => {
	const screen = await render(NavTestHost, { orientation: 'horizontal' });

	await expect
		.element(screen.getByTestId('root'))
		.toHaveAttribute('data-orientation', 'horizontal');
});

test('without a theme, a horizontal nav puts groups and items side by side and a vertical one stacks them', async () => {
	const horizontal = await render(NavTestHost, { orientation: 'horizontal' });
	const groups = [...horizontal.container.querySelectorAll('[data-ui-nav-group]')].map((group) =>
		group.getBoundingClientRect()
	);
	const items = [...horizontal.container.querySelectorAll('[data-ui-nav-item]')].slice(0, 2);
	const [first, second] = items.map((item) => item.getBoundingClientRect());

	expect(groups[1].left).toBeGreaterThan(groups[0].left);
	expect(groups[1].top).toBe(groups[0].top);
	expect(second.left).toBeGreaterThanOrEqual(first.right);
	expect(second.top).toBe(first.top);
	await horizontal.unmount();

	const vertical = await render(NavTestHost, { orientation: 'vertical' });
	const stacked = [...vertical.container.querySelectorAll('[data-ui-nav-group]')].map((group) =>
		group.getBoundingClientRect()
	);
	const rows = [...vertical.container.querySelectorAll('[data-ui-nav-item]')].slice(0, 2);
	const [above, below] = rows.map((item) => item.getBoundingClientRect());

	expect(stacked[1].top).toBeGreaterThanOrEqual(stacked[0].bottom);
	expect(below.top).toBeGreaterThanOrEqual(above.bottom);
	expect(below.left).toBe(above.left);
});
