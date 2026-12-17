<!--
	@component
	A labelled bar of actions, usually a Toolbar, that sticks to the end of a scrolling view or floats
	over it, and tells that view how much room to keep free. It is a `role="region"` and needs an
	accessible name, `aria-label` or `aria-labelledby`; it has no keyboard behaviour of its own.

	`placement="sticky"` keeps the bar at the end of its scroll container, in the flow: put it last
	inside the scroller. `placement="overlay"` lays it over the end of the view and must not scroll
	with it, so put the bar beside the scroller in a wrapper that does not scroll and pass the
	scroller as `host`. The bar marks that wrapper `data-ui-action-bar-anchor`, which is positioned
	for it. Either works without a theme.

	The bar measures its own block size and writes it as `--ui-action-bar-size` on its host: the
	element passed as `host`, else its parent. The host gets `data-ui-action-bar-host`, and for an
	overlay bar the structural CSS pads the end of the host and its `scroll-padding-block-end` by that
	size, so the last row is never hidden under the bar. A sticky bar is in the flow and needs no
	reserved room. The variable and the markers go away when the bar unmounts.

	`visible` shows and hides the bar; a hidden bar is removed unless `keepSpace` is set, which keeps
	it rendered, `inert` and `aria-hidden`, with its room still reserved so the view does not jump.

	The consumer's `class` and every other attribute go to the root. A theme styles `[data-ui-action-bar]`
	with `data-placement` and `data-visible`, and adds its own inset and safe-area offset.

	@example
	```svelte
	<script lang="ts">
		import { ActionBar } from '@tosic/uikit-svelte/action-bar';
		import { Toolbar } from '@tosic/uikit-svelte/toolbar';
	</script>

	<div class="frame">
		<div class="rows" bind:this={rows} style="overflow: auto; block-size: 20rem">
			{#each items as item (item.id)}<p>{item.name}</p>{/each}
		</div>
		<ActionBar
			aria-label="Selection actions"
			placement="overlay"
			host={rows}
			visible={selected.length > 0}
		>
			<Toolbar aria-label="Selection" items={actions} onselect={({ id }) => run(id)} />
		</ActionBar>
	</div>
	```
-->
<script lang="ts">
	import './action-bar.css';
	import { reserveRoom } from './host.js';
	import type { ActionBarProps } from './types.js';

	let {
		placement = 'sticky',
		host,
		visible = true,
		keepSpace = false,
		children,
		...rest
	}: ActionBarProps = $props();

	function measure(bar: HTMLDivElement): (() => void) | undefined {
		const target = host ?? bar.parentElement;

		return target ? reserveRoom(bar, target, placement) : undefined;
	}
</script>

{#if visible || keepSpace}
	<div
		{...rest}
		{@attach measure}
		role="region"
		aria-hidden={visible ? undefined : 'true'}
		inert={!visible}
		data-ui-action-bar
		data-placement={placement}
		data-visible={visible ? 'true' : 'false'}
	>
		{@render children?.()}
	</div>
{/if}
