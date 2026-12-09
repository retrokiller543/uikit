<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/ObserveResize',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						"`observeResize(callback)` reports an element's size through a `ResizeObserver`, choosing the `box` to measure. `immediate: true` also reports the current size synchronously on attach."
				}
			}
		}
	});
</script>

<script lang="ts">
	import { observeResize } from '@tosic/uikit-svelte/attachments';

	let size = $state({ width: 0, height: 0 });
</script>

<Story name="Element size" asChild>
	<div class="stack">
		<div
			class="resizable"
			{@attach observeResize(
				({ width, height }) => (size = { width: Math.round(width), height: Math.round(height) }),
				{ immediate: true }
			)}
		>
			Drag the corner to resize
		</div>
		<output>{size.width} × {size.height}px</output>
	</div>
</Story>

<style>
	.stack {
		display: grid;
		gap: var(--space-3);
	}

	.resizable {
		display: grid;
		place-items: center;
		width: 16rem;
		height: 8rem;
		min-width: 8rem;
		min-height: 4rem;
		max-width: calc(100vw - 3rem);
		overflow: hidden;
		resize: both;
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius-md);
		background: var(--surface-sunken);
	}

	output {
		color: var(--text-muted);
	}
</style>
