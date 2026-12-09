<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Field, Input } from '@tosic/uikit-svelte/field';
	import { Textarea } from '@tosic/uikit-svelte/textarea';

	const { Story } = defineMeta({
		title: 'Components/Field',
		component: Field,
		tags: ['autodocs']
	});
</script>

<Story name="Default" asChild>
	<div class="width">
		<Field>
			{#snippet label()}Account name{/snippet}
			{#snippet control(props)}
				<Input name="name" placeholder="Everyday account" {...props} />
			{/snippet}
			{#snippet description()}Shown on statements.{/snippet}
		</Field>
	</div>
</Story>

<Story name="With errors" asChild>
	<div class="width">
		<Field issues={[{ message: 'Enter an account name.' }]} required>
			{#snippet label()}Account name{/snippet}
			{#snippet control(props)}
				<Input name="name" {...props} />
			{/snippet}
			{#snippet description()}Shown on statements.{/snippet}
			{#snippet errors(issues)}
				{#each issues as issue (issue.message)}<p>{issue.message}</p>{/each}
			{/snippet}
		</Field>
	</div>
</Story>

<Story name="Disabled" asChild>
	<div class="width">
		<Field disabled>
			{#snippet label()}Account name{/snippet}
			{#snippet control(props)}
				<Input name="name" value="Everyday account" {...props} />
			{/snippet}
		</Field>
	</div>
</Story>

<Story name="With a textarea" asChild>
	<div class="width">
		<Field>
			{#snippet label()}Notes{/snippet}
			{#snippet control(props)}
				<Textarea name="notes" rows={4} {...props} />
			{/snippet}
			{#snippet description()}Kept with the transaction.{/snippet}
		</Field>
	</div>
</Story>

<style>
	.width {
		display: grid;
		gap: var(--space-3);
		width: 24rem;
	}
</style>
