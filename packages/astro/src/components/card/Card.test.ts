import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { expectForwarded } from '../../test/expect.js';
import { render, renderRoot } from '../../test/render.js';
import { Card, CardBody, CardFooter, CardHeader } from './index.js';

const link = { href: '/accounts/everyday' };
const label = 'Open Everyday account';
const slots = {
	media: '<img alt="" src="data:,">',
	header: '<h2>Everyday account</h2>',
	body: 'Available balance',
	footer: '<button type="button">View transactions</button>'
};

/** The part each child of `card` is, in order. */
function parts(card: Element) {
	return [...card.children].map((child) =>
		child
			.getAttributeNames()
			.find((name) => name.startsWith('data-ui-card-'))
			?.replace('data-ui-card-', '')
	);
}

test('renders the slots in their parts, in order', async () => {
	const card = await renderRoot(Card, { slots });

	expect(parts(card)).toEqual(['media', 'header', 'body', 'footer']);
	expect(card.querySelector('[data-ui-card-header]')?.innerHTML.trim()).toBe(slots.header);
	expect(card.getAttribute('data-variant')).toBe('outlined');
	expect(card.getAttribute('data-size')).toBe('medium');
	expect(card.hasAttribute('data-linked')).toBe(false);
	expect(card.querySelector('a')).toBeNull();
	expectContract(card, 'card');
});

test('exposes variant and size', async () => {
	const card = await renderRoot(Card, { slots, props: { variant: 'elevated', size: 'large' } });

	expect(card.getAttribute('data-variant')).toBe('elevated');
	expect(card.getAttribute('data-size')).toBe('large');
});

test('leaves content between the tags as it is', async () => {
	const card = await renderRoot(Card, { slots: { default: '<p>Composed by hand</p>' } });

	expect(card.innerHTML.trim()).toBe('<p>Composed by hand</p>');
	expectContract(card, 'card');
});

test.each([
	['header', CardHeader],
	['body', CardBody],
	['footer', CardFooter]
])('the %s part forwards its attributes', async (part, component) => {
	const element = await expectForwarded(component, { slots: { default: 'Text' } });

	expect(element.localName).toBe('div');
	expect(element.hasAttribute(`data-ui-card-${part}`)).toBe(true);
	expect(element.textContent?.trim()).toBe('Text');
	expectContract(element, 'card', { part, ignore: ['data-row'] });
});

test.each([CardHeader, CardBody, CardFooter])('a part throws without content', async (part) => {
	await expect(render(part)).rejects.toThrow('content is required between its tags.');
});

test('with href is a stretched link named by its label, with actions beside it', async () => {
	const actions = '<button type="button">More actions</button>';
	const card = await renderRoot(Card, {
		props: { ...link, target: '_blank', rel: 'noopener' },
		slots: { body: 'Balance', label, actions }
	});
	const anchor = card.querySelector('a')!;

	expect(card.hasAttribute('data-linked')).toBe(true);
	expect(parts(card)).toEqual(['body', 'link', 'actions']);
	expect(anchor.getAttribute('href')).toBe(link.href);
	expect(anchor.getAttribute('target')).toBe('_blank');
	expect(anchor.getAttribute('rel')).toBe('noopener');
	expect(anchor.textContent?.trim()).toBe(label);
	expect(anchor.querySelector('[data-ui-card-link-label]')).not.toBeNull();
	expect(card.hasAttribute('target')).toBe(false);
	expect(card.querySelector('[data-ui-card-actions]')?.innerHTML.trim()).toBe(actions);
	expectContract(card, 'card');
});

test('links composed content too', async () => {
	const card = await renderRoot(Card, { props: link, slots: { default: 'Balance', label } });

	expect(card.querySelector('[data-ui-card-link]')?.textContent?.trim()).toBe(label);
	expectContract(card, 'card');
});

test('forwards class and attributes to the root and leaves slot out', async () => {
	const card = await expectForwarded(Card, { slots, props: { role: 'article' } });

	expect(card.getAttribute('role')).toBe('article');
});

test.each([
	[{}, {}, 'content is required'],
	[{}, { header: 'Title' }, 'content is required'],
	[{}, { body: 'A', default: 'B' }, 'not both'],
	[{}, { default: 'A', header: 'B' }, 'need the "body" slot'],
	[{}, { default: 'A', footer: 'B' }, 'need the "body" slot'],
	[{}, { default: 'A', media: 'B' }, 'need the "body" slot'],
	[link, { body: 'A' }, '"label" is required'],
	[{}, { body: 'A', label: 'B' }, 'need "href"'],
	[{}, { body: 'A', actions: 'B' }, 'need "href"']
])('throws for props %o with slots %o', async (props, slots, message) => {
	const rendering = render(Card, { props, slots });

	await expect(rendering).rejects.toThrow(/^Card: /);
	await expect(render(Card, { props, slots })).rejects.toThrow(message);
});
