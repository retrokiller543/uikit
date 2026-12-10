<!--
	@component
	One trigger that shows and hides one related content region. `trigger` renders the one real
	`<button>`: spread `state.props` on it, which carries its id, `type`, `disabled`,
	`aria-expanded` and `aria-controls` (left off while `mount="open"` keeps closed content out of the DOM), plus `data-ui-disclosure-trigger` and `data-state` for themes, and call `state.toggle(event)` from its `onclick`. `children`
	is the content, a `role="group"` named by the trigger. The ids are generated and hydration-stable.

	`toggle` does nothing when a handler of yours already called `event.preventDefault()`, so
	cancelling a toggle is an `onclick` that does so before calling it. Bind `open` or set the
	initial `defaultOpen`, not both. `onopenchange` reports changes made through the trigger, not ones
	the parent makes.

	Content stays rendered, hidden, while closed (`mount="always"`), so state inside it survives.
	With `mount="open"` it is rendered only while shown and starts afresh each time.

	The component ships no look. A theme styles `[data-ui-disclosure]` with `data-state="open" |
	"closed"` and `data-disabled`, and `[data-ui-disclosure-trigger]` and `[data-ui-disclosure-content]` with `data-state`; the trigger
	is the consumer's own button.

	@example
	```svelte
	<script lang="ts">
		import { Disclosure } from '@tosic/uikit-svelte/disclosure';
	</script>

	<Disclosure defaultOpen>
		{#snippet trigger({ props, toggle })}
			<button {...props} onclick={toggle}>Transaction details</button>
		{/snippet}
		<p>Booked on 29 August 2026.</p>
	</Disclosure>
	```
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { contentProps, disclosureIds, triggerProps } from './disclosure-model.svelte.js';
	import './disclosure.css';
	import type { DisclosureProps, DisclosureTriggerState } from './types.js';

	const uid = $props.id();
	const ids = disclosureIds(`ui-disclosure-${uid}`);

	let {
		trigger,
		children,
		open = $bindable(),
		defaultOpen,
		disabled = false,
		mount = 'always',
		onopenchange,
		...rest
	}: DisclosureProps = $props();

	// `$bindable(defaultOpen)` would reject a parent that binds `undefined`.
	const initialOpen = untrack(() => defaultOpen);
	if (initialOpen !== undefined) open = initialOpen;

	const shown = $derived(Boolean(open));

	const state: DisclosureTriggerState = {
		get props() {
			return {
				...triggerProps(ids, shown, disabled, mount === 'always' || shown),
				'data-ui-disclosure-trigger': '' as const,
				'data-state': shown ? ('open' as const) : ('closed' as const)
			};
		},
		get open() {
			return shown;
		},
		get disabled() {
			return disabled;
		},
		toggle(event) {
			if (disabled || event.defaultPrevented) return;

			const next = !shown;
			// After an `await`, Svelte has cleared `currentTarget` or left it on its delegated root.
			const target = event.currentTarget;
			const trigger =
				target instanceof HTMLElement && target.id === ids.trigger
					? target
					: (document.getElementById(ids.trigger) as HTMLElement);

			open = next;
			onopenchange?.({
				open: next,
				source: 'trigger',
				trigger
			});
		}
	};
</script>

<div
	{...rest}
	data-ui-disclosure
	data-state={shown ? 'open' : 'closed'}
	data-disabled={disabled || undefined}
>
	{@render trigger(state)}
	{#if mount === 'always' || shown}
		<div
			{...contentProps(ids, shown, 'group')}
			data-ui-disclosure-content
			data-state={shown ? 'open' : 'closed'}
		>
			{@render children()}
		</div>
	{/if}
</div>
