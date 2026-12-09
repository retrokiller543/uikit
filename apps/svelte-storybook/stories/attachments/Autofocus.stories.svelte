<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/Autofocus',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'`autofocus()` focuses an element when it mounts, after a microtask or a `delay`, without scrolling it into view unless asked. `select: true` also selects the text of an input.'
				}
			}
		}
	});
</script>

<script lang="ts">
	import { autofocus } from '@tosic/uikit-svelte/attachments';

	let editing = $state(false);
</script>

<Story name="Focus on mount" asChild>
	<div class="row">
		<button type="button" onclick={() => (editing = !editing)}>
			{editing ? 'Done' : 'Rename account'}
		</button>
		{#if editing}
			<input aria-label="Account name" value="Household" {@attach autofocus({ select: true })} />
		{/if}
	</div>
</Story>

<style>
	.row {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	input {
		height: 36px;
		padding: 0 var(--space-3);
		border: 1px solid var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--surface);
		color: var(--text);
		font: inherit;
	}
</style>
