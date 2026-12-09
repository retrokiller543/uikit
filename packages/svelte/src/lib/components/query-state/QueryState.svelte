<!--
	@component
	A labelled region that stays mounted while a consumer-controlled query moves between states.
	It fetches, retries and delays nothing: pass the `state`, and `pending` with the rows, cards or
	form the loaded surface will take, so nothing shifts when it arrives. The region is `aria-busy`
	while `pending` or `refreshing`. `onretry` is called by a real button inside the `error`
	state; the request itself is yours.

	Set `retainStale` to keep the loaded content, its mounted state and scroll position during a
	refresh. The `pending` and `refreshing` snippets are decorative: they are hidden from assistive
	technology and inert, so put nothing there a user must reach.

	Announcements come from `errorAnnouncement` and `completeAnnouncement`, spoken politely when
	`state` becomes `error` or `ready`. They live in a visually hidden sibling that follows the
	region and is mounted with it, because a busy region does not announce its own changes. The
	component therefore renders two elements; `class` and other attributes go to the region.

	@example
	```svelte
	<QueryState state={query.state} label="Accounts" onretry={query.retry}>
		{#snippet pending({ count })}
			{#each { length: count } as _}<SkeletonText width="60%" />{/each}
		{/snippet}
		{#snippet error()}<p>Accounts could not be loaded.</p>{/snippet}
		<AccountList accounts={query.data} />
	</QueryState>
	```
-->
<script lang="ts">
	import './query-state.css';
	import type { QueryStateProps } from './types.js';

	let {
		state,
		label,
		pending,
		refreshing,
		empty,
		error,
		children,
		retainStale = false,
		pendingKind = 'rows',
		pendingCount = 3,
		onretry,
		retryLabel = 'Try again',
		errorAnnouncement,
		completeAnnouncement,
		...rest
	}: QueryStateProps = $props();

	const busy = $derived(state === 'pending' || state === 'refreshing');
	const showStale = $derived(state === 'refreshing' && retainStale && children !== undefined);
	const geometry = $derived({ kind: pendingKind, count: Math.max(1, Math.floor(pendingCount)) });
	const announcement = $derived(
		state === 'error' ? errorAnnouncement : state === 'ready' ? completeAnnouncement : undefined
	);
</script>

<div
	{...rest}
	role="region"
	aria-label={label}
	aria-busy={busy}
	data-ui-query-state
	data-state={state}
>
	{#if state === 'ready' || showStale}
		<div data-ui-query-state-content>{@render children?.()}</div>
	{/if}

	{#if state === 'initial' || state === 'pending' || (state === 'refreshing' && !showStale)}
		{#if pending}
			<div data-ui-query-state-pending aria-hidden="true" inert>{@render pending(geometry)}</div>
		{/if}
	{:else if state === 'refreshing' && refreshing}
		<div data-ui-query-state-refreshing aria-hidden="true" inert>{@render refreshing()}</div>
	{:else if state === 'empty' && empty}
		<div data-ui-query-state-empty>{@render empty()}</div>
	{:else if state === 'error' && (error || onretry)}
		<div data-ui-query-state-error>
			{@render error?.()}
			{#if onretry}
				<button type="button" onclick={() => onretry()} data-ui-query-state-retry>
					{retryLabel}
				</button>
			{/if}
		</div>
	{/if}
</div>

<span aria-live="polite" aria-atomic="true" data-ui-query-state-announcement>
	{announcement ?? ''}
</span>
