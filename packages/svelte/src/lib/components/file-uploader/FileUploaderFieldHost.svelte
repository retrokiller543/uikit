<script lang="ts">
	import Field from '../field/Field.svelte';
	import FileUploader from './FileUploader.svelte';
</script>

<Field issues={[{ message: 'Attach a statement.' }]} required>
	{#snippet label()}Statement{/snippet}
	{#snippet control(props)}
		<FileUploader name="statement" {...props} />
	{/snippet}
	{#snippet description()}A CSV file.{/snippet}
	{#snippet errors(issues)}
		{#each issues as issue (issue.message)}<p>{issue.message}</p>{/each}
	{/snippet}
</Field>
