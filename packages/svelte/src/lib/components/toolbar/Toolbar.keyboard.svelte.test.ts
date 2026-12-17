import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import ToolbarTestHost from './ToolbarTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render>>;

const item = (screen: Screen, name: string) => screen.getByRole('button', { name });

async function enter(screen: Screen) {
	await item(screen, 'Before').click();
	await userEvent.tab();
}

const items = [
	{ id: 'a', label: 'Alpha' },
	{ id: 'b', label: 'Beta', disabled: true },
	{ id: 'c', label: 'Gamma', loading: true },
	{ id: 'd', label: 'Delta', hidden: true },
	{ id: 'e', label: 'Epsilon' },
	{ id: 'f', label: 'Zeta' }
];

test('arrows move along the orientation and wrap, skipping disabled, loading and hidden items', async () => {
	const screen = await render(ToolbarTestHost, { items });

	await enter(screen);
	await expect.element(item(screen, 'Alpha')).toHaveFocus();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(item(screen, 'Epsilon')).toHaveFocus();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(item(screen, 'Zeta')).toHaveFocus();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(item(screen, 'Alpha')).toHaveFocus();
	await userEvent.keyboard('{ArrowLeft}');
	await expect.element(item(screen, 'Zeta')).toHaveFocus();
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(item(screen, 'Zeta')).toHaveFocus();
});

test('Home and End go to the first and last available item', async () => {
	const screen = await render(ToolbarTestHost, { items });

	await enter(screen);
	await userEvent.keyboard('{End}');
	await expect.element(item(screen, 'Zeta')).toHaveFocus();
	await userEvent.keyboard('{Home}');
	await expect.element(item(screen, 'Alpha')).toHaveFocus();
});

test('the moved-to item becomes the tab stop, and Tab returns to it', async () => {
	const screen = await render(ToolbarTestHost);

	await enter(screen);
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(item(screen, 'Copy')).toHaveAttribute('tabindex', '0');
	await expect.element(item(screen, 'Cut')).toHaveAttribute('tabindex', '-1');
	await userEvent.tab();
	await expect.element(item(screen, 'After')).toHaveFocus();
	await userEvent.tab({ shift: true });
	await expect.element(item(screen, 'Copy')).toHaveFocus();
});

test('a vertical toolbar moves with ArrowUp and ArrowDown and ignores the horizontal arrows', async () => {
	const screen = await render(ToolbarTestHost, { orientation: 'vertical' });

	await enter(screen);
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(item(screen, 'Cut')).toHaveFocus();
	await userEvent.keyboard('{ArrowDown}');
	await expect.element(item(screen, 'Copy')).toHaveFocus();
	await userEvent.keyboard('{ArrowUp}{ArrowUp}');
	await expect.element(item(screen, 'Paste')).toHaveFocus();
});

test('in a right-to-left context the horizontal arrows are swapped', async () => {
	const screen = await render(ToolbarTestHost, { dir: 'rtl' });

	await enter(screen);
	await userEvent.keyboard('{ArrowLeft}');
	await expect.element(item(screen, 'Copy')).toHaveFocus();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(item(screen, 'Cut')).toHaveFocus();
});

test('a key with a modifier does not move focus', async () => {
	const screen = await render(ToolbarTestHost);

	await enter(screen);
	await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
	await expect.element(item(screen, 'Cut')).toHaveFocus();
});
