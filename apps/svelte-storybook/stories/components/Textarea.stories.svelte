<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Field } from '@tosic/uikit-svelte/field';
	import { Textarea } from '@tosic/uikit-svelte/textarea';

	const { Story } = defineMeta({
		title: 'Components/Textarea',
		component: Textarea,
		tags: ['autodocs'],
		argTypes: {
			disabled: { control: 'boolean' },
			readonly: { control: 'boolean' },
			rows: { control: 'number' }
		}
	});
</script>

<Story name="Default" asChild>
	<div class="width">
		<Textarea name="notes" rows={4} placeholder="Add reconciliation notes" aria-label="Notes" />
	</div>
</Story>

<Story name="In a field" asChild>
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
		width: 24rem;
	}
</style>
