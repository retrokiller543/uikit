<!--
	@component
	A page navigator: a `<nav>` holding a list with previous and next controls, numbered pages and
	gaps where pages are skipped. The current page carries `aria-current="page"`, and every page is
	named by `labels.page`. Previous and next are disabled at the ends. `siblings` and `boundaries`
	choose how many pages show beside the current one and at each end. `status` adds a polite
	status such as "Page 2 of 5", and `pageSizes` (with a `collection`) adds a select that changes
	the page size and returns to page 1. `labels` replaces any of the English texts, and `class`
	and every other attribute go to the `<nav>`.

	With a `collection`, the page follows `collection.query.page`, so a click shows at once while a
	loader still runs; the status describes the shown result. Going to a page assigns
	`collection.query.page`. Without one, pass `pages` and bind `page`; the status then has no item
	count. `onpagechange` runs only when Pagination itself moved the page.

	With `href`, each control is a link to the URL it returns and the app does the navigating, which
	suits an external source driven by a router. The ends, and every control when `disabled`, render an
	`<a>` with no `href` and `aria-disabled="true"`. Elsewhere controls are `<button type="button">`
	and use the native `disabled` attribute. A disabled control also carries `data-disabled`. Pressing
	a button that disables itself moves focus to the current page, unless `onpagechange` moved focus
	elsewhere.

	The component ships only structural CSS. A theme styles `[data-ui-pagination]`, its `list`,
	`previous`, `next`, `page` (with `data-current`), `gap`, `status` and `page-size` parts.

	@example Buttons driven by a collection
	```svelte
	<Pagination {collection} pageSizes={[10, 25, Infinity]} status aria-label="Accounts pages" />
	```

	@example Links driven by the router
	```svelte
	<Pagination page={data.page} pages={data.pages} href={(page) => `?page=${page}`} />
	```
-->
<script lang="ts">
	import { clampPage, pageItems } from '@tosic/uikit-core/collection';
	import { tick } from 'svelte';
	import Select from '../select/Select.svelte';
	import './pagination.css';
	import type { PaginationLabels, PaginationProps } from './types.js';

	const defaultLabels: PaginationLabels = {
		nav: 'Pagination',
		previous: 'Previous',
		next: 'Next',
		page: (page) => `Page ${page}`,
		status: ({ page, pages }) => `Page ${page} of ${pages}`,
		pageSize: 'Items per page',
		allItems: 'All'
	};

	let {
		collection,
		page = $bindable(1),
		pages,
		siblings = 1,
		boundaries = 1,
		status = false,
		pageSizes,
		href,
		disabled = false,
		labels,
		onpagechange,
		...rest
	}: PaginationProps = $props();

	/** The controls that share the link or button markup, named as their data attribute ends. */
	type PaginationPart = 'previous' | 'next' | 'page';

	let nav = $state<HTMLElement>();

	const text = $derived({ ...defaultLabels, ...labels });
	const count = $derived(collection ? collection.result.pages : (pages as number));
	const current = $derived(clampPage(collection ? collection.query.page : page, count));
	const items = $derived(pageItems(current, count, { siblings, boundaries }));
	const statusText = $derived.by(() => {
		const shown = collection?.result;

		return text.status({
			page: shown?.page ?? current,
			pages: shown?.pages ?? count,
			from: shown?.from ?? 0,
			to: shown?.to ?? 0,
			total: shown?.total ?? 0
		});
	});
	const sizes = $derived.by(() => {
		if (!collection || !pageSizes) return [];

		return [...new Set([...pageSizes, collection.query.pageSize])].sort((a, b) =>
			a < b ? -1 : a > b ? 1 : 0
		);
	});
	const sizeOptions = $derived(
		sizes.map((size) => ({
			value: String(size),
			label: size === Infinity ? text.allItems : String(size)
		}))
	);

	function move(target: number): void {
		const previousPage = current;

		if (target === previousPage) return;

		if (collection) collection.query.page = target;
		else page = target;

		onpagechange?.({ page: target, previousPage });
	}

	/**
	 * Moves to the page, then, when the pressed control disabled itself, focuses the current page so
	 * keyboard focus does not drop to the body, unless `onpagechange` moved focus elsewhere.
	 */
	async function go(target: number, control: HTMLButtonElement): Promise<void> {
		move(target);
		await tick();

		if (!control.isConnected || !control.disabled) return;

		const focused = control.ownerDocument.activeElement;

		if (focused === control || focused === control.ownerDocument.body || focused === null) {
			nav?.querySelector<HTMLElement>('[data-ui-pagination-page][data-current]')?.focus();
		}
	}

	function chooseSize(value: string | undefined): void {
		if (!collection || value === undefined) return;

		const size = Number(value);
		const previousPage = collection.query.page;

		if (size === collection.query.pageSize) return;

		collection.query.pageSize = size;

		if (previousPage !== 1) onpagechange?.({ page: 1, previousPage });
	}

	function shared(
		name: PaginationPart,
		off: boolean,
		isCurrent: boolean,
		label: string | undefined
	): Record<string, string | true | undefined> {
		return {
			[`data-ui-pagination-${name}`]: '',
			'aria-label': label,
			'aria-current': isCurrent ? 'page' : undefined,
			'data-current': isCurrent || undefined,
			'data-disabled': off || undefined
		};
	}
</script>

{#snippet control(
	name: PaginationPart,
	content: string,
	target: number,
	off: boolean,
	isCurrent: boolean,
	label?: string
)}
	{#if href}
		<a
			{...shared(name, off, isCurrent, label)}
			href={off ? undefined : href(target)}
			role={off ? 'link' : undefined}
			aria-disabled={off ? 'true' : undefined}
		>
			{content}
		</a>
	{:else}
		<button
			{...shared(name, off, isCurrent, label)}
			type="button"
			disabled={off}
			onclick={(event) => go(target, event.currentTarget)}
		>
			{content}
		</button>
	{/if}
{/snippet}

<nav aria-label={text.nav} {...rest} bind:this={nav} data-ui-pagination>
	<ul data-ui-pagination-list>
		<li>
			{@render control('previous', text.previous, current - 1, disabled || current <= 1, false)}
		</li>
		{#each items as item, index (item === 'gap' ? `gap-${index}` : item)}
			{#if item === 'gap'}
				<li aria-hidden="true" data-ui-pagination-gap>&hellip;</li>
			{:else}
				<li>
					{@render control('page', String(item), item, disabled, item === current, text.page(item))}
				</li>
			{/if}
		{/each}
		<li>
			{@render control('next', text.next, current + 1, disabled || current >= count, false)}
		</li>
	</ul>
	{#if status}
		<span role="status" data-ui-pagination-status>{statusText}</span>
	{/if}
	{#if collection && pageSizes}
		<span data-ui-pagination-page-size>
			<Select
				aria-label={text.pageSize}
				options={sizeOptions}
				bind:value={() => String(collection.query.pageSize), chooseSize}
				{disabled}
			/>
		</span>
	{/if}
</nav>
