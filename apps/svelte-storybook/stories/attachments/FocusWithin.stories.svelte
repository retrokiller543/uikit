<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/FocusWithin',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'`focusWithin()` reports when focus enters or leaves a subtree as a whole, ignoring moves between its own descendants. It calls `onEnter`, `onLeave` and `onChange` with the related target.'
				}
			}
		}
	});
</script>

<script lang="ts">
	import { focusWithin } from '@tosic/uikit-svelte/attachments';

	let inside = $state(false);
	let transitions = $state(0);
</script>

<Story name="Subtree focus" asChild>
	<fieldset
		class:inside
		{@attach focusWithin({
			onChange: (change) => {
				inside = change.within;
				transitions += 1;
			}
		})}
	>
		<legend>Full name</legend>
		<input aria-label="Given name" />
		<input aria-label="Family name" />
		<output>{inside ? 'Focus inside' : 'Focus outside'} · {transitions} changes</output>
	</fieldset>
</Story>

<style>
	fieldset {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--space-2);
		margin: 0;
		padding: var(--space-4);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
	}

	fieldset.inside {
		border-color: var(--accent);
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

	output {
		grid-column: 1 / -1;
		color: var(--text-muted);
	}
</style>
