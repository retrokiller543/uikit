<!--
	@component
	One item of a Nav: a link, or a button when it has an `onclick`, is disabled or has no `href`.
	Internal: not part of the public API.
-->
<script lang="ts" generics="Item extends NavItem">
	import type { NavItem, NavItemSnippet } from './types.js';

	let {
		entry,
		reasonId,
		item,
		icon,
		badge
	}: {
		entry: Item;
		/** Hydration-stable id of the disabled reason. */
		reasonId: string;
		item?: NavItemSnippet<Item>;
		icon?: NavItemSnippet<Item>;
		badge?: NavItemSnippet<Item>;
	} = $props();

	const current = $derived(entry.current ?? false);
	const disabled = $derived(entry.disabled ?? false);
	const action = $derived(Boolean(entry.onclick) || disabled || !entry.href);
	const state = {
		get current() {
			return current;
		},
		get disabled() {
			return disabled;
		}
	};
</script>

{#snippet content()}
	{#if icon}<span aria-hidden="true" data-ui-nav-icon>{@render icon(entry, state)}</span>{/if}
	<span data-ui-nav-text>
		<span data-ui-nav-label>
			{#if item}{@render item(entry, state)}{:else}{entry.label}{/if}
		</span>
		{#if entry.description}<span data-ui-nav-description>{entry.description}</span>{/if}
	</span>
	{#if badge}<span data-ui-nav-badge>{@render badge(entry, state)}</span>{/if}
{/snippet}

<li data-ui-nav-item data-current={current || undefined} data-disabled={disabled || undefined}>
	{#if action}
		<button
			type="button"
			{disabled}
			aria-current={current ? 'page' : undefined}
			aria-describedby={disabled && entry.reason ? reasonId : undefined}
			data-ui-nav-link
			onclick={entry.onclick}
		>
			{@render content()}
		</button>
	{:else}
		<a href={entry.href} aria-current={current ? 'page' : undefined} data-ui-nav-link>
			{@render content()}
		</a>
	{/if}
	{#if disabled && entry.reason}
		<span id={reasonId} data-ui-nav-reason>{entry.reason}</span>
	{/if}
</li>
