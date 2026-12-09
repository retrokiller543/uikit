<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/HoverIntent',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'`createHoverIntent()` opens after the pointer rests on `intent.trigger` and stays open while the pointer or focus is on the trigger or on `intent.content`, so a pointer can travel from one to the other. Touch pointers are ignored by default.'
				}
			}
		}
	});
</script>

<script lang="ts">
	import { createHoverIntent } from '@tosic/uikit-svelte/attachments';

	let open = $state(false);
	const intent = createHoverIntent({ onOpen: () => (open = true), onClose: () => (open = false) });
</script>

<Story name="Trigger and content handoff" asChild>
	<div class="anchor">
		<button type="button" aria-expanded={open} {@attach intent.trigger}>Inspect symbol</button>
		{#if open}
			<div class="card" {@attach intent.content}>
				<code>fn parse_offset(input: &str) -&gt; Offset</code>
				<a href="#references">4 references</a>
			</div>
		{/if}
	</div>
</Story>

<style>
	.anchor {
		position: relative;
		min-height: 9rem;
	}

	.card {
		position: absolute;
		top: 44px;
		left: 0;
		display: grid;
		gap: var(--space-2);
		width: max-content;
		padding: var(--space-3);
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
		background: var(--surface);
		box-shadow: var(--shadow-popover);
	}

	/* Bridges the gap to the trigger so a slow pointer stays inside the card's region. */
	.card::before {
		content: '';
		position: absolute;
		inset: -8px 0 100%;
	}

	a {
		color: var(--accent);
	}
</style>
