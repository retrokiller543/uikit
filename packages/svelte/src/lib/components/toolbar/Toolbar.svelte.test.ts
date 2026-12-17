import { createRawSnippet } from 'svelte';
import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import ToolbarTestHost from './ToolbarTestHost.svelte';

const ignore = ['data-testid'];
const icon = createRawSnippet(() => ({ render: () => '<svg></svg>' }));

test('renders a named toolbar of buttons with one tab stop, within its contract', async () => {
	const screen = await render(ToolbarTestHost);
	const root = screen.getByRole('toolbar', { name: 'Edit' });
	const buttons = screen.getByRole('button', { name: /^(Cut|Copy|Paste)$/ }).all();

	await expect.element(root).toHaveAttribute('aria-orientation', 'horizontal');
	await expect.element(root).toHaveAttribute('data-orientation', 'horizontal');
	await expect.element(root).toHaveClass('custom', { exact: true });
	expect(buttons.map((button) => button.element().getAttribute('tabindex'))).toEqual([
		'0',
		'-1',
		'-1'
	]);
	expectContract(root.element(), 'toolbar', { ignore });
});

test('the vertical orientation is reflected in the markup', async () => {
	const screen = await render(ToolbarTestHost, { orientation: 'vertical' });
	const root = screen.getByRole('toolbar');

	await expect.element(root).toHaveAttribute('aria-orientation', 'vertical');
	await expect.element(root).toHaveAttribute('data-orientation', 'vertical');
	expectContract(root.element(), 'toolbar', { ignore });
});

test('Tab enters the toolbar once and leaves it for the next control', async () => {
	const screen = await render(ToolbarTestHost);

	await screen.getByRole('button', { name: 'Before' }).click();
	await userEvent.tab();
	await expect.element(screen.getByRole('button', { name: 'Cut' })).toHaveFocus();
	await userEvent.tab();
	await expect.element(screen.getByRole('button', { name: 'After' })).toHaveFocus();
	await userEvent.tab({ shift: true });
	await expect.element(screen.getByRole('button', { name: 'Cut' })).toHaveFocus();
});

test('a click reports the typed id, the item and the original event', async () => {
	const onselect = vi.fn();
	const screen = await render(ToolbarTestHost, {
		items: [{ id: 1, label: 'One' }, { id: 2, label: 'Two', note: 'kept' } as never],
		onselect
	});

	await screen.getByRole('button', { name: 'Two' }).click();
	expect(onselect).toHaveBeenCalledOnce();
	expect(onselect).toHaveBeenCalledWith({
		id: 2,
		item: expect.objectContaining({ id: 2, note: 'kept' }),
		event: expect.any(MouseEvent)
	});
});

test('Enter and Space activate the focused item', async () => {
	const onselect = vi.fn();
	const screen = await render(ToolbarTestHost, { onselect });

	await screen.getByRole('button', { name: 'Before' }).click();
	await userEvent.tab();
	await userEvent.keyboard('{Enter}');
	await userEvent.keyboard(' ');
	expect(onselect.mock.calls.map(([event]) => event.id)).toEqual(['cut', 'cut']);
});

test('a throw and a rejection go to onselecterror and the toolbar keeps working', async () => {
	const boom = new Error('boom');
	const onselecterror = vi.fn();
	const onselect = vi.fn((event: { id: string | number }) => {
		if (event.id === 'cut') throw boom;
		if (event.id === 'copy') return Promise.reject(boom);
	});
	const screen = await render(ToolbarTestHost, { onselect, onselecterror });

	await screen.getByRole('button', { name: 'Cut' }).click();
	await screen.getByRole('button', { name: 'Copy' }).click();
	await screen.getByRole('button', { name: 'Paste' }).click();
	await vi.waitFor(() => expect(onselecterror).toHaveBeenCalledTimes(2));
	expect(onselecterror).toHaveBeenNthCalledWith(1, boom, {
		id: 'cut',
		item: expect.objectContaining({ id: 'cut' })
	});
	expect(onselecterror).toHaveBeenNthCalledWith(2, boom, {
		id: 'copy',
		item: expect.objectContaining({ id: 'copy' })
	});
	expect(onselect).toHaveBeenCalledTimes(3);
});

