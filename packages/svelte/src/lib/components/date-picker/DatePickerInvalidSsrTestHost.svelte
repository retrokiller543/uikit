<script lang="ts">
	import DatePicker from './DatePicker.svelte';

	type Props = { scenario: 'value' | 'bounds' };
	let { scenario }: Props = $props();
</script>

{#if scenario === 'value'}
	<DatePicker value="2023-02-29" />
{:else}
	<DatePicker min="2026-12-31" max="2026-01-01" />
{/if}
