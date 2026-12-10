<!--
	@component
	A date-only control: a native `<input type="date">` with typed values. The default value is a
	canonical ISO `YYYY-MM-DD` string; an empty input is `undefined`. Values, bounds and form
	submission are always validated ISO civil dates, whatever the app's representation. Every native
	input attribute works (`name`, `form`, `required`, `disabled`, `readonly`), so it also fits a
	Field's `control` snippet.

	Use bindable `value` for state you read, or `defaultValue` for an initial date; they are
	exclusive. A form reset restores the initial date and updates a bound `value` without calling
	`oninput` or `onchange`, and so does setting `value` from outside. A value that is not a string
	needs an `adapter`. Invalid dates and reversed bounds throw.

	The component ships no CSS. A theme styles `[data-ui-date-picker]`.

	@example ISO strings
	```svelte
	<DatePicker name="bookingDate" bind:value={bookingDate} required />
	```

	@example Date values, read with local-calendar semantics
	```svelte
	<DatePicker name="bookingDate" adapter={localDateAdapter} bind:value={bookingDate} />
	```

	@example A Temporal PlainDate supplied by the app
	```svelte
	<DatePicker name="bookingDate" adapter={createTemporalPlainDateAdapter(PlainDate)} bind:value />
	```
-->

<script lang="ts" generics="Value = string">
	import {
		isoDateAdapter,
		parseISODate,
		type DateValueAdapter,
		type ISODate
	} from '@tosic/uikit-core/date';
	import { untrack } from 'svelte';
	import { onFormReset } from '../../utils/form-reset.js';
	import type { DatePickerChangeEvent, DatePickerInputEvent, DatePickerProps } from './types.js';

	let {
		adapter,
		defaultValue,
		value = $bindable(),
		min,
		max,
		oninput,
		onchange,
		...rest
	}: DatePickerProps<Value> = $props();

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while the input is empty.
	const startsFromDefault = untrack(() => defaultValue !== undefined);
	if (startsFromDefault) value = untrack(() => defaultValue);

	const valueAdapter = $derived((adapter ?? isoDateAdapter) as DateValueAdapter<Value>);

	function toISO(current: Value, label: 'value' | 'defaultValue' | 'min' | 'max'): ISODate {
		let result: string;

		try {
			result = valueAdapter.toISO(current);
		} catch {
			throw new RangeError(`DatePicker: ${label} could not be converted to an ISO date.`);
		}

		try {
			return parseISODate(result);
		} catch {
			throw new RangeError(
				`DatePicker: ${label} must convert to a real Gregorian date in YYYY-MM-DD form.`
			);
		}
	}

	const initialISO = untrack(() =>
		value === undefined ? '' : toISO(value, startsFromDefault ? 'defaultValue' : 'value')
	);
	const isoValue = $derived(value === undefined ? '' : toISO(value, 'value'));
	const isoMin = $derived(min === undefined ? undefined : toISO(min, 'min'));
	const isoMax = $derived(max === undefined ? undefined : toISO(max, 'max'));
	const bounds = $derived.by(() => {
		if (isoMin !== undefined && isoMax !== undefined && isoMin > isoMax) {
			throw new RangeError(`DatePicker: min (${isoMin}) must not be after max (${isoMax}).`);
		}

		return { min: isoMin, max: isoMax };
	});

	function read(text: string): Value | undefined {
		return text === '' ? undefined : valueAdapter.fromISO(parseISODate(text));
	}

	const syncReset = onFormReset<HTMLInputElement>((input) => {
		value = read(input.defaultValue);
	});

	function handleInput(event: DatePickerInputEvent): void {
		value = read(event.currentTarget.value);
		oninput?.(event);
	}

	function handleChange(event: DatePickerChangeEvent): void {
		value = read(event.currentTarget.value);
		onchange?.(event);
	}
</script>

<input
	{...rest}
	{@attach syncReset}
	type="date"
	value={isoValue}
	defaultValue={initialISO}
	min={bounds.min}
	max={bounds.max}
	oninput={handleInput}
	onchange={handleChange}
	data-ui-date-picker
/>
