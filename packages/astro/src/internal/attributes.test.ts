import { expect, test } from 'vitest';
import NestedSlots from '../test/fixtures/NestedSlots.astro';
import { render } from '../test/render.js';
import { attributes } from './attributes.js';

test('own attributes win over the ones passed in, also when undefined', () => {
	const rest = { id: 'a', 'data-variant': 'x', 'aria-orientation': 'vertical' };
	const own = { 'data-variant': 'neutral', 'aria-orientation': undefined };

	expect(attributes(rest, own)).toEqual({ id: 'a', 'data-variant': 'neutral' });
});

test('a component in a named slot renders there, without the slot attribute', async () => {
	const body = await render(NestedSlots);

	expect(body.querySelector('h2 > [data-ui-badge]')?.className).toBe('one two');
	expect(body.querySelector('footer > [data-ui-separator]')).not.toBeNull();
	expect(body.querySelector('[slot]')).toBeNull();
});
