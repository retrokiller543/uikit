import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { manyAccounts } from '../../test/collection-fixtures.svelte.js';
import { expectContract } from '../../test/contract.js';
import { view } from '../../test/data-view-fixtures.js';
import {
	control,
	expectIds,
	items,
	listOf,
	rendered,
	renderVirtual,
	scrollTo,
	smallVirtualizer,
	spacerOf,
	span,
	topOf
} from '../../test/virtual-fixtures.js';
import DataViewReorderOnMountHost from './DataViewReorderOnMountHost.svelte';
import DataViewVirtualHost from './DataViewVirtualHost.svelte';

/** Renders a virtual list and focuses the input of one of its first items. */
async function renderFocused(id: number, props: Parameters<typeof renderVirtual>[0] = {}) {
	const screen = await renderVirtual(props);
	const input = control(screen, `input-${id}`) as HTMLInputElement;

	input.focus();

	return { screen, input };
}

describe('the focused item', () => {
	test('stays mounted with its neighbours and in place while the range passes it in both directions', async () => {
		const { screen } = await renderFocused(0);

		await scrollTo(screen, 2000, [0, 1, ...span(100, 104)]);

		const input = control(screen, 'input-102') as HTMLInputElement;

		input.focus();
		input.value = 'draft';
		await scrollTo(screen, 4000, [...span(101, 103), ...span(200, 204)]);
		expect(topOf(screen, 200)).toBe(0);
		expect(spacerOf(screen, 'before')).toBe(101 * 20);
		expect(spacerOf(screen, 'between')).toBe(96 * 20);
		expect(spacerOf(screen, 'after')).toBe(95 * 20);
		expectContract(view(screen), 'data-view', { ignore: ['data-testid'] });

		await scrollTo(screen, 1000, [...span(50, 54), ...span(101, 103)]);
		expect(topOf(screen, 50)).toBe(0);
		await scrollTo(screen, 2000, span(100, 104));
		expect(spacerOf(screen, 'between')).toBeUndefined();
		expect(document.activeElement).toBe(input);
		expect(input.value).toBe('draft');
	});

	test('stays mounted when the view turns virtual after its initial range was dropped on mount', async () => {
		const virtualizer = smallVirtualizer({ initialRect: { width: 330, height: 60 } });
		const screen = await render(DataViewReorderOnMountHost, {
			items: items.slice(0, 60),
			virtualizer
		});

		await expectIds(screen, span(0, 59));

		const input = control(screen, 'input-40') as HTMLInputElement;

		input.focus();
		input.value = 'draft';
		await screen.rerender({ settled: true });
		await expectIds(screen, [...span(0, 4), ...span(39, 41)]);

		expect(document.activeElement).toBe(input);
		expect(input.value).toBe('draft');
	});

	test('stays mounted when it took focus as it mounted, before its key was known', async () => {
		const screen = await renderVirtual();

		await screen.rerender({ focusOnMount: 202 });
		await scrollTo(screen, 4000, span(200, 204));

		const input = control(screen, 'input-202');

		expect(document.activeElement).toBe(input);
		await scrollTo(screen, 2000, [...span(100, 104), ...span(201, 203)]);

		expect(input.isConnected).toBe(true);
		expect(document.activeElement).toBe(input);
	});

	test('is followed by key when items are prepended', async () => {
		const { screen, input } = await renderFocused(2);

		await screen.rerender({ items: [...manyAccounts(10, 1000), ...items] });
		await scrollTo(screen, 2200, [...span(1, 3), ...span(100, 104)]);

		expect(document.activeElement).toBe(input);
		expect(spacerOf(screen, 'before')).toBe(11 * 20);
	});

	test('is let go once focus leaves the list, and another takes its place', async () => {
		const outside = document.createElement('button');
		const { screen } = await renderFocused(0);

		document.body.append(outside);
		await scrollTo(screen, 2000, [0, 1, ...span(100, 104)]);
		control(screen, 'input-101').focus();
		await expectIds(screen, span(100, 104));

		await scrollTo(screen, 4000, [...span(100, 102), ...span(200, 204)]);
		outside.focus();
		await expectIds(screen, span(200, 204));

		outside.remove();
	});

	test('stays while focus moves between its own controls', async () => {
		const { screen } = await renderFocused(0);
		const button = control(screen, 'button-0');

		await scrollTo(screen, 2000, [0, 1, ...span(100, 104)]);
		await userEvent.keyboard('{Tab}');

		expect(document.activeElement).toBe(button);
		expect(button.isConnected).toBe(true);
	});

	test('stays when the window loses focus', async () => {
		const { screen, input } = await renderFocused(0);

		await scrollTo(screen, 2000, [0, 1, ...span(100, 104)]);
		input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
		await scrollTo(screen, 4000, [0, 1, ...span(200, 204)]);

		expect(document.activeElement).toBe(input);
	});

	test('is forgotten when it leaves the collection, in browsers that report no lost focus too', async () => {
		const silence = (event: Event) => event.stopImmediatePropagation();
		const { screen, input } = await renderFocused(0);

		window.addEventListener('focusout', silence, true);
		onTestFinished(() => window.removeEventListener('focusout', silence, true));

		await scrollTo(screen, 2000, [0, 1, ...span(100, 104)]);
		await screen.rerender({ items: items.slice(1) });
		await expectIds(screen, span(101, 105));
		expect(input.isConnected).toBe(false);

		await screen.rerender({ items });
		await expectIds(screen, span(100, 104));
	});

	test('is told apart from an item whose key has the same text', async () => {
		const screen = await renderVirtual({
			key: (account) => (account.id === 10 ? '1' : account.id)
		});

		await scrollTo(screen, 200, [1, ...span(11, 14)]);

		const input = control(screen, 'input-10');

		input.focus();
		await scrollTo(screen, 2000, [9, 1, 11, ...span(100, 104)]);

		expect(document.activeElement).toBe(input);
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

describe.each([
	{ layout: 'list', last: 4, top: 2000, first: 100 },
	{ layout: 'grid', last: 14, top: 1000, first: 150 }
] as const)('keyboard focus in a $layout without overscan', ({ layout, last, top, first }) => {
	test('moves on with Tab from the last rendered item, and on through the list', async () => {
		const screen = await renderVirtual({ layout });

		control(screen, `button-${last}`).focus();
		await rendered(screen, last + 1);
		await userEvent.keyboard('{Tab}');
		expect(document.activeElement).toBe(control(screen, `input-${last + 1}`));

		await userEvent.keyboard('{Tab}');
		await rendered(screen, last + 2);
		await userEvent.keyboard('{Tab}');
		expect(document.activeElement).toBe(control(screen, `input-${last + 2}`));
	});

	test('moves back with Shift+Tab from the first rendered item of a scrolled window', async () => {
		const screen = await renderVirtual({ layout });

		listOf(screen).scrollTop = top;
		await rendered(screen, first);
		control(screen, `input-${first}`).focus();
		await rendered(screen, first - 1);
		await userEvent.keyboard('{Shift>}{Tab}{/Shift}');

		expect(document.activeElement).toBe(control(screen, `button-${first - 1}`));
	});
});
