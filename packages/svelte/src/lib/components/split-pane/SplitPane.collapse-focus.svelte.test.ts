// Where focus goes when the pane that holds it collapses.
import { flushSync, mount, unmount } from 'svelte';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { mouse } from '../../test/real-pointer.js';
import SplitPaneTestHost from './SplitPaneTestHost.svelte';
import {
	collapsedPanes,
	panesOf,
	path,
	renderSplit,
	separators,
	settle,
	type HostProps
} from '../../test/split-pane-fixtures.js';

/** Three panes that can collapse, with focus in the field of one of them. */
async function focusedIn(id: string, props: Partial<HostProps> = {}) {
	const collapsible = { collapsible: true };
	const screen = await renderSplit({
		panes: panesOf(collapsible, collapsible, collapsible),
		...props
	});
	const field = screen.getByLabelText(`Field ${id}`).element() as HTMLElement;

	field.focus({ preventScroll: true });

	return { screen, field };
}

test.each([
	['a', 0],
	['b', 1],
	['c', 1]
])('focus in pane %s moves to separator %d when the app collapses it', async (id, at) => {
	const { screen } = await focusedIn(id);

	await screen.rerender({ collapsed: [id] });
	await settle();

	expect(document.activeElement).toBe(separators()[at]);
});

test('focus in another pane stays where it is', async () => {
	const { screen, field } = await focusedIn('b');

	await screen.rerender({ collapsed: ['a'] });
	await settle();

	expect(document.activeElement).toBe(field);
});

test('moving focus does not scroll the page', async () => {
	const { screen } = await focusedIn('b', { width: '9000px' });
	expect(separators()[0].getBoundingClientRect().left).toBeGreaterThan(innerWidth);

	await screen.rerender({ collapsed: ['b'] });
	await settle();

	expect(document.activeElement).toBe(separators()[1]);
	expect(window.scrollX).toBe(0);
});

test('a disabled separator takes focus until it is left, and Tab goes on from there', async () => {
	const { screen } = await focusedIn('a', { disabled: true });

	await screen.rerender({ collapsed: ['a'] });
	await settle();
	expect(document.activeElement).toBe(separators()[0]);

	await userEvent.tab();

	expect(document.activeElement).toBe(screen.getByLabelText('Field b').element());
	expect(separators()[0]).not.toHaveAttribute('tabindex');
});

test('focus moves when a drag collapses the pane that holds it', async () => {
	const { field } = await focusedIn('a');
	const [from, to] = path(separators()[0], { x: -120 });

	await mouse('Moved', from);
	await mouse('Pressed', from);
	field.focus();
	await mouse('Dragged', to);
	await settle();

	expect(collapsedPanes()).toEqual(['a']);
	expect(document.activeElement).toBe(separators()[0]);
	await mouse('Released', to);
});

test('focus in a shadow root moves to the separator when the app collapses the pane', async () => {
	const host = document.body.appendChild(document.createElement('div'));
	const shadow = host.attachShadow({ mode: 'open' });
	const collapsible = { collapsible: true };
	const props = $state<HostProps>({
		panes: panesOf(collapsible, collapsible, collapsible),
		width: '324px'
	});
	const app = mount(SplitPaneTestHost, { target: shadow, props });

	flushSync();
	const field = shadow.querySelector<HTMLElement>('input[aria-label="Field a"]')!;
	const separator = shadow.querySelector<HTMLElement>('[data-ui-split-pane-separator]')!;
	field.focus({ preventScroll: true });
	expect(shadow.activeElement).toBe(field);

	props.collapsed = ['a'];

	await expect.poll(() => shadow.activeElement).toBe(separator);
	await unmount(app);
	host.remove();
});
