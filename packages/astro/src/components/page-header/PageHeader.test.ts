import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { render, renderRoot } from '../../test/render.js';
import { PageHeader } from './index.js';

const slots = { title: '<h1>Accounts</h1>' };
const optional = ['breadcrumbs', 'eyebrow', 'description', 'metadata', 'actions'];
const all = {
	...slots,
	breadcrumbs: '<nav aria-label="Breadcrumb"><a href="/">Home</a></nav>',
	eyebrow: 'Banking',
	description: 'Everyday spending.',
	metadata: 'Updated today',
	actions: '<button type="button">Export</button>'
};
const optionalParts = optional.map((part) => `[data-ui-page-header-${part}]`).join(', ');

test('renders only the title in a header', async () => {
	const header = await renderRoot(PageHeader, { slots });

	expect(header.localName).toBe('header');
	expect(header.querySelector('[data-ui-page-header-title] h1')?.textContent).toBe('Accounts');
	expect(header.querySelector(optionalParts)).toBeNull();
	expectContract(header, 'page-header');
});

test('renders every part, the title before the actions', async () => {
	const header = await renderRoot(PageHeader, { slots: all });

	const parts = [...header.querySelectorAll('*')].flatMap((element) =>
		[...element.attributes]
			.map((attribute) => attribute.name.replace('data-ui-page-header-', ''))
			.filter((name) => ['main', 'copy', 'title', ...optional].includes(name))
	);

	expect(parts).toEqual([
		'breadcrumbs',
		'main',
		'copy',
		'eyebrow',
		'title',
		'description',
		'metadata',
		'actions'
	]);
	expectContract(header, 'page-header');
});

test('forwards class and attributes to the header and leaves slot out', async () => {
	const props = { id: 'header', class: 'custom-header', 'data-row': '1', slot: 'top' };
	const header = await renderRoot(PageHeader, { slots, props });

	expect(header.id).toBe('header');
	expect(header.className).toBe('custom-header');
	expect(header.getAttribute('data-row')).toBe('1');
	expect(header.hasAttribute('slot')).toBe(false);
});

test('leaves out blank optional parts', async () => {
	const blank = Object.fromEntries(optional.map((part) => [part, ' <!-- none --> ']));
	const header = await renderRoot(PageHeader, { slots: { ...blank, ...slots } });

	expect(header.querySelector(optionalParts)).toBeNull();
});

test.each([{}, { title: '  ' }])('throws without a title: %o', async (empty) => {
	await expect(render(PageHeader, { slots: empty })).rejects.toThrow(
		'PageHeader: "title" is required.'
	);
});
