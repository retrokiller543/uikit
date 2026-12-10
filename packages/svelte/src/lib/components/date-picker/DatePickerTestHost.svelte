<script lang="ts">
	import { untrack } from 'svelte';
	import DatePicker from './DatePicker.svelte';
	import type { DatePickerChangeEvent, DatePickerInputEvent } from './types.js';

	type Props = {
		mode?: 'controlled' | 'default';
		initialValue?: string;
		form?: string;
		required?: boolean;
		disabled?: boolean;
		readonly?: boolean;
		min?: string;
		max?: string;
		oninput?: (event: DatePickerInputEvent) => void;
		onchange?: (event: DatePickerChangeEvent) => void;
	};

	let {
		mode = 'controlled',
		initialValue = '2026-08-31',
		form = 'date-form',
		required = false,
		disabled = false,
		readonly = false,
		min,
		max,
		oninput,
		onchange
	}: Props = $props();
	let value = $state<string | undefined>(untrack(() => initialValue));
</script>

<form id="date-form">
	<button type="reset">Reset</button>
</form>

<label for="booking-date">Booking date</label>
{#if mode === 'default'}
	<DatePicker
		id="booking-date"
		name="bookingDate"
		defaultValue={initialValue}
		{form}
		{required}
		{disabled}
		{readonly}
		{min}
		{max}
		{oninput}
		{onchange}
	/>
{:else}
	<DatePicker
		id="booking-date"
		name="bookingDate"
		bind:value
		{form}
		{required}
		{disabled}
		{readonly}
		{min}
		{max}
		{oninput}
		{onchange}
	/>
{/if}

<output data-testid="date-value">{value ?? 'empty'}</output>
<button type="button" onclick={() => (value = '2027-01-15')}>Set externally</button>