test('without onselecterror a throw and a rejection reach the window error event', async () => {
	const boom = new Error('boom');
	const reported: unknown[] = [];
	const listener = (event: ErrorEvent) => {
		event.preventDefault();
		event.stopImmediatePropagation();
		reported.push(event.error);
	};
	const onselect = vi.fn((event: { id: string | number }) => {
		if (event.id === 'cut') throw boom;
		return Promise.reject(boom);
	});

	window.addEventListener('error', listener, true);
	try {
		const screen = await render(ToolbarTestHost, { onselect });

		await screen.getByRole('button', { name: 'Cut' }).click();
		await screen.getByRole('button', { name: 'Copy' }).click();
		await vi.waitFor(() => expect(reported).toEqual([boom, boom]));
		expect(onselect).toHaveBeenCalledTimes(2);
	} finally {
		window.removeEventListener('error', listener, true);
	}
});

test('a loading focused item sends the arrows to its neighbours', async () => {
	const items = [
		{ id: 'a', label: 'Alpha' },
		{ id: 'b', label: 'Beta' },
		{ id: 'c', label: 'Gamma' }
	];
	const screen = await render(ToolbarTestHost, { items });

	await screen.getByRole('button', { name: 'Before' }).click();
	await userEvent.tab();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(screen.getByRole('button', { name: 'Beta' })).toHaveFocus();
	await screen.rerender({ items: [items[0], { ...items[1], loading: true }, items[2]] });
	await expect.element(screen.getByRole('button', { name: 'Beta' })).toHaveFocus();
	await userEvent.keyboard('{ArrowRight}');
	await expect.element(screen.getByRole('button', { name: 'Gamma' })).toHaveFocus();
	await screen.getByRole('button', { name: 'Beta' }).click({ force: true });
	await expect.element(screen.getByRole('button', { name: 'Beta' })).toHaveFocus();
	await userEvent.keyboard('{ArrowLeft}');
	await expect.element(screen.getByRole('button', { name: 'Alpha' })).toHaveFocus();
});

test('disabled, hidden and loading items never run, and hidden ones are not rendered', async () => {
	const onselect = vi.fn();
	const screen = await render(ToolbarTestHost, {
		items: [
			{ id: 'a', label: 'Alpha', disabled: true },
			{ id: 'b', label: 'Beta', loading: true },
			{ id: 'c', label: 'Gamma', hidden: true },
			{ id: 'd', label: 'Delta' }
		],
		onselect
	});

	await screen.getByRole('button', { name: 'Alpha' }).click({ force: true });
	await screen.getByRole('button', { name: 'Beta' }).click({ force: true });
	await expect.element(screen.getByRole('button', { name: 'Gamma' })).not.toBeInTheDocument();
	expect(onselect).not.toHaveBeenCalled();
	await expect
		.element(screen.getByRole('button', { name: 'Beta' }))
		.toHaveAttribute('aria-busy', 'true');
	await expect
		.element(screen.getByRole('button', { name: 'Delta' }))
		.toHaveAttribute('tabindex', '0');
	await screen.getByRole('button', { name: 'Delta' }).click();
	expect(onselect).toHaveBeenCalledOnce();
});

test('the item snippet renders an item inside its button with its state', async () => {
	const screen = await render(ToolbarTestHost, { withItem: true });
	const copy = screen.getByRole('button', { name: 'Copy' });

	await expect.element(copy).toBeVisible();
	await expect.element(copy.getByText('Copy')).toHaveAttribute('data-custom', 'copy');
	await expect.element(copy.getByText('Copy')).toHaveAttribute('data-index', '1');
	await expect.element(copy.getByText('Copy')).toHaveAttribute('data-count', '3');
	await expect.element(screen.getByRole('button', { name: 'Cut (stop)' })).toBeVisible();
});

test('an item icon is rendered beside the label, hidden from assistive technology', async () => {
	const screen = await render(ToolbarTestHost, {
		items: [{ id: 'a', label: 'Alpha', icon: icon }]
	});

	await expect.element(screen.getByRole('button', { name: 'Alpha' })).toBeVisible();
	expect(document.querySelector('[data-ui-button-icon][aria-hidden="true"]')).not.toBeNull();
});

test('invalid ids throw', async () => {
	await expect(
		render(ToolbarTestHost, {
			items: [
				{ id: 'a', label: 'A' },
				{ id: 'a', label: 'B' }
			]
		})
	).rejects.toThrow('Toolbar item id "a" is not unique.');
	await expect(render(ToolbarTestHost, { items: [{ id: '', label: 'A' }] })).rejects.toThrow(
		'Toolbar item 0 needs a non-empty id.'
	);
});
