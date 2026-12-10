<!--
	@component
	A tab set rendered from `items`: a `role="tablist"` of `role="tab"` buttons, one per item, and a
	`role="tabpanel"` for each, linked both ways by `aria-controls` and `aria-labelledby`. The
	required `panel` snippet renders a panel's content and the optional `label` snippet a tab's; both
	receive the item and its state. Name the list through the required `listProps`, with
	`aria-label` or `aria-labelledby`. Item ids must be non-empty and unique; Tabs throws otherwise.

	Bind `value` to observe or drive the selected id, or set `defaultValue`; the two are mutually
	exclusive. Tabs always selects an enabled item while there is one: a `value` that names no
	enabled item gives way to the first one at first, and later, when the selected item is removed or
	disabled, to the first enabled item from its index on, or else the nearest before it. The
	selection is resolved while rendering, so the server renders the right tab and panel. `onchange`
	receives the new and previous id and item, the tab, and whether a press, a key or plain focus
	selected it.

	Only the selected tab is in the tab order. The arrow keys of the `orientation` move focus among
	the enabled tabs and wrap; in a horizontal right-to-left list ArrowLeft moves forward. Home and
	End go to the first and last enabled tab. With `activation="automatic"` focus selects the tab;
	with `"manual"` Enter, Space or a click does. Disabled tabs are skipped.

	`panelMount` decides which panels are in the DOM: `always` all of them, the inactive ones
	`hidden`; `lazy` each from its first selection on, so its state survives; `active` only the
	selected one. `placement="end"` puts the list after the panels. `tabSizing="equal"` shares the
	list's length out evenly, and the list scrolls along its axis when the tabs do not fit. The
	`actions` snippet renders controls, such as an add button, beside the list in a generated bar,
	outside the tablist and its arrow keys. `indicator` adds an `aria-hidden` element inside the list
	that follows the selected tab through resizing and scrolling.

	The consumer's `class` and every other attribute go to the root. The component ships structural
	CSS only: the layout along the axis, the list's scrolling, equal sizing and the indicator's
	position. A theme styles `[data-ui-tabs]` with `data-orientation`, `data-placement`,
	`data-variant`, `data-size` and `data-sizing` (the list carries them too), its `bar`, `list`,
	`tab`, `tab-label`, `actions` and `panel` parts, `data-selected` and `data-disabled` on each tab,
	and `[data-ui-tabs-indicator]`, whose offset and size are `--ui-tabs-indicator-x`, `-y`, `-width`
	and `-height`. Its transition should stop while it carries `data-snap`.

	@example
	```svelte
	<script lang="ts">
		import { Tabs } from '@tosic/uikit-svelte/tabs';

		const sections = [
			{ id: 'profile', label: 'Profile', text: 'Your name and photo.' },
			{ id: 'billing', label: 'Billing', text: 'Plans and invoices.' }
		];
		let value = $state('profile');
	</script>

	<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} bind:value indicator>
		{#snippet panel(section)}<p>{section.text}</p>{/snippet}
	</Tabs>
	```
-->
<script lang="ts" generics="Item extends TabsItem">
	import { untrack } from 'svelte';
	import { createTabsIndicator } from './tabs-indicator.svelte.js';
	import { TabsModel } from './tabs-model.svelte.js';
	import './tabs.css';
	import TabsPanel from './TabsPanel.svelte';
	import TabsTab from './TabsTab.svelte';
	import type { TabsItem, TabsProps } from './types.js';

	const uid = $props.id();

	let {
		items,
		listProps,
		panel,
		label,
		actions,
		defaultValue,
		value = $bindable(),
		orientation = 'horizontal',
		placement = 'start',
		activation = 'automatic',
		panelMount = 'always',
		tabSizing = 'content',
		variant = 'line',
		size = 'medium',
		indicator = false,
		onchange,
		...rest
	}: TabsProps<Item> = $props();

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while there are no items.
	const initialValue = untrack(() => defaultValue);
	if (initialValue !== undefined) value = initialValue as typeof value;

	const model = new TabsModel<Item>({
		id: `ui-tabs-${uid}`,
		items: () => items,
		value: () => value,
		orientation: () => orientation,
		activation: () => activation,
		onselect(item, source, tab) {
			const previousItem = model.selectedItem;

			value = item.id as typeof value;
			onchange?.({
				value: item.id,
				previousValue: previousItem?.id,
				item,
				previousItem,
				source,
				tab
			});
		}
	});

	// Also tracks `value`, so a bound id that names no enabled item is replaced at once.
	$effect.pre(() => {
		const selected = model.settle();

		if (selected !== undefined && selected !== value) value = selected as typeof value;
	});

	const tabsIndicator = createTabsIndicator(() => model.selectedTab());
</script>

{#snippet list()}
	<div
		{...listProps}
		role="tablist"
		aria-orientation={orientation}
		data-ui-tabs-list
		data-orientation={orientation}
		data-placement={placement}
		data-sizing={tabSizing}
		data-variant={variant}
		data-size={size}
	>
		{#each model.items as item, index (item.id)}
			<TabsTab {model} {item} {index} content={label} />
		{/each}
		{#if indicator}
			<div aria-hidden="true" hidden data-ui-tabs-indicator {@attach tabsIndicator.attach}></div>
		{/if}
	</div>
{/snippet}

<div
	{...rest}
	data-ui-tabs
	data-orientation={orientation}
	data-placement={placement}
	data-sizing={tabSizing}
	data-variant={variant}
	data-size={size}
>
	{#if actions}
		<div data-ui-tabs-bar>
			{@render list()}
			<div data-ui-tabs-actions>
				{@render actions({
					items: model.items,
					value: model.selected,
					selectedItem: model.selectedItem
				})}
			</div>
		</div>
	{:else}
		{@render list()}
	{/if}
	{#each model.items as item, index (item.id)}
		<TabsPanel {model} {item} {index} mount={panelMount} content={panel} />
	{/each}
</div>
