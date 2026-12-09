<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/ObserveIntersection',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'`observeIntersection(callback, options)` reports when an element enters or leaves its root, with the usual `IntersectionObserver` options. `once: true` stops after the first intersection, for lazy loading.'
				}
			}
		}
	});
</script>

<script lang="ts">
	import { observeIntersection } from '@tosic/uikit-svelte/attachments';

	let ratio = $state(0);
	let seen = $state(false);
</script>

<Story name="Visibility in a scroller" asChild>
	<div class="stack">
		<!-- A scrollable region must be reachable by keyboard. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="viewport" role="region" aria-label="Scrollable area" tabindex="0">
			<p class="spacer">Scroll down</p>
			<div
				class="target"
				{@attach observeIntersection(({ ratio: next }) => (ratio = next), {
					threshold: [0, 0.25, 0.5, 0.75, 1]
				})}
			>
				Target
			</div>
			<p class="spacer">…</p>
			<div
				class="target"
				{@attach observeIntersection(
					({ intersecting }) => {
						if (intersecting) seen = true;
					},
					{ once: true }
				)}
			>
				Lazy target
			</div>
		</div>
		<output>
			Target {Math.round(ratio * 100)}% visible · lazy target {seen ? 'loaded' : 'waiting'}
		</output>
	</div>
</Story>

<style>
	.stack {
		display: grid;
		gap: var(--space-3);
	}

	.viewport {
		width: min(24rem, calc(100vw - 3rem));
		height: 12rem;
		overflow: auto;
		border: 1px solid var(--border);
		border-radius: var(--radius-lg);
	}

	.spacer {
		display: grid;
		place-items: center;
		height: 14rem;
		margin: 0;
		color: var(--text-muted);
	}

	.target {
		display: grid;
		place-items: center;
		height: 5rem;
		margin: 0 var(--space-4);
		border-radius: var(--radius-md);
		background: var(--accent-surface);
		color: var(--accent);
		font-weight: 600;
	}

	output {
		color: var(--text-muted);
	}
</style>
