<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Field, Input } from '@tosic/uikit-svelte/field';

	const { Story } = defineMeta({
		title: 'Components/Field',
		component: Field,
		tags: ['autodocs'],
		argTypes: {
			required: { control: 'boolean' },
			disabled: { control: 'boolean' }
		}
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

<Story name="Input types" asChild>
	<div class="width">
		<Input type="email" placeholder="name@example.com" aria-label="Email" />
		<Input type="number" value={42} aria-label="Amount" />
		<Input value="Read only" readonly aria-label="Read only" />
	</div>
</Story>

<style>
	.width {
		display: grid;
		gap: var(--space-3);
		width: 24rem;
	}
</style>
