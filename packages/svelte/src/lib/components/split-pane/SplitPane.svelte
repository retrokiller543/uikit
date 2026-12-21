<!--
	@component
	Panes side by side or stacked, with a separator between each two that the pointer and the keyboard
	move. `panes` holds `{ id, label, content?, size?, min?, max?, collapsible? }` in order; ids must be
	non-empty and unique. A pane's `content` snippet renders it, or the `pane` snippet renders every
	pane; both receive the pane, extra members included, and
	`{ size, index, count, orientation, collapsed }`. SplitPanes can be nested. A vertical one needs a
	height, and so does a horizontal one whose panes should scroll.

	Sizes are percentages of the room the panes share, without the separators. A pane's `size` is its
	first one, and panes without one share the rest equally. `sizes` is bindable, holds the sizes by
	pane id, and wins over the panes' own. It is plain JSON, so an app can store it in `onresizeend` and
	pass it back later, with `collapsed`; sizes that don't add up to 100 are scaled. Entries for panes
	that are not there are ignored, but a resize keeps them in `sizes` and in the events, so a pane that
	comes back has its stored size, scaled with the others. Adding, removing or reordering panes keeps
	the relative sizes of the others.

	`min` and `max` are each a percentage (`20`) or pixels (`'200px'`). A limit that holds a pane back
	does not change `sizes`, so the pane is back at its size once there is room. When limits cannot all
	hold, `min` wins and the panes overflow. Server-rendered markup already has the right sizes, pixel
	limits included. A bad size, limit or `step` throws a `RangeError`.

	Moving a separator takes room from the pane on that side, then from the next one beyond it once the
	first is at its smallest. The arrow keys along the orientation move it by `step` percentage points,
	swapped in a right-to-left context; Home and End go as far as the limits allow. `onresize` runs for
	each change and `onresizeend` once per drag or key press that changed something. `disabled` stops
	both. To lock a single pane, give it the same `min` and `max`. A drag decides the sizes until it
	ends: its next move replaces what the app writes to `sizes` meanwhile, and `onresizeend` gives the
	sizes the drag reached.

	A pane with `collapsible: true` can collapse; `collapsed` is a bindable list of the ids of
	collapsed panes. Enter on a separator collapses or opens the pane before it, or the one after it
	when the first is not collapsible. Dragging a separator until a collapsible neighbour would be
	under half its smallest size collapses it, and dragging back opens it. An arrow key does so too:
	toward a neighbour at its smallest size, or when the move could change nothing, such as when the
	pane that grows is at its max, it collapses that one, and away from a collapsed one it opens that
	one. Home and End collapse nothing. A person cannot collapse the last open pane with Enter.
	`oncollapsedchange(collapsed)` runs when a person collapses or opens a pane, before `onresize`.

	A collapsed pane has size 0, stays mounted with its state and is `inert`. When focus is inside, it
	moves to the separator after the pane, or before the last one. The pane across the separator takes
	the room and gives it back: opening a pane by a key puts the room back exactly where it came from
	as long as nothing changed in between, a change of `sizes` by the app included, and otherwise
	takes it from the nearest pane first, as opening by a drag does, which follows the pointer. The
	pane's entry in `sizes` stays the size it comes back to, and the open panes share the whole room
	in proportion to theirs, so `size` in the snippets, not `sizes`, tells what is shown. When the app
	changes `collapsed`, `sizes` stays as it is and the open panes share the room in proportion. When
	the open panes cannot fill it at their `max`, they grow past it and leave no gap. When the app
	collapses every pane, only the separators are left, which open them again.

	Each separator is a focusable `role="separator"` that controls the pane before it and tells its size.
	It is named `Resize <label of the pane before>`; `labels.separator(before, after)` changes that.

	The consumer's `class` and every other attribute go to the root, `[data-ui-split-pane]`, with
	`data-orientation`, `data-disabled` and, during a drag, `data-resizing`. A collapsed
	`[data-ui-split-pane-pane]` has `data-collapsed`. Structural CSS only: a theme
	draws the line, cursor and focus of `[data-ui-split-pane-separator]`, which has `data-resizing` while
	it is dragged, and sets its thickness with `--ui-split-pane-separator-size` (8px without a theme) on
	the root or above it. Set the thickness with that variable only, and put no `gap` on the root and no
	margin on its parts, since the sizes are worked out from it. Put padding and border on what a pane
	renders and not on the pane itself, since they keep it from getting smaller than they are,
	also when it is collapsed.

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

	To keep the layout between visits in SvelteKit, write `sizes` and `collapsed` to a cookie in
	`onresizeend` and read the cookie on the server, so the first render already has them and nothing
	shifts. Stored data is not trusted: a size that is not a finite number of 0 or more throws a
	`RangeError` on render, so check what the cookie holds and fall back to `undefined`, which gives the
	panes' own sizes.

	```ts
	// src/routes/+layout.server.ts
	import type { SplitPaneSizes } from '@tosic/uikit-svelte/split-pane';

	const isSize = (size: unknown) =>
		typeof size === 'number' && Number.isFinite(size) && size >= 0;

	export const load = ({ cookies }) => {
		let sizes: SplitPaneSizes | undefined;
		let collapsed: string[] | undefined;

		try {
			const stored = JSON.parse(cookies.get('split-pane') ?? '{}');

			if (Object.values(stored.sizes).every(isSize) && Array.isArray(stored.collapsed)) {
				({ sizes, collapsed } = stored);
			}
		} catch {
			// A broken cookie is the same as no cookie.
		}

		return { sizes, collapsed };
	};
	```

	Then pass them on from `src/routes/+layout.svelte`:

	```svelte
	<script lang="ts">
		let { data } = $props();
		let sizes = $state(data.sizes);
		let collapsed = $state(data.collapsed ?? []);

		function save() {
			const layout = encodeURIComponent(JSON.stringify({ sizes, collapsed }));

			document.cookie = `split-pane=${layout}; path=/; max-age=31536000; samesite=lax`;
		}
	</script>

	<SplitPane bind:sizes bind:collapsed {panes} onresizeend={save} />
	```
