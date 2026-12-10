<!--
	@component
	A breadcrumb trail: a native `<nav>` landmark holding an ordered list. Name the landmark with
	`aria-label` or `aria-labelledby`. Give `items` (`{ id, label, href?, current? }`) for the
	complete UI; Breadcrumbs does not infer routes or collapse long trails.

	An item with an `href` is a native link; one without is plain text. Exactly one item is the
	current page and carries `aria-current="page"` on its link or text: the one marked `current`, or
	the last when none is. Blank or duplicate ids, and more than one `current` item, throw.
	Separators sit between items, are `aria-hidden` and default to `/`.

	The optional `item` and `separator` snippets change what a step and a separator show. The
	component keeps every `<li>`, link, identity and `aria-current`.

	The component ships no look. A theme styles `[data-ui-breadcrumbs]`, its list, and
	`[data-ui-breadcrumbs-item]` (with `data-current` on the current one) and
	`[data-ui-breadcrumbs-separator]`.

	@example
	```svelte
	<Breadcrumbs
		aria-label="Breadcrumb"
		items={[
			{ id: 'home', label: 'Home', href: '/' },
			{ id: 'accounts', label: 'Accounts', href: '/accounts' },
			{ id: 'checking', label: 'Checking account' }
		]}
	/>
	```
-->
<script lang="ts" generics="Items extends readonly BreadcrumbItem[] = readonly BreadcrumbItem[]">
	import type {
		BreadcrumbItem,
		BreadcrumbItemContext,
		BreadcrumbsProps,
		BreadcrumbSeparatorContext
	} from './types.js';
	import { resolveCurrentId } from './validate.js';

	let { items, item, separator, ...rest }: BreadcrumbsProps<Items> = $props();

	const currentId = $derived(resolveCurrentId(items));

	function itemContext(
		entry: Items[number],
		index: number
	): BreadcrumbItemContext<Items[number]['id']> {
		return { id: entry.id, index, count: items.length, current: entry.id === currentId };
	}

	function separatorContext(index: number): BreadcrumbSeparatorContext<Items[number]> {
		return { index: index - 1, previousItem: items[index - 1], nextItem: items[index] };
	}
</script>

<nav {...rest} data-ui-breadcrumbs>
	<ol>
		{#each items as entry, index (entry.id)}
			{@const current = entry.id === currentId}
			<li data-ui-breadcrumbs-item data-current={current || undefined}>
				{#if index > 0}
					<span aria-hidden="true" data-ui-breadcrumbs-separator>
						{#if separator}{@render separator(separatorContext(index))}{:else}/{/if}
					</span>
				{/if}
				<svelte:element
					this={entry.href ? 'a' : 'span'}
					href={entry.href}
					aria-current={current ? 'page' : undefined}
				>
					{#if item}{@render item(entry, itemContext(entry, index))}{:else}{entry.label}{/if}
				</svelte:element>
			</li>
		{/each}
	</ol>
</nav>
