import { expect, test } from 'vitest';
import type { Snippet } from 'svelte';
import type { ComboboxProps } from './types.js';

type Currency = { code: string };
const options = [
	{ value: 'sek', label: 'Swedish krona', data: { code: 'SEK' } },
	{ value: 'eur', label: 'Euro', data: { code: 'EUR' } }
] satisfies { value: 'sek' | 'eur'; label: string; data: Currency }[];

test('the value is one of the option values, bound or default but not both', () => {
	const bound = { options, value: 'eur' } satisfies ComboboxProps<'sek' | 'eur', Currency>;
	const initial = { options, defaultValue: 'sek' } satisfies ComboboxProps<'sek' | 'eur', Currency>;

	// @ts-expect-error Not an option value.
	({ options, value: 'usd' }) satisfies ComboboxProps<'sek' | 'eur', Currency>;
	// @ts-expect-error A bound combobox cannot also set an initial value.
	({ options, value: 'eur', defaultValue: 'sek' }) satisfies ComboboxProps<'sek' | 'eur'>;
	// @ts-expect-error A select-only combobox holds one value.
	({ options, value: ['eur'] }) satisfies ComboboxProps<'sek' | 'eur'>;

	expect(bound.value).toBe('eur');
	expect(initial.defaultValue).toBe('sek');
});

test('options own the structure and the combobox owns its trigger semantics', () => {
	// @ts-expect-error Options are data-driven; there is nothing to compose.
	({ options, children: {} as Snippet }) satisfies ComboboxProps;
	// @ts-expect-error The role is fixed.
	({ options, role: 'button' }) satisfies ComboboxProps;
	// @ts-expect-error The trigger is always a plain button.
	({ options, type: 'submit' }) satisfies ComboboxProps;
	// @ts-expect-error The expanded state is the combobox's.
	({ options, 'aria-expanded': true }) satisfies ComboboxProps;

	expect(options).toHaveLength(2);
});

test('option data reaches the change callback', () => {
	const props = {
		options,
		onvaluechange: ({ option, previousValue }) => `${option.data?.code}:${previousValue ?? ''}`
	} satisfies ComboboxProps<'sek' | 'eur', Currency>;

	expect(props.options).toBe(options);
});