-->
<script lang="ts" generics="Pane extends SplitPanePane">
	import { untrack } from 'svelte';
	import { keepFocus } from './keep-focus.svelte.js';
	import { SplitPaneModel } from './split-pane-model.svelte.js';
	import './split-pane.css';
	import type { SplitPanePane, SplitPaneProps } from './types.js';

	let {
		panes,
		pane: template,
		sizes = $bindable(),
		collapsed = $bindable(),
		orientation = 'horizontal',
		step = 5,
		disabled = false,
		labels,
		oncollapsedchange,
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
		collapsed: () => collapsed,
		store(nextSizes, nextCollapsed) {
			sizes = nextSizes;

			if (nextCollapsed) collapsed = nextCollapsed;
		},
		oncollapsedchange: (ids) => oncollapsedchange?.(ids),
		onresize: (event) => onresize?.(event),
		onresizeend: (event) => onresizeend?.(event)
	});

	$effect(() => {
		void model.setup;
		untrack(() => model.interrupt());
	});

	$effect(() => {
		void model.closed;
		untrack(() => model.checkCollapsed());
	});

	keepFocus(
		() => model.root,
		() => model.closed
	);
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
		{@const isCollapsed = model.closed[index]}
		{@const state = {
			size: model.shown[index],
			index,
			count: model.panes.length,
			orientation,
			collapsed: isCollapsed
		}}
		<div
			id="{uid}-{index}"
			inert={isCollapsed}
			style:--ui-split-pane-size={model.sizes[index]}
			style:--ui-split-pane-min={limits.min}
			style:--ui-split-pane-max={limits.max}
			data-ui-split-pane-pane
			data-collapsed={isCollapsed ? '' : undefined}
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
