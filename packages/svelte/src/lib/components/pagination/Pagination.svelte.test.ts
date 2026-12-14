import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { userEvent } from 'vitest/browser';
import { expectContract } from '../../test/contract.js';
import Pagination from './Pagination.svelte';
import PaginationTestHost from './PaginationTestHost.svelte';
import type { PaginationLabels } from './types.js';

test('renders a named nav with a list, aria-current, gaps and its contract', async () => {
	const screen = await render(PaginationTestHost, { pages: 10, initialPage: 5 });
	const nav = screen.getByRole('navigation', { name: 'Pagination' });
	const list = nav.element().querySelector('ul')!;
	const gaps = nav.element().querySelectorAll('[data-ui-pagination-gap]');

	await expect.element(nav).toHaveClass('custom', { exact: true });
	expect([...list.querySelectorAll('li')].map((item) => item.textContent?.trim())).toEqual([
		'Previous',
		'1',
		'…',
		'4',
		'5',
		'6',
		'…',
		'10',
		'Next'
	]);
	expect(gaps).toHaveLength(2);
	for (const gap of gaps) expect(gap).toHaveAttribute('aria-hidden', 'true');

	await expect
		.element(screen.getByRole('button', { name: 'Page 5' }))
		.toHaveAttribute('aria-current', 'page');
	await expect
		.element(screen.getByRole('button', { name: 'Page 4' }))
		.not.toHaveAttribute('aria-current');
	for (const button of nav.element().querySelectorAll('button')) {
		expect(button).toHaveAttribute('type', 'button');
	}

	expectContract(nav.element(), 'pagination');
});

test('siblings and boundaries choose how many pages show', async () => {
	const screen = await render(PaginationTestHost, {
		pages: 20,
		initialPage: 10,
		siblings: 2,
		boundaries: 2
	});
	const names = screen
		.getByRole('button')
		.all()
		.map((button) => button.element().textContent?.trim());

	expect(names).toEqual(['Previous', '1', '2', '8', '9', '10', '11', '12', '19', '20', 'Next']);
});

test('a page button moves the bound page and reports the change once', async () => {
	const onpagechange = vi.fn();
	const screen = await render(PaginationTestHost, { pages: 4, onpagechange });

	await screen.getByRole('button', { name: 'Page 3' }).click();
	await expect.element(screen.getByTestId('page')).toHaveTextContent('3');
	expect(onpagechange).toHaveBeenCalledExactlyOnceWith({ page: 3, previousPage: 1 });
	await screen.getByRole('button', { name: 'Page 3' }).click();
	await screen.getByRole('button', { name: 'Next' }).click();
	await expect.element(screen.getByTestId('page')).toHaveTextContent('4');
	expect(onpagechange).toHaveBeenCalledTimes(2);
	expect(onpagechange).toHaveBeenLastCalledWith({ page: 4, previousPage: 3 });
	await screen.getByRole('button', { name: 'Previous' }).click();
	await expect.element(screen.getByTestId('page')).toHaveTextContent('3');
});

test('previous and next are disabled at the ends', async () => {
	const screen = await render(PaginationTestHost, { pages: 3 });
	const previous = screen.getByRole('button', { name: 'Previous' });
	const next = screen.getByRole('button', { name: 'Next' });

	await expect.element(previous).toBeDisabled();
	await expect.element(previous).toHaveAttribute('data-disabled');
	await expect.element(next).toBeEnabled();
	await expect.element(next).not.toHaveAttribute('data-disabled');
	await screen.getByRole('button', { name: 'Page 3' }).click();
	await expect.element(next).toBeDisabled();
	await expect.element(previous).toBeEnabled();
});

