<!--
	@component
	A titled message with an optional icon and actions. It owns no dismiss state and renders no
	dismiss control: the consumer decides when to remove it.

	`variant` is only the visual meaning. `announcement` is chosen separately, by when the message
	appears: `none` adds no live-region semantics, `polite` renders a `status` and `assertive` an
	`alert`. When announced, the title names the live region through `aria-labelledby`.
	A live region is announced reliably only when it exists before its content changes.
	Set `announcement` when the component mounts; changing it later is not a reliable way to announce what
	is already there. For `polite`, mount the region empty, or with stable content, then change its
	content. For `assertive`, a Banner inserted with its message is announced (the APG alert pattern), so
	it can be mounted with its content.
	The element stays mounted when `variant` or its content changes.

	The component renders the title heading itself: `title` is a string or a snippet of phrasing
	content, and `headingLevel` picks the `<h2>` to `<h6>` element, so the level fits the page. Keep
	icons decorative unless they say something the text does not. Put buttons and links in `actions`.

	Other attributes, events, attachments and `class` go to the root `<div>`. Structural CSS: none. A
	theme styles `[data-ui-banner]`, its parts, `data-variant`, `data-announcement` and
	`data-has-icon`.

	@example
	```svelte
	<Banner variant="warning" announcement="polite" title="Bank connection needs attention" headingLevel={3}>
		{#snippet icon()}<WarningIcon aria-hidden="true" />{/snippet}
		<p>Reconnect the account to continue importing transactions.</p>
		{#snippet actions()}<button type="button">Reconnect</button>{/snippet}
	</Banner>
	```
-->
<script lang="ts">
	import { announcementAttributes } from '../../utils/feedback.js';
	import type { BannerProps } from './types.js';

	const uid = $props.id();
	const titleId = `ui-banner-${uid}-title`;

	let {
		title,
		headingLevel = 2,
		children,
		icon,
		actions,
		variant = 'neutral',
		announcement = 'none',
		...rest
	}: BannerProps = $props();
</script>

<div
	{...rest}
	{...announcementAttributes(announcement)}
	aria-labelledby={announcement === 'none' ? undefined : titleId}
	data-ui-banner
	data-variant={variant}
	data-announcement={announcement}
	data-has-icon={icon ? '' : undefined}
>
	{#if icon}
		<div data-ui-banner-icon>{@render icon()}</div>
	{/if}
	<div data-ui-banner-content>
		<svelte:element this={`h${headingLevel}`} id={titleId} data-ui-banner-title>
			{#if typeof title === 'string'}{title}{:else}{@render title()}{/if}
		</svelte:element>
		<div data-ui-banner-body>{@render children()}</div>
		{#if actions}
			<div data-ui-banner-actions>{@render actions()}</div>
		{/if}
	</div>
</div>
