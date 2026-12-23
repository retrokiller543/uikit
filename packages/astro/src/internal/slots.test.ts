import { expect, test } from 'vitest';
import EmptyBadge from '../test/fixtures/EmptyBadge.astro';
import Forwarding from '../test/fixtures/Forwarding.astro';
import FunctionChildren from '../test/fixtures/FunctionChildren.astro';
import Slotted from '../test/fixtures/Slotted.astro';
import SlottedIds from '../test/fixtures/SlottedIds.astro';
import { idsIn, render, renderRoot } from '../test/render.js';
import { uid } from './ids.js';
import { rejectContent } from './slots.js';

const title = '<b>Draft</b>';

test('renders content from the prop, escaped, and leaves out what was not given', async () => {
	const root = await renderRoot(Slotted, { props: { title } });

	expect(root.querySelector('h2')?.textContent).toBe(title);
	expect(root.querySelector('footer')).toBeNull();
});

test.each([
	['directly', Slotted],
	['through a wrapper', Forwarding]
])('renders content from slots given %s', async (_, component) => {
	const slots = { title, actions: '<a href="/new">New</a>' };
	const root = await renderRoot(component, { slots });

	expect(root.querySelector('h2 > b')?.textContent).toBe('Draft');
	expect(root.querySelector('footer > a')?.textContent).toBe('New');
});

test('throws when a prop and a slot give the same content', async () => {
	const both = render(Slotted, { props: { title }, slots: { title } });

	await expect(both).rejects.toThrow('Slotted: pass "title" as a prop or as a slot, not both.');
});

test.each([
	{},
	{ props: { title: '' } },
	{ props: { title: ' ' } },
	{ slots: { title: '' } },
	{ slots: { title: '\n<!-- none -->\n' } },
	{ slots: { title: '<!-- a --> <!-- b -->' } }
])('throws when required content is missing or blank: %j', async (options) => {
	await expect(render(Slotted, options)).rejects.toThrow('Slotted: "title" is required.');
});

test.each(['<!-- open', '<!-- closed --> <!-- open', '<!-- closed --> Draft'])(
	'content with more than closed comments counts as given: %j',
	async (text) => {
		const root = await renderRoot(Slotted, { props: { title: text } });

		expect(root.querySelector('h2')?.textContent).toBe(text);
	}
);

test('content that renders nothing counts as missing', async () => {
	await expect(render(EmptyBadge)).rejects.toThrow('Badge: content is required');
});

test('slots a wrapper forwards without content count as not given', async () => {
	const root = await renderRoot(Forwarding, { props: { title: 'Draft' } });

	expect(root.querySelector('h2')?.textContent).toBe('Draft');
	expect(root.querySelector('footer')).toBeNull();
	await expect(render(Forwarding)).rejects.toThrow('Slotted: "title" is required.');
});

test('renders a slot once, so components in it take their ids once', async () => {
	const request = new Request('https://example.com/');
	const body = await render(SlottedIds, { request });
	const ids = idsIn(body);

	expect(ids).toEqual(['ui-field-1', 'ui-field-2', 'ui-list-1']);
	expect(uid(request, 'field')).toBe('ui-field-3');
});

test('calls a function given as content with the arguments, and checks what it renders', async () => {
	const root = await renderRoot(FunctionChildren);

	expect(root.querySelector('input')?.id).toBe('email');
	await expect(render(FunctionChildren, { props: { empty: true } })).rejects.toThrow(
		'Wired: content is required between its tags.'
	);
});

test('rejects content between the tags, naming the component and what to pass', async () => {
	const rejected = (html: string) =>
		rejectContent('Meter', { has: () => true, render: async () => html }, 'it as "value"');

	await expect(rejected(' <!-- none --> ')).resolves.toBeUndefined();
	await expect(rejected('<b>7</b>')).rejects.toThrow(
		'Meter: pass it as "value", not between its tags.'
	);
});

test('says that a component with nothing to pass takes no content', async () => {
	const slots = { has: () => true, render: async () => '<b>7</b>' };

	await expect(rejectContent('Separator', slots)).rejects.toThrow(
		'Separator: takes no content between its tags.'
	);
});