test('a single page disables both ends', async () => {
	const screen = await render(Pagination, { pages: 1 });

	await expect.element(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
	await expect.element(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
});

test('disabled disables every control', async () => {
	const screen = await render(PaginationTestHost, { pages: 4, initialPage: 2, disabled: true });

	for (const button of screen.getByRole('button').all()) {
		await expect.element(button).toBeDisabled();
		await expect.element(button).toHaveAttribute('data-disabled');
	}
});

test.each([
	{ control: 'Next', page: 'Page 3' },
	{ control: 'Previous', page: 'Page 1' }
])('pressing $control at the end moves focus to $page', async ({ control, page }) => {
	const screen = await render(PaginationTestHost, { pages: 3, initialPage: 2 });
	const pressed = screen.getByRole('button', { name: control });

	(pressed.element() as HTMLElement).focus();
	await userEvent.keyboard('{Enter}');
	await expect.element(pressed).toBeDisabled();
	await expect.element(screen.getByRole('button', { name: page })).toHaveFocus();
});

test('focus the app moved in onpagechange stays where the app put it', async () => {
	const target = document.createElement('button');

	document.body.append(target);

	const screen = await render(PaginationTestHost, {
		pages: 3,
		initialPage: 2,
		onpagechange: () => target.focus()
	});
	const next = screen.getByRole('button', { name: 'Next' });

	(next.element() as HTMLElement).focus();
	await userEvent.keyboard('{Enter}');
	await expect.element(next).toBeDisabled();
	expect(document.activeElement).toBe(target);
	target.remove();
});

test('focus stays on a control that remains enabled', async () => {
	const screen = await render(PaginationTestHost, { pages: 5 });
	const next = screen.getByRole('button', { name: 'Next' });

	(next.element() as HTMLElement).focus();
	await userEvent.keyboard('{Enter}');
	await expect.element(screen.getByTestId('page')).toHaveTextContent('2');
	await expect.element(next).toHaveFocus();
});

test('the status shows the page and has no item count in standalone mode', async () => {
	const status = vi.fn<PaginationLabels['status']>((state) => JSON.stringify(state));
	const screen = await render(PaginationTestHost, { pages: 4, initialPage: 2, status: true });

	await expect.element(screen.getByRole('status')).toHaveTextContent('Page 2 of 4');
	await screen.rerender({ labels: { status } });
	expect(status).toHaveBeenLastCalledWith({ page: 2, pages: 4, from: 0, to: 0, total: 0 });
});

test('labels are merged over the English defaults', async () => {
	const screen = await render(PaginationTestHost, {
		pages: 3,
		labels: { nav: 'Sidor', next: 'Nästa', page: (page) => `Sida ${page}` }
	});

	await expect.element(screen.getByRole('navigation', { name: 'Sidor' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Nästa' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Sida 1' })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Previous' })).toBeVisible();
});

test('pages of 0 or a fraction throw invalid-page', async () => {
	await expect(render(Pagination, { pages: 0 })).rejects.toMatchObject({ code: 'invalid-page' });
	await expect(render(Pagination, { pages: 2.5 })).rejects.toMatchObject({ code: 'invalid-page' });
});

test('a bound page past the last shows the last page', async () => {
	const screen = await render(PaginationTestHost, { pages: 3, initialPage: 9 });

	await expect
		.element(screen.getByRole('button', { name: 'Page 3' }))
		.toHaveAttribute('aria-current', 'page');
});

test('wraps its controls in a narrow container without overflowing, with no theme', async () => {
	const screen = await render(PaginationTestHost, { pages: 40, initialPage: 20, status: true });
	const nav = screen.container.querySelector<HTMLElement>('[data-ui-pagination]')!;
	const list = nav.querySelector<HTMLElement>('[data-ui-pagination-list]')!;
	const rows = (parent: HTMLElement) =>
		new Set([...parent.children].map((child) => Math.round(child.getBoundingClientRect().top)));

	nav.parentElement!.style.width = '160px';

	expect(rows(list).size).toBeGreaterThan(1);
	expect(rows(list).size).toBeLessThan(list.children.length);
	expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
	expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth);
});
