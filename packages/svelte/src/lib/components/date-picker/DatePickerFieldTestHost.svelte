<script lang="ts">
	import Field from '../field/Field.svelte';
	import DatePicker from './DatePicker.svelte';

	let value = $state<string>();
</script>

<Field required>
	{#snippet label()}Due date{/snippet}
	{#snippet control(props)}
		<DatePicker {...props} name="dueDate" class="custom" data-testid="root" bind:value />
	{/snippet}
</Field>
<output data-testid="date-value">{value ?? 'empty'}</output>
