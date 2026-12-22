<!--
	@component
	Panes side by side or stacked, with a separator between each two that the pointer and the keyboard
	move. `panes` holds `{ id, label, content?, size?, min?, max? }` in order; ids must be non-empty and
	unique. A pane's `content` snippet renders it, or the `pane` snippet renders every pane; both
	receive the pane, extra members included, and `{ size, index, count, orientation }`. SplitPanes can
	be nested. A vertical one needs a height, and so does a horizontal one whose panes should scroll.

	Sizes are percentages of the room the panes share, without the separators. A pane's `size` is its
	first one, and panes without one share the rest equally. `sizes` is bindable, holds the sizes by pane
	id, and wins over the panes' own. It is plain JSON, so an app can store it in `onresizeend` and pass
	it back later; sizes that don't add up to 100 are scaled. Entries for panes that are not there are
	ignored, but a resize keeps them in `sizes` and in the events, so a pane that comes back has its stored
	size, scaled with the others. Adding, removing or reordering panes keeps the relative sizes of the others.

	`min` and `max` are each a percentage (`20`) or pixels (`'200px'`). A limit that holds a pane back
	does not change `sizes`, so the pane is back at its size once there is room. When limits cannot all
	hold, `min` wins and the panes overflow. Server-rendered markup already has the right sizes, pixel
	limits included. A bad size, limit or `step` throws a `RangeError`.

	Moving a separator takes room from the pane on that side, then from the next one beyond it once the
	first is at its smallest. The arrow keys along the orientation move it by `step` percentage points,
	swapped in a right-to-left context; Home and End go as far as the limits allow. `onresize` runs for
	each change and `onresizeend` once per drag or key press that changed something. `disabled` stops
	both. To lock a single pane, give it the same `min` and `max`.

	Each separator is a focusable `role="separator"` that controls the pane before it and tells its size.
	It is named `Resize <label of the pane before>`; `labels.separator(before, after)` changes that.

	The consumer's `class` and every other attribute go to the root, `[data-ui-split-pane]`, with
	`data-orientation`, `data-disabled` and, during a drag, `data-resizing`. Structural CSS only: a theme
	draws the line, cursor and focus of `[data-ui-split-pane-separator]`, which has `data-resizing` while
	it is dragged, and sets its thickness with `--ui-split-pane-separator-size` (8px without a theme) on
	the root or above it. Set the thickness with that variable only, and put no `gap` on the root and no
	margin on its parts, since the sizes are worked out from it. Put padding and border on what a pane
	renders and not on the pane itself, since they keep it from getting smaller than they are.

	@example
	```svelte
	<script lang="ts">
		import { SplitPane, type SplitPaneSizes } from '@tosic/uikit-svelte/split-pane';

		let sizes = $state<SplitPaneSizes>();
	</script>

	{#snippet files()}<FileTree />{/snippet}
	{#snippet editor()}<Editor />{/snippet}

	<SplitPane
		bind:sizes
		panes={[
			{ id: 'files', label: 'Files', content: files, size: 25, min: '200px', max: 50 },
			{ id: 'editor', label: 'Editor', content: editor, min: 30 }
		]}
		onresizeend={({ sizes }) => save(sizes)}
	/>
	```

	To keep the sizes between visits in SvelteKit, write them to a cookie in `onresizeend` and read
	the cookie on the server, so the first render already has them and nothing shifts. Stored data is
	not trusted: a size that is not a finite number of 0 or more throws a `RangeError` on render, so
	check what the cookie holds and fall back to `undefined`, which gives the panes' own sizes.

	```ts
	// src/routes/+layout.server.ts
	import type { SplitPaneSizes } from '@tosic/uikit-svelte/split-pane';

	export const load = ({ cookies }) => {
		let sizes: SplitPaneSizes | undefined;

		try {
			const stored: unknown = JSON.parse(cookies.get('split-pane') ?? 'null');
			const entries =
				typeof stored === 'object' && stored !== null && !Array.isArray(stored)
					? Object.entries(stored)
					: [];

			const valid = entries.every(
				([, size]) => typeof size === 'number' && Number.isFinite(size) && size >= 0
			);

			if (entries.length > 0 && valid) sizes = Object.fromEntries(entries);
		} catch {
			// A broken cookie is the same as no cookie.
		}

		return { sizes };
	};
	```

	Then pass them on from `src/routes/+layout.svelte`:

	```svelte
	<script lang="ts">
		let { data } = $props();
		let sizes = $state(data.sizes);
	</script>

	<SplitPane
		bind:sizes
		{panes}
		onresizeend={({ sizes }) => {
			document.cookie = `split-pane=${encodeURIComponent(JSON.stringify(sizes))}; path=/; max-age=31536000; samesite=lax`;
		}}
	/>
	```
-->
<script lang="ts" generics="Pane extends SplitPanePane">
	import { untrack } from 'svelte';
	import { SplitPaneModel } from './split-pane-model.svelte.js';
	import './split-pane.css';
	import type { SplitPanePane, SplitPaneProps } from './types.js';

	let {
		panes,
		pane: template,
		sizes = $bindable(),
		orientation = 'horizontal',
		step = 5,
		disabled = false,
		labels,
		onresize,
		onresizeend,
		...rest
	}: SplitPaneProps<Pane> = $props();

	const uid = $props.id();
	const model = new SplitPaneModel<Pane>({
		panes: () => panes,
		sizes: () => sizes,
		orientation: () => orientation,
		step: () => step,
		disabled: () => disabled,
		onresize(event) {
			sizes = event.sizes;
			onresize?.(event);
		},
		onresizeend: (event) => onresizeend?.(event)
	});

	$effect(() => {
		void model.setup;
		untrack(() => model.interrupt());
	});
</script>

<div
	{...rest}
	{@attach (node) => model.observe(node)}
	style:--ui-split-pane-separators={Math.max(0, model.panes.length - 1)}
	data-ui-split-pane
	data-orientation={orientation}
	data-disabled={disabled ? '' : undefined}
	data-resizing={model.resizing === undefined ? undefined : ''}
>
	{#each model.panes as pane, index (pane.id)}
		{@const after = model.panes[index + 1]}
		{@const limits = model.limits(index)}
		{@const state = { size: model.shown[index], index, count: model.panes.length, orientation }}
		<div
			id="{uid}-{index}"
			style:--ui-split-pane-size={model.sizes[index]}
			style:--ui-split-pane-min={limits.min}
			style:--ui-split-pane-max={limits.max}
			data-ui-split-pane-pane
		>
			{#if template}
				{@render template(pane, state)}
			{:else}
				{@render pane.content?.(pane, state)}
			{/if}
		</div>
		{#if after}
			{@const reach = model.reach(index)}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions: a separator that moves is a widget -->
			<div
				{@attach (node) => model.drag(node, () => pane.id)}
				role="separator"
				tabindex={disabled ? undefined : 0}
				aria-label={labels?.separator?.(pane, after) ?? `Resize ${pane.label}`}
				aria-orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
				aria-controls="{uid}-{index}"
				aria-valuemin={Math.round(reach.min)}
				aria-valuemax={Math.round(reach.max)}
				aria-valuenow={Math.round(model.shown[index])}
				aria-disabled={disabled ? 'true' : undefined}
				data-ui-split-pane-separator
				data-resizing={model.resizing === pane.id ? '' : undefined}
				onkeydown={(event) => model.keydown(pane.id, event)}
			></div>
		{/if}
	{/each}
</div>
