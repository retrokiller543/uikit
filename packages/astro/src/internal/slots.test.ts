import { expect, test } from 'vitest';
import Slotted from '../test/fixtures/Slotted.astro';
import { render } from '../test/render.js';

test('renders content from the prop, escaped, and leaves out what was not given', async () => {
	const body = await render(Slotted, { props: { title: '<b>Draft</b>' } });

	expect(body.querySelector('h2')?.textContent).toBe('<b>Draft</b>');
	expect(body.querySelector('footer')).toBeNull();
});

test('renders content from slots', async () => {
	const slots = { title: '<b>Draft</b>', actions: '<a href="/new">New</a>' };
	const body = await render(Slotted, { slots });

	expect(body.querySelector('h2 > b')?.textContent).toBe('Draft');
	expect(body.querySelector('footer > a')?.textContent).toBe('New');
});

test('throws when a prop and a slot give the same content', async () => {
	const both = render(Slotted, { props: { title: 'Draft' }, slots: { title: 'Draft' } });

	await expect(both).rejects.toThrow('Slotted: pass "title" as a prop or as a slot, not both.');
});

test.each([{}, { title: '' }])('throws when required content is missing: %o', async (props) => {
	await expect(render(Slotted, { props })).rejects.toThrow('Slotted: "title" is required.');
});
