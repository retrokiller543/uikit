import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import BreadcrumbGap from '../../test/fixtures/BreadcrumbGap.astro';
import BreadcrumbStep from '../../test/fixtures/BreadcrumbStep.astro';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { texts } from '../../test/text.js';
import { Breadcrumbs, type BreadcrumbItem } from './index.js';

const items: BreadcrumbItem[] = [
	{ id: 'home', label: 'Home', href: '/' },
	{ id: 'accounts', label: 'Accounts' },
	{ id: 'checking', label: 'Checking', href: '/accounts/checking' }
];
const name = { 'aria-label': 'Breadcrumb' };

/** The trail, and the link or text of each of its steps. */
async function renderTrail(props: Record<string, unknown> = {}) {
	const trail = await renderRoot(Breadcrumbs, { props: { ...name, items, ...props } });
	const steps = [...trail.querySelectorAll('[data-ui-breadcrumbs-item]')];
	const contents = steps.map((step) => step.lastElementChild!);

	return { trail, steps, contents };
}

test('renders a named landmark with links, plain text and separators between them', async () => {
	const { trail, steps, contents } = await renderTrail();

	expect(trail.localName).toBe('nav');
	expect(trail.getAttribute('aria-label')).toBe('Breadcrumb');
	expect(trail.querySelectorAll('ol > li')).toHaveLength(3);
	expect(contents.map((content) => content.localName)).toEqual(['a', 'span', 'a']);
	expect(contents.map((content) => content.getAttribute('href'))).toEqual([
		'/',
		null,
		'/accounts/checking'
	]);
	expect(steps[0].querySelector('[data-ui-breadcrumbs-separator]')).toBeNull();
	expect(texts(trail.querySelectorAll('[aria-hidden="true"]'))).toEqual(['/', '/']);
	expectContract(trail, 'breadcrumbs');
});

test.each([
	{ marked: undefined, current: 2 },
	{ marked: 'accounts', current: 1 }
])('makes one item current, marked: $marked', async ({ marked, current }) => {
	const { steps, contents } = await renderTrail({
		items: items.map((item) => ({ ...item, current: item.id === marked }))
	});

	const expected = items.map((_, index) => index === current);

	expect(steps.map((step) => step.hasAttribute('data-current'))).toEqual(expected);
	expect(contents.map((content) => content.getAttribute('aria-current') === 'page')).toEqual(
		expected
	);
});

test('treats an empty href as plain text', async () => {
	const { contents } = await renderTrail({ items: [{ id: 'a', label: 'A', href: '' }] });

	expect(contents[0].localName).toBe('span');
	expect(contents[0].hasAttribute('href')).toBe(false);
});

test('renders an empty list without items', async () => {
	const { trail, steps } = await renderTrail({ items: [] });

	expect(steps).toHaveLength(0);
	expect(trail.querySelector('ol')).not.toBeNull();
	expectContract(trail, 'breadcrumbs');
});

test('hands the item and separator templates their data', async () => {
	const { trail, contents } = await renderTrail({
		item: BreadcrumbStep,
		separator: BreadcrumbGap
	});

	expect(texts(contents)).toEqual([
		'Home|home|0|3|false',
		'Accounts|accounts|1|3|false',
		'Checking|checking|2|3|true'
	]);
	expect(texts(trail.querySelectorAll('[data-ui-breadcrumbs-separator]'))).toEqual([
		'0|home|accounts',
		'1|accounts|checking'
	]);
	expectContract(trail, 'breadcrumbs');
});

test('forwards class and attributes to the root and leaves slot out', async () => {
	await expectForwarded(Breadcrumbs, { props: { ...name, items } });
});

test.each([
	{
		items: [items[0], items[0]],
		message: 'Breadcrumbs item id "home" must be unique.'
	},
	{
		items: [{ id: ' ', label: 'Blank' }],
		message: 'Breadcrumbs item at index 0 must have a non-empty id.'
	},
	{
		items: items.map((item) => ({ ...item, current: true })),
		message: 'Breadcrumbs accepts at most one current item; received 3.'
	}
])('throws: $message', async (broken) => {
	await expect(render(Breadcrumbs, { props: { ...name, items: broken.items } })).rejects.toThrow(
		broken.message
	);
});
