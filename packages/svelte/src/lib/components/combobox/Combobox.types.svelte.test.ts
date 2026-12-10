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

test('an editable combobox keeps the value held to the options unless it allows custom text', () => {
	const strict = { options, editable: true, defaultValue: 'sek' } satisfies ComboboxProps<
		'sek' | 'eur',
		Currency
	>;
	const custom = {
		options,
		editable: true,
		allowCustomValue: true,
		value: 'anything',
		oncustomchange: ({ option, source }) => `${option?.data?.code}:${source}`
	} satisfies ComboboxProps<'sek' | 'eur', Currency>;

	// @ts-expect-error Without allowCustomValue the value is one of the options.
	({ options, editable: true, value: 'usd' }) satisfies ComboboxProps<'sek' | 'eur'>;
	// @ts-expect-error The editable props are not available to a select-only combobox.
	({ options, allowCustomValue: true, value: 'anything' }) satisfies ComboboxProps<'sek' | 'eur'>;
	({ options, editable: true, allowCustomValue: true }) satisfies ComboboxProps<'sek' | 'eur'>;
	// @ts-expect-error Typed text is reported through oncustomchange, not onvaluechange.
	const typedText: ComboboxProps<'sek' | 'eur'> = {
		options,
		editable: true,
		allowCustomValue: true,
		onvaluechange: () => {}
	};
	({
		options,
		editable: true,
		onclear: ({ previousValue }) => previousValue
	}) satisfies ComboboxProps<'sek' | 'eur'>;
	// @ts-expect-error Custom text reports Escape through oncustomchange.
	({ options, editable: true, allowCustomValue: true, onclear: () => {} }) satisfies ComboboxProps;
	// @ts-expect-error A select-only combobox never clears its value.
	({ options, onclear: () => {} }) satisfies ComboboxProps;
	// @ts-expect-error A select-only combobox has nothing to filter.
	({ options, filter: () => true }) satisfies ComboboxProps<'sek' | 'eur'>;
	// @ts-expect-error The text field's native attributes are the input's, not the button's.
	({ options, editable: true, type: 'submit' }) satisfies ComboboxProps<'sek' | 'eur'>;

	expect(strict.defaultValue).toBe('sek');
	expect(custom.value).toBe('anything');
	expect(typedText.allowCustomValue).toBe(true);
});

test('editable and allowCustomValue as boolean variables', () => {
	const flag = Math.random() > 2;

	// @ts-expect-error A boolean `editable` matches neither the select-only nor the editable props.
	const mode: ComboboxProps = { options, editable: flag };
	// Known hole: TypeScript splits the boolean into `true | false`, so this is accepted as if it
	// were either strict or custom. Nothing checks that `flag` agrees with the callbacks or the
	// value, so use the literal `allowCustomValue`.
	const custom = { options, editable: true, allowCustomValue: flag } satisfies ComboboxProps;

	expect(mode.editable).toBe(flag);
	expect(custom.allowCustomValue).toBe(flag);
});

test('a multiple combobox holds an array of option values and reports arrays', () => {
	const bound = {
		options,
		multiple: true,
		value: ['sek', 'eur'],
		removable: true,
		onvaluechange: ({ value, previousValue, option, selected }) =>
			`${value.join()}:${previousValue.length}:${option.data?.code}:${selected}`
	} satisfies ComboboxProps<'sek' | 'eur', Currency>;
	const searchable = {
		options,
		multiple: true,
		editable: true,
		defaultValue: ['eur'],
		filter: (option, query) => option.label.startsWith(query),
		removeLabel: (option) => `Drop ${option.data?.code}`
	} satisfies ComboboxProps<'sek' | 'eur', Currency>;

	// @ts-expect-error A multiple combobox holds an array.
	({ options, multiple: true, value: 'eur' }) satisfies ComboboxProps<'sek' | 'eur'>;
	// @ts-expect-error Every value is one of the options.
	({ options, multiple: true, value: ['usd'] }) satisfies ComboboxProps<'sek' | 'eur'>;
	// @ts-expect-error Custom values are single only.
	({ options, multiple: true, editable: true, allowCustomValue: true }) satisfies ComboboxProps;
	// @ts-expect-error Removal and the selected snippet belong to multiple.
	({ options, removable: true }) satisfies ComboboxProps;
	// @ts-expect-error Escape never clears a multiple combobox.
	({ options, multiple: true, editable: true, onclear: () => {} }) satisfies ComboboxProps;
	// @ts-expect-error A select-only multiple combobox has nothing to filter.
	({ options, multiple: true, filter: () => true }) satisfies ComboboxProps;

	expect(bound.value).toEqual(['sek', 'eur']);
	expect(searchable.defaultValue).toEqual(['eur']);
});
