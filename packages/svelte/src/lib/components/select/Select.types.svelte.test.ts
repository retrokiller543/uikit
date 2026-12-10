import { expect, test } from 'vitest';
import type { Snippet } from 'svelte';
import type { SelectProps } from './types.js';

test('a Select takes options and groups, bound or default but not both', () => {
	const grouped = {
		options: [{ label: 'Nordic', options: [{ value: 'sek', label: 'Krona' }] }],
		defaultValue: 'sek'
	} satisfies SelectProps;

	// @ts-expect-error A bound select cannot also set an initial value.
	({ options: [], value: 'a', defaultValue: 'a' }) satisfies SelectProps;
	// @ts-expect-error Native options hold text only; there is no option snippet.
	({ options: [], children: {} as Snippet }) satisfies SelectProps;
	// @ts-expect-error A Select holds one value.
	({ options: [], multiple: true }) satisfies SelectProps;

	// @ts-expect-error A Select is a dropdown; there is no list-box size.
	({ options: [], size: 4 }) satisfies SelectProps;

	expect(grouped.defaultValue).toBe('sek');
});
