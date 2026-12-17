import { expect, expectTypeOf, test } from 'vitest';
import type { ActionBarPlacement, ActionBarProps } from './types.js';

test('accepts an accessible name with a placement, a host and the visibility flags', () => {
	expectTypeOf({ 'aria-label': 'Bulk' }).toMatchTypeOf<ActionBarProps>();
	expectTypeOf({
		'aria-labelledby': 'h',
		placement: 'overlay' as const,
		host: null,
		visible: false,
		keepSpace: true
	}).toMatchTypeOf<ActionBarProps>();
	expect(true).toBe(true);
});

test('rejects a missing name, both names and an unknown placement', () => {
	expectTypeOf({}).not.toMatchTypeOf<ActionBarProps>();
	expectTypeOf({ 'aria-label': 'a', 'aria-labelledby': 'b' }).not.toMatchTypeOf<ActionBarProps>();
	expectTypeOf({ 'aria-label': 'a', placement: 'floating' }).not.toMatchTypeOf<ActionBarProps>();
	expect(true).toBe(true);
});

test('the placement is the union of sticky and overlay', () => {
	expectTypeOf<ActionBarPlacement>().toEqualTypeOf<'sticky' | 'overlay'>();
	expect(true).toBe(true);
});
