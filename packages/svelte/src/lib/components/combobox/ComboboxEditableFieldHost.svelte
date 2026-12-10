<script lang="ts">
	import Field from '../field/Field.svelte';
	import Combobox from './Combobox.svelte';

	const options = [
		{ value: 'sek', label: 'Swedish krona' },
		{ value: 'eur', label: 'Euro' }
	];
</script>

<Field issues={[{ message: 'Choose a currency.' }]} required>
	{#snippet label()}Currency{/snippet}
	{#snippet control(props)}
		<Combobox name="currency" editable {options} {...props} />
	{/snippet}
	{#snippet description()}Used for statements.{/snippet}
	{#snippet errors(issues)}
		{#each issues as issue (issue.message)}<p>{issue.message}</p>{/each}
	{/snippet}
</Field>
