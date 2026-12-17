<!--
	@component
	A row or column of command buttons rendered from `items`, with one tab stop: a `role="toolbar"`
	holding one kit Button per visible item. The required accessible name is `aria-label` or
	`aria-labelledby`. Item ids may be strings or numbers and must be non-empty, not `NaN` and unique; Toolbar
	throws otherwise. Toolbar owns the rendering, the roving focus and the dispatch; the consumer owns
	what a command does and any pending state.

	Exactly one enabled, visible item is in the tab order. Arrow keys move along `orientation` and
	wrap (horizontal arrows are swapped in a right-to-left context), Home and End go to the ends. A
	`disabled`, `hidden` or `loading` item is skipped by the keys and never runs; a `loading` item that already has focus keeps it. The tab stop stays on the same
	id when `items` changes; when the item that held focus goes away, focus moves to the nearest
	item, and an update while focus is elsewhere never takes it.

	`onselect` receives `{ id, item, event }` with the original click, which Enter and Space also
	produce. What it throws, or the promise it returns rejects with, goes to `onselecterror(error,
	{ id, item })` and nothing else breaks. Without `onselecterror` the error is
	reported to the window's `error` event (`reportError`), never swallowed. The `item` snippet renders an item's content inside its
	button and receives the item and `{ active, disabled, index, count, loading }`. Variant and size
	of the buttons are left to the theme.

	The consumer's `class` and every other attribute go to the root. The component ships structural
	CSS only: the direction of the row. A theme styles `[data-ui-toolbar]` with `data-orientation`;
	the items are Buttons, styled as `[data-ui-toolbar] [data-ui-button]`.

	@example
	```svelte
	<script lang="ts">
		import { Toolbar } from '@tosic/uikit-svelte/toolbar';
	</script>

	<Toolbar
		aria-label="Transaction actions"
		items={[
			{ id: 'add', label: 'Add' },
			{ id: 'export', label: 'Export', disabled: !canExport }
		]}
		onselect={({ id }) => run(id)}
		onselecterror={(error, { id }) => report(id, error)}
	/>
	```
-->
<script lang="ts" generics="Item extends ToolbarItem">
	import Button from '../button/Button.svelte';
	import { ToolbarModel } from './toolbar-model.svelte.js';
	import './toolbar.css';
	import type { ToolbarItem, ToolbarProps } from './types.js';

	let {
		items,
		item: content,
		orientation = 'horizontal',
		onselect,
		onselecterror,
		...rest
	}: ToolbarProps<Item> = $props();

	const model = new ToolbarModel<Item>({ items: () => items, orientation: () => orientation });

	// After the DOM follows a change of items, give focus back if the item that held it is gone.
	$effect(() => {
		void [model.visible, model.tabStop];
		model.settle();
		model.restore();
	});

	function select(item: Item, event: MouseEvent): void {
		if (!ToolbarModel.isEnabled(item)) return;

		const context = { id: item.id, item };
		const fail = (error: unknown) =>
			onselecterror ? onselecterror(error, context) : reportError(error);

		try {
			Promise.resolve(onselect?.({ ...context, event })).catch(fail);
		} catch (error) {
			fail(error);
		}
	}
</script>

<div
	{...rest}
	role="toolbar"
	aria-orientation={orientation}
	data-ui-toolbar
	data-orientation={orientation}
	{@attach (node) => model.track(node)}
>
	{#each model.visible as entry, index (entry.id)}
		{#snippet label()}
			{@render content?.(entry, {
				active: model.tabStop === entry.id,
				disabled: Boolean(entry.disabled),
				index,
				count: model.visible.length,
				loading: Boolean(entry.loading)
			})}
		{/snippet}
		<Button
			{@attach (node: HTMLElement) => model.register(entry.id, node)}
			label={content ? label : entry.label}
			icon={entry.icon}
			disabled={entry.disabled}
			loading={entry.loading}
			tabindex={model.tabStop === entry.id ? 0 : -1}
			onfocus={() => model.focused(entry)}
			onkeydown={(event: KeyboardEvent & { currentTarget: HTMLElement }) =>
				model.roving.keydown(entry, event)}
			onclick={(event: MouseEvent) => select(entry, event)}
		/>
	{/each}
</div>
