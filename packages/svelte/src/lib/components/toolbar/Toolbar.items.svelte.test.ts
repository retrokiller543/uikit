import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import ToolbarTestHost from './ToolbarTestHost.svelte';

type Screen = Awaited<ReturnType<typeof render>>;

const item = (screen: Screen, name: string) => screen.getByRole('button', { name });
const abc = [
	{ id: 'a', label: 'Alpha' },
	{ id: 'b', label: 'Beta' },
	{ id: 'c', label: 'Gamma' },
	{ id: 'd', label: 'Delta' }
];

async function focusItem(screen: Screen, name: string) {
	await item(screen, 'Before').click();
	await userEvent.tab();
	while (document.activeElement?.textContent?.trim() !== name)
		await userEvent.keyboard('{ArrowRight}');
}

test('the tab stop stays on the same id when items are reordered', async () => {
	const screen = await render(ToolbarTestHost, { items: abc });

	await focusItem(screen, 'Gamma');
	await item(screen, 'After').click();
	await screen.rerender({ items: [abc[2], abc[0], abc[1], abc[3]] });
	await expect.element(item(screen, 'Gamma')).toHaveAttribute('tabindex', '0');
	await expect.element(item(screen, 'Alpha')).toHaveAttribute('tabindex', '-1');
});

test('an update while focus is elsewhere never takes focus, even when the tab stop goes away', async () => {
	const screen = await render(ToolbarTestHost, { items: abc });

	await focusItem(screen, 'Beta');
	await item(screen, 'After').click();
	await screen.rerender({ items: [abc[0], abc[2], abc[3]] });
	await expect.element(item(screen, 'After')).toHaveFocus();
	await expect.element(item(screen, 'Gamma')).toHaveAttribute('tabindex', '0');
});

test('when the focused item goes away, focus moves to the nearest item', async () => {
	const screen = await render(ToolbarTestHost, { items: abc });

	await focusItem(screen, 'Beta');
	await screen.rerender({ items: [abc[0], abc[2], abc[3]] });
	await expect.element(item(screen, 'Gamma')).toHaveFocus();
	await expect.element(item(screen, 'Gamma')).toHaveAttribute('tabindex', '0');
});

test('when the focused last item goes away, focus moves to the one before it', async () => {
	const screen = await render(ToolbarTestHost, { items: abc });

	await focusItem(screen, 'Delta');
	await screen.rerender({ items: abc.slice(0, 3) });
	await expect.element(item(screen, 'Gamma')).toHaveFocus();
});

test('when the focused item becomes disabled, focus moves to the nearest enabled item', async () => {
	const screen = await render(ToolbarTestHost, { items: abc });

	await focusItem(screen, 'Beta');
	await screen.rerender({ items: [abc[0], { ...abc[1], disabled: true }, abc[2], abc[3]] });
	await expect.element(item(screen, 'Gamma')).toHaveFocus();
});

test('the tab stop falls to the nearest enabled item when its item goes away unfocused', async () => {
	const screen = await render(ToolbarTestHost, { items: abc });

	await screen.rerender({ items: abc.slice(1) });
	await expect.element(item(screen, 'Beta')).toHaveAttribute('tabindex', '0');
	await screen.rerender({ items: abc.map((entry) => ({ ...entry, disabled: true })) });
	expect(document.querySelectorAll('[data-ui-toolbar] [tabindex="0"]')).toHaveLength(0);
});

test('focus lost with the only item is not owed once the user focuses elsewhere', async () => {
	const only = [{ id: 'a', label: 'Alpha' }];
	const screen = await render(ToolbarTestHost, { items: only });

	await focusItem(screen, 'Alpha');
	await screen.rerender({ items: [] });
	await item(screen, 'After').click();
	await screen.rerender({ items: only });
	await expect.element(item(screen, 'After')).toHaveFocus();
});

test('focus stuck on a disabled item moves to the nearest item once one is enabled again', async () => {
	const pair = abc.slice(0, 2);
	const screen = await render(ToolbarTestHost, { items: pair });

	await focusItem(screen, 'Alpha');
	await screen.rerender({ items: pair.map((entry) => ({ ...entry, disabled: true })) });
	await screen.rerender({ items: [{ ...pair[0], disabled: true }, pair[1]] });
	await expect.element(item(screen, 'Beta')).toHaveFocus();
});

test('focus handed to a control outside the toolbar in the same update is not taken back', async () => {
	const screen = await render(ToolbarTestHost, { items: abc });

	await focusItem(screen, 'Beta');

	const update = screen.rerender({ items: [abc[0], abc[2], abc[3]] });

	item(screen, 'After').element().focus();
	await update;
	await expect.element(item(screen, 'After')).toHaveFocus();
});

test('when every visible item is replaced, focus moves to the new tab stop', async () => {
	const screen = await render(ToolbarTestHost, { items: abc.slice(0, 2) });

	await focusItem(screen, 'Beta');
	await screen.rerender({ items: abc.slice(2) });
	await expect.element(item(screen, 'Delta')).toHaveFocus();
	await expect.element(item(screen, 'Delta')).toHaveAttribute('tabindex', '0');
});
