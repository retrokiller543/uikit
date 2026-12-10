<!--
	@component
	One group of a Nav: a heading and the list it names, collapsible through the Disclosure model.
	Internal: not part of the public API.
-->
<script lang="ts" generics="Item extends NavItem">
	import { untrack } from 'svelte';
	import {
		contentProps,
		disclosureIds,
		triggerProps
	} from '../disclosure/disclosure-model.svelte.js';
	import NavItemView from './NavItem.svelte';
	import type { NavGroup, NavItem, NavItemSnippet } from './types.js';

	let {
		group,
		base,
		item,
		icon,
		badge
	}: {
		group: NavGroup & { items: readonly Item[] };
		/** Hydration-stable id prefix for this group. */
		base: string;
		item?: NavItemSnippet<Item>;
		icon?: NavItemSnippet<Item>;
		badge?: NavItemSnippet<Item>;
	} = $props();

	const ids = $derived(disclosureIds(base));
	const collapsible = $derived(group.collapsible ?? false);
	// An untracked initial value: the group owns its open state from then on.
	let open = $state(untrack(() => group.defaultOpen ?? true));
	const shown = $derived(!collapsible || open);
</script>

{#snippet list(labelledby: string | undefined)}
	<ul aria-labelledby={labelledby} data-ui-nav-list>
		{#each group.items as entry, index (entry.id)}
			<NavItemView {entry} reasonId={`${base}-${index}-reason`} {item} {icon} {badge} />
		{/each}
	</ul>
{/snippet}

<div
	data-ui-nav-group
	data-collapsible={collapsible || undefined}
	data-state={collapsible ? (shown ? 'open' : 'closed') : undefined}
>
	{#if collapsible}
		<h2 data-ui-nav-group-label>
			<button
				{...triggerProps(ids, shown, false)}
				data-ui-nav-group-trigger
				onclick={() => (open = !open)}
			>
				{group.label}
			</button>
		</h2>
		<div {...contentProps(ids, shown, 'group')} data-ui-nav-group-content>
			{@render list(undefined)}
		</div>
	{:else}
		<h2 id={`${base}-label`} data-ui-nav-group-label>{group.label}</h2>
		{@render list(`${base}-label`)}
	{/if}
</div>
