<!--
	@component
	An action rendered as a native `<button>`, or as an `<a>` when given `href`. `type` defaults to
	`"button"` so it never submits a form by accident. Pass visible text as `label` (a string or a
	snippet) and decorative artwork as `icon`; children between the tags are not supported. Without a
	`label` the button is icon-only and the types require `aria-label` or `aria-labelledby`.

	`loading` sets `aria-busy` and `aria-disabled`, ignores activation (the click never reaches
	`onclick` or submits a form) and renders the spinner part in place of the icon at `iconPlacement`
	(an icon-only button always shows it); the label stays. The button stays focusable, so a keyboard
	user does not lose their place. Button does not announce loading: the app announces progress
	through its own live region. The spinner part is empty: a theme draws it. `disabled` stays the
	native attribute. A link has no `disabled`, `type` or
	`loading`, and the types forbid them.

	The component ships no CSS. A theme styles `[data-ui-button]` and its `data-variant`, `data-size`,
	`data-shape`, `data-icon-only`, `data-full-width` and `data-loading` state.

	@example
	```svelte
	<script lang="ts">
		import { Button } from '@tosic/uikit-svelte/button';

		let saving = $state(false);
	</script>

	{#snippet plus()}
		<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" /></svg>
	{/snippet}

	<Button label="Save changes" loading={saving} onclick={() => (saving = true)} />
	<Button icon={plus} aria-label="Add transaction" shape="circle" />
	<Button label="View transactions" href="/transactions" />
	```
-->
<script lang="ts">
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import type { ButtonProps } from './types.js';

	let {
		label,
		icon,
		iconPlacement = 'start',
		variant = 'primary',
		size = 'medium',
		shape = 'default',
		fullWidth = false,
		href,
		loading = false,
		disabled = false,
		type = 'button',
		...rest
	}: ButtonProps = $props();

	let iconOnly = $derived(label == null);
	let actionProps = $derived(rest as HTMLButtonAttributes);
	let linkProps = $derived(rest as HTMLAnchorAttributes);
	let spinnerFirst = $derived(loading && (iconOnly || iconPlacement === 'start'));
	let spinnerLast = $derived(loading && !iconOnly && iconPlacement === 'end');

	function handleClick(event: MouseEvent & { currentTarget: HTMLButtonElement }): void {
		if (loading) {
			event.preventDefault();
			event.stopImmediatePropagation();
			return;
		}
		actionProps.onclick?.(event);
	}
</script>

{#snippet content()}
	{#if spinnerFirst}
		<span data-ui-button-spinner aria-hidden="true"></span>
	{:else if icon && iconPlacement === 'start'}
		<span data-ui-button-icon aria-hidden="true">{@render icon()}</span>
	{/if}

	{#if typeof label === 'string'}
		<span data-ui-button-label>{label}</span>
	{:else if label}
		<span data-ui-button-label>{@render label()}</span>
	{/if}

	{#if spinnerLast}
		<span data-ui-button-spinner aria-hidden="true"></span>
	{:else if !loading && icon && iconPlacement === 'end'}
		<span data-ui-button-icon aria-hidden="true">{@render icon()}</span>
	{/if}
{/snippet}

{#if href !== undefined}
	<a
		{...linkProps}
		{href}
		data-ui-button
		data-variant={variant}
		data-size={size}
		data-shape={shape}
		data-icon-only={iconOnly || undefined}
		data-full-width={fullWidth || undefined}
	>
		{@render content()}
	</a>
{:else}
	<button
		{...actionProps}
		{type}
		{disabled}
		onclick={handleClick}
		aria-disabled={loading || undefined}
		aria-busy={loading || undefined}
		data-ui-button
		data-variant={variant}
		data-size={size}
		data-shape={shape}
		data-icon-only={iconOnly || undefined}
		data-full-width={fullWidth || undefined}
		data-loading={loading || undefined}
	>
		{@render content()}
	</button>
{/if}
