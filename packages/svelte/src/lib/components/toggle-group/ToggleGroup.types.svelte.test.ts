import { expect, test } from 'vitest';
import type { ToggleGroupProps } from './types.js';

type Column = { width: number };
const options = [
	{ value: 'a', label: 'A', data: { width: 1 } },
	{ value: 'b', label: 'B', data: { width: 2 } }
] satisfies { value: string; label: string; data: Column }[];
const named = { 'aria-label': 'Letters', options };

test('the selection shape follows type', () => {
	const single = { ...named, type: 'single', value: 'a' } satisfies ToggleGroupProps<
		string,
		Column
	>;
	const multiple = {
		...named,
		type: 'multiple',
		defaultValue: ['a']
	} satisfies ToggleGroupProps<string, Column>;

	// @ts-expect-error A single group holds one value.
	({ ...named, type: 'single', value: ['a'] }) satisfies ToggleGroupProps;
	// @ts-expect-error A multiple group holds a list.
	({ ...named, type: 'multiple', value: 'a' }) satisfies ToggleGroupProps;
	// @ts-expect-error Only a single group can be required.
	({ ...named, type: 'multiple', required: true }) satisfies ToggleGroupProps;
	// @ts-expect-error A bound group cannot also set an initial value.
	({ ...named, type: 'single', value: 'a', defaultValue: 'a' }) satisfies ToggleGroupProps;

	expect(single.value).toBe('a');
	expect(multiple.defaultValue).toEqual(['a']);
});

test('the group needs exactly one accessible name', () => {
	// @ts-expect-error The group needs a name.
	({ type: 'single', options }) satisfies ToggleGroupProps;
	({
		type: 'single',
		options,
		'aria-label': 'A',
		'aria-labelledby': 'b'
		// @ts-expect-error One name, not two.
	}) satisfies ToggleGroupProps;
	// @ts-expect-error The role is fixed.
	({ ...named, type: 'single', role: 'toolbar' }) satisfies ToggleGroupProps;

	expect(named.options).toHaveLength(2);
});

test('option data reaches the callback', () => {
	const props = {
		...named,
		type: 'single',
		onvaluechange: ({ option }) => option.data?.width.toFixed()
	} satisfies ToggleGroupProps<string, Column>;

	expect(props.type).toBe('single');
});
