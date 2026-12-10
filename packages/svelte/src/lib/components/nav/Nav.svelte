<!--
	@component
	A router-agnostic navigation landmark: a native `<nav>` holding labelled groups of links and
	actions. Name it with `aria-label` or `aria-labelledby`. Give `groups`
	(`{ id, label, items, collapsible?, defaultOpen? }`) of items
	(`{ id, label, href?, onclick?, current?, disabled?, reason?, description? }`) for the complete UI.
	Nav does not resolve routes or know which page is open: set `current` yourself.

	An item is a real `<a>` when it has an `href`. It is a real `<button type="button">` when it has
	an `onclick`, is `disabled` or has no `href`. The current item carries `aria-current="page"`. A
	disabled item's `reason` is visually hidden and linked to it through `aria-describedby`.

	Each group is a heading and a list the heading names. A `collapsible` group's heading holds a
	button with `aria-expanded` and `aria-controls` that shows and hides the list, starting open
	unless `defaultOpen` is `false`; the group keeps its own open state.

	The optional `item`, `icon` and `badge` snippets render an item's label, a decorative leading
	icon and a trailing count or status. The component keeps every list, link and button.
	`orientation` is exposed as `data-orientation` and lines the groups, and the items of each list, up
	in a column (`'vertical'`, the default) or a row (`'horizontal'`) without a theme.

	The component ships no look. A theme styles `[data-ui-nav]`, `[data-ui-nav-group]` (with
	`data-collapsible` and `data-state`), `[data-ui-nav-group-label]`, `[data-ui-nav-list]`,
	`[data-ui-nav-item]` (with `data-current` and `data-disabled`), `[data-ui-nav-link]` and the item
	parts `-icon`, `-text`, `-label`, `-description` and `-badge`.

	@example
	```svelte
	<Nav
		aria-label="Main"
		groups={[
			{
				id: 'ledger',
				label: 'Ledger',
				items: [
					{ id: 'overview', label: 'Overview', href: '/', current: true },
					{ id: 'import', label: 'Import', onclick: openImport }
				]
			}
		]}
	/>
	```
-->
<script lang="ts" generics="Groups extends readonly NavGroup[] = readonly NavGroup[]">
	import './nav.css';
	import NavGroupSection from './NavGroupSection.svelte';
	import type { NavGroup, NavProps } from './types.js';

	const uid = $props.id();

	let { groups, item, icon, badge, orientation = 'vertical', ...rest }: NavProps<Groups> = $props();
</script>

<nav {...rest} data-ui-nav data-orientation={orientation}>
	{#each groups as group, index (group.id)}
		<NavGroupSection {group} base={`ui-nav-${uid}-${index}`} {item} {icon} {badge} />
	{/each}
</nav>
