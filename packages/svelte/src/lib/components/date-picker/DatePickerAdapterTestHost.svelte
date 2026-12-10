<script lang="ts">
	import { untrack } from 'svelte';
	import DatePicker from './DatePicker.svelte';
	import { utcDateAdapter } from '@tosic/uikit-core/date';

	type Props = { initialValue: Date };
	let { initialValue }: Props = $props();
	let value = $state<Date | undefined>(untrack(() => initialValue));
</script>

<form id="adapter-date-form"></form>
<label for="settlement-date">Settlement date</label>
<DatePicker
	id="settlement-date"
	name="settlementDate"
	form="adapter-date-form"
	adapter={utcDateAdapter}
	bind:value
/>
