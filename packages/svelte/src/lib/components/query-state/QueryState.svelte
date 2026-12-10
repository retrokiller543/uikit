<!--
	@component
	A region that stays mounted while a consumer-controlled query moves between states. It fetches,
	retries and delays nothing: pass the `state`, and `pending` with the rows, cards or form the
	loaded surface will take, so nothing shifts when it arrives. It is `aria-busy` while `initial`,
	`pending` or `refreshing`. `onretry` is called by a real button inside the `error` state; the
	request itself is yours. A retry button with no `error` snippet is an unexplained button, so
	pass `error` whenever you pass `onretry`.

	A named region is a landmark, and one per card clutters landmark navigation. So the name is
	optional: with `aria-label` or `aria-labelledby` the element is a `role="region"` landmark;
	without one it is a plain `div`. Name it only when the surface is important enough to navigate
	to, and keep the name the same in every state.

	When the retry button had focus and `state` leaves `error`, the button unmounts and focus
	would fall to the document. If it does, the region (which has `tabindex="-1"`) takes focus.

	Set `retainStale` to keep the loaded content, its mounted state and scroll position during a
	refresh. The `pending` and `refreshing` snippets are decorative: they are hidden from assistive
	technology and inert, so put nothing there a user must reach.

	Announcements come from `errorAnnouncement` and `completeAnnouncement`, spoken politely when
	`state` becomes `error`, or `ready` or `empty` (both are a completion). They live in a visually
	hidden sibling that follows the region and is mounted with it, because a busy region does not
	announce its own changes. The component therefore renders two elements;
	`class` and other attributes go to the region.

	@example
	```svelte
	<QueryState state={query.state} aria-label="Accounts" onretry={query.retry}>
		{#snippet pending({ count })}
			{#each { length: count } as _}<SkeletonLines width="60%" />{/each}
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
		state: status,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledby,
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

	let region = $state<HTMLDivElement>();
	let retryHadFocus = false;

	const named = $derived(ariaLabel !== undefined || ariaLabelledby !== undefined);
	const busy = $derived(status === 'initial' || status === 'pending' || status === 'refreshing');
	const showStale = $derived(status === 'refreshing' && retainStale && children !== undefined);
	const geometry = $derived({ kind: pendingKind, count: Math.max(1, Math.floor(pendingCount)) });
	const announcement = $derived(
		status === 'error'
			? errorAnnouncement
			: status === 'ready' || status === 'empty'
				? completeAnnouncement
				: undefined
	);

	// The retry button unmounts with the error state; keep focus in the region if it had it.
	$effect(() => {
		void status;
		if (!retryHadFocus) return;
		retryHadFocus = false;
		if (!document.activeElement || document.activeElement === document.body) region?.focus();
	});

	function retry(event: MouseEvent & { currentTarget: HTMLButtonElement }): void {
		retryHadFocus = document.activeElement === event.currentTarget;
		onretry?.();
	}
</script>

<div
	{...rest}
	bind:this={region}
	role={named ? 'region' : undefined}
	aria-label={ariaLabel}
	aria-labelledby={ariaLabelledby}
	aria-busy={busy}
	tabindex="-1"
	data-ui-query-state
	data-state={status}
>
	{#if status === 'ready' || showStale}
		<div data-ui-query-state-content>{@render children?.()}</div>
	{/if}

	{#if status === 'initial' || status === 'pending' || (status === 'refreshing' && !showStale)}
		{#if pending}
			<div data-ui-query-state-pending aria-hidden="true" inert>{@render pending(geometry)}</div>
		{/if}
	{:else if status === 'refreshing' && refreshing}
		<div data-ui-query-state-refreshing aria-hidden="true" inert>{@render refreshing()}</div>
	{:else if status === 'empty' && empty}
		<div data-ui-query-state-empty>{@render empty()}</div>
	{:else if status === 'error' && (error || onretry)}
		<div data-ui-query-state-error>
			{@render error?.()}
			{#if onretry}
				<button type="button" onclick={retry} data-ui-query-state-retry>
					{retryLabel}
				</button>
			{/if}
		</div>
	{/if}
</div>

<span aria-live="polite" aria-atomic="true" data-ui-query-state-announcement>
	{announcement ?? ''}
</span>
