import { expect, onTestFinished, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { expectContract } from '../../test/contract.js';
import { addStyles } from '../../test/styles.js';
import { createToaster, toast } from './store.svelte.js';
import Toaster from './Toaster.svelte';
import {
	closingStyles,
	dragMarkup,
	renderToaster,
	rootElement,
	settle,
	toastElement,
	toastElements
} from '../../test/toaster-fixtures.js';
import type { ToastPosition } from './types.js';

const positions = [
	'top-start',
	'top-center',
	'top-end',
	'bottom-start',
	'bottom-center',
	'bottom-end'
] as const;
const cases = positions.flatMap((position) =>
	(['ltr', 'rtl'] as const).flatMap((dir) =>
		(['stack', 'list'] as const).map((layout) => [position, dir, layout] as const)
	)
);

function expectAt(box: DOMRect, position: ToastPosition, dir: 'ltr' | 'rtl'): void {
	const [edge, side] = position.split('-');
	const { clientWidth, clientHeight } = document.documentElement;
	const left = (side === 'start') === (dir === 'ltr');

	expect(edge === 'top' ? box.top : clientHeight - box.bottom).toBeCloseTo(0, 0);
	if (side === 'center') expect(box.left + box.right).toBeCloseTo(clientWidth, -1);
	else expect(left ? box.left : clientWidth - box.right).toBeCloseTo(0, 0);

	expect(box.width).toBeLessThan(clientWidth / 2);
}

test.each(cases)(
	'%s puts the newest toast at that edge without a theme (%s, %s)',
	async (position, dir, layout) => {
		document.documentElement.dir = dir;
		onTestFinished(() => document.documentElement.removeAttribute('dir'));
		const { store } = await renderToaster({ position, layout });

		store('One');
		store('Two');
		await settle();

		expectAt(toastElement('Two').getBoundingClientRect(), position, dir);
		expect(rootElement()).toHaveAttribute('data-position', position);
	}
);

test('keeps to its contracts and passes class and attributes to the root', async () => {
	const { store } = await renderToaster({ class: 'mine', id: 'toasts', withIcon: true });

	store.success('Saved', {
		description: 'All of it',
		action: { label: 'Undo' },
		cancel: { label: 'No' }
	});
	store.loading('Wait', { dismissible: false });
	await settle();

	expectContract(rootElement(), 'toaster', { ignore: dragMarkup });
	expect(rootElement()).toHaveClass('mine', { exact: true });
	expect(rootElement().id).toBe('toasts');
	expect(toastElement('Saved')).toHaveAttribute('data-variant', 'success');
	expect(toastElement('Wait')).toHaveAttribute('data-loading');
});

test('the region, the toast and the close button are named, also by labels', async () => {
	const { screen, store } = await renderToaster();

	store('Saved', { description: 'All of it' });
	store.loading('');
	await settle();

	await expect.element(screen.getByRole('region', { name: 'Notifications' })).toBeInTheDocument();
	await expect
		.element(screen.getByRole('listitem', { name: 'Saved' }))
		.toHaveAccessibleDescription('All of it');
	expect(toastElement('Loading')).toBeDefined();

	await screen.rerender({
		toaster: store,
		labels: { viewport: 'Aviseringar', close: 'Stäng', loading: 'Laddar' }
	});

	await expect.element(screen.getByRole('region', { name: 'Aviseringar' })).toBeInTheDocument();
	expect(screen.getByRole('button', { name: 'Stäng' }).elements()).toHaveLength(2);
	expect(toastElement('Laddar')).toBeDefined();
});

test('the page beside the toasts takes clicks and the toasts do too', async () => {
	const { store } = await renderToaster();

	store('One');
	await settle();
	const box = toastElement('One').getBoundingClientRect();

	expect(rootElement().contains(document.elementFromPoint(box.left - 20, box.top + 2))).toBe(false);
	expect(toastElement('One').contains(document.elementFromPoint(box.left + 2, box.top + 2))).toBe(
		true
	);
});

test('toasts beyond the limit wait hidden and inert, whatever display a theme gives them', async () => {
	addStyles('[data-ui-toast] { display: flex }');
	const { screen, store } = await renderToaster({ limit: 2 });

	for (const title of ['One', 'Two', 'Three']) store(title, { id: title });

	await settle();

	expect(toastElement('One')).toHaveAttribute('data-hidden');
	expect(toastElement('One').inert).toBe(true);
	expect(toastElement('One').getClientRects()).toHaveLength(0);
	expect(screen.getByRole('listitem').elements()).toHaveLength(2);
	expect(toastElement('Two').inert).toBe(false);

	store.dismiss('Three');
	await settle();

	expect(toastElement('One')).not.toHaveAttribute('data-hidden');
	expect(toastElement('One').inert).toBe(false);
});

test.each([
	[0, 1],
	[Infinity, 4]
])('a limit of %s shows %i of four toasts', async (limit, count) => {
	const { screen, store } = await renderToaster({ limit });

	for (const title of ['One', 'Two', 'Three', 'Four']) store(title);

	await settle();

	expect(screen.getByRole('listitem').elements()).toHaveLength(count);
	expect(document.querySelectorAll('[data-front]')).toHaveLength(1);
});

test('an update changes the same element and a reused id of a closing toast makes a new one', async () => {
	addStyles(closingStyles);
	const { store } = await renderToaster();

	store('One', { id: 'a' });
	await settle();
	const [first] = toastElements();
	store('Changed', { id: 'a' });
	await settle();

	expect(toastElements()).toEqual([first]);
	expect(first.textContent).toContain('Changed');

	store.dismiss('a');
	store('Fresh', { id: 'a' });
	await settle();

	expect(toastElements()).toHaveLength(2);
	expect(toastElements()[0]).toBe(first);
	expect(first).toHaveAttribute('data-state', 'closing');
});

test('the item and icon snippets render every toast and keep its buttons', async () => {
	const ondismiss = vi.fn();
	const { screen, store } = await renderToaster({ withItem: true, withIcon: true });

	store.info('Saved', { data: 'Ada', action: { label: 'Undo' }, ondismiss });
	await settle();

	expect(toastElement('Saved for Ada').querySelector('[data-ui-toast-icon]')).toHaveTextContent(
		'icon info'
	);
	expect(toastElement('Saved').querySelector('[data-ui-toast-title]')).toBeNull();
	await expect.element(screen.getByRole('button', { name: 'Undo' })).toBeVisible();

	await screen.getByRole('button', { name: 'Got it' }).click();
	await settle();

	expect(ondismiss).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reason: 'close' }));
	expect(toastElements()).toHaveLength(0);
});

test('two toasters show their own stores', async () => {
	const other = createToaster();
	await renderToaster({ id: 'first' });
	const { store } = await renderToaster({ toaster: other, id: 'second', position: 'top-start' });

	store('Only there');
	await settle();

	expect(document.querySelector('#first [data-ui-toast]')).toBeNull();
	expect(document.querySelector('#second [data-ui-toast]')).not.toBeNull();
});

test('a toaster without a store shows the shared toast', async () => {
	onTestFinished(() => toast.dismiss());
	await render(Toaster);

	toast('Shared');
	await settle();

	expect(toastElements()).toHaveLength(1);
	expect(toastElement('Shared')).toHaveAttribute('data-state', 'open');
});
