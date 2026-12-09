<!--
	@component
	A two-state action: a native `<button type="button">` with `aria-pressed`. Use it for an action
	whose pressed state can be turned on and off, such as pinning a panel or showing formatting. It is
	not a switch: it exposes pressed-button semantics, not a persistent on/off setting. Bind `pressed`
	or set the initial `defaultPressed`; the `children` snippet receives the current pressed and
	disabled state. `onclick` runs first and `preventDefault()` cancels the change.
	Keep the accessible name constant: the pressed state is announced by `aria-pressed`, so never
	change the label with it. Use the state only for a visual cue such as an `aria-hidden` icon.

	The component ships no CSS. A theme styles `[data-ui-toggle]` and `data-state="on" | "off"`.

	@example
	```svelte
	<script lang="ts">
		import { Toggle } from '@tosic/uikit-svelte/toggle';

		let pinned = $state(false);
	</script>

	<Toggle bind:pressed={pinned}>
		{#snippet children()}Pin panel{/snippet}
	</Toggle>
	```
-->
<script lang="ts">
	import type { ToggleChangeSource, ToggleProps, ToggleState } from './types.js';

	let {
		children,
		defaultPressed,
		pressed = $bindable(defaultPressed ?? false),
		disabled = false,
		onclick,
		onpressedchange,
		...rest
	}: ToggleProps = $props();

	const state: ToggleState = {
		get pressed() {
			return pressed;
		},
		get disabled() {
			return Boolean(disabled);
		}
	};

	function source(event: MouseEvent): ToggleChangeSource {
		return event.detail === 0 ? 'keyboard' : 'pointer';
	}

	function handleClick(event: MouseEvent & { currentTarget: HTMLButtonElement }): void {
		onclick?.(event);
		if (event.defaultPrevented || disabled) return;

		pressed = !pressed;
		onpressedchange?.({
			pressed,
			source: source(event),
			button: event.currentTarget,
			originalEvent: event
		});
	}
</script>

<button
	{...rest}
	type="button"
	aria-pressed={pressed}
	{disabled}
	data-ui-toggle
	data-state={pressed ? 'on' : 'off'}
	onclick={handleClick}
>
	{@render children(state)}
</button>
