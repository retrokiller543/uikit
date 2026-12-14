import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { manyAccounts } from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import { view } from '../../test/data-view-fixtures.js';
import {
	expectIds,
	scrollTo,
	smallVirtualizer,
	spacerOf,
	span,
	topOf
} from '../../test/virtual-fixtures.js';
import DataViewVirtualHost from './DataViewVirtualHost.svelte';

const items = manyAccounts(300);

/** Renders a virtual list and focuses the input of one of its first items. */
async function renderFocused(id: number, props = {}) {
	const virtualizer = smallVirtualizer();
	const screen = await render(DataViewVirtualHost, { items, virtualizer, ...props });
	const input = screen.getByTestId(`input-${id}`).element() as HTMLInputElement;

	input.focus();

	return { screen, input };
}

describe('the focused item', () => {
	test('stays mounted and in place while the range passes it in both directions', async () => {
		const { screen } = await renderFocused(0);

		await scrollTo(screen, 2000, [0, ...span(100, 104)]);

		const input = screen.getByTestId('input-102').element() as HTMLInputElement;

		input.focus();
		input.value = 'draft';
		await scrollTo(screen, 4000, [102, ...span(200, 204)]);
		expect(topOf(screen, 200)).toBe(0);
		expect(spacerOf(screen, 'before')).toBe(102 * 20);
		expect(spacerOf(screen, 'between')).toBe(97 * 20);
		expect(spacerOf(screen, 'after')).toBe(95 * 20);
		expectContract(view(screen), 'data-view', { ignore: ['data-testid'] });

		await scrollTo(screen, 1000, [...span(50, 54), 102]);
		expect(topOf(screen, 50)).toBe(0);
		await scrollTo(screen, 2000, span(100, 104));
		expect(spacerOf(screen, 'between')).toBeUndefined();
		expect(document.activeElement).toBe(input);
		expect(input.value).toBe('draft');
	});

	test('is followed by key when items are prepended', async () => {
		const { screen, input } = await renderFocused(2);

		await screen.rerender({ items: [...manyAccounts(10, 1000), ...items] });
		await scrollTo(screen, 2200, [2, ...span(100, 104)]);

		expect(document.activeElement).toBe(input);
		expect(spacerOf(screen, 'before')).toBe(12 * 20);
	});

	test('is let go once focus leaves the list, and another takes its place', async () => {
		const outside = document.createElement('button');
		const { screen } = await renderFocused(0);

		document.body.append(outside);
		await scrollTo(screen, 2000, [0, ...span(100, 104)]);
		screen.getByTestId('input-101').element().focus();
		await expectIds(screen, span(100, 104));

		await scrollTo(screen, 4000, [101, ...span(200, 204)]);
		outside.focus();
		await expectIds(screen, span(200, 204));

		outside.remove();
	});

	test('stays while focus moves between its own controls', async () => {
		const { screen } = await renderFocused(0);
		const button = screen.getByTestId('button-0').element();

		await scrollTo(screen, 2000, [0, ...span(100, 104)]);
		await userEvent.keyboard('{Tab}');

		expect(document.activeElement).toBe(button);
		expect(button.isConnected).toBe(true);
	});

	test('stays when the window loses focus', async () => {
		const { screen, input } = await renderFocused(0);

		await scrollTo(screen, 2000, [0, ...span(100, 104)]);
		input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
		await scrollTo(screen, 4000, [0, ...span(200, 204)]);

		expect(document.activeElement).toBe(input);
	});

	test('is forgotten when it leaves the collection, in browsers that report no lost focus too', async () => {
		const silence = (event: Event) => event.stopImmediatePropagation();
		const { screen, input } = await renderFocused(0);

		window.addEventListener('focusout', silence, true);
		onTestFinished(() => window.removeEventListener('focusout', silence, true));

		await scrollTo(screen, 2000, [0, ...span(100, 104)]);
		await screen.rerender({ items: items.slice(1) });
		await expectIds(screen, span(101, 105));
		expect(input.isConnected).toBe(false);

		await screen.rerender({ items });
		await expectIds(screen, span(100, 104));
	});

	test('leaves the focus handlers of the app in place', async () => {
		const onfocusin = vi.fn();
		const onfocusout = vi.fn();
		const { input } = await renderFocused(0, { onfocusin, onfocusout });

		input.blur();

		expect(onfocusin).toHaveBeenCalledOnce();
		expect(onfocusout).toHaveBeenCalledOnce();
	});
});
