<!--
	@component
	A concise message in the flow of the page, with an optional leading icon. It has no title,
	actions or dismiss state: use `Banner` when the message needs a title or actions.

	`variant` is only the visual meaning. `announcement` is chosen separately, by when the message
	appears: `none` adds no live-region semantics, `polite` renders a `status` and `assertive` an
	`alert`. A live region is announced reliably only when it exists before its content changes. Set
	`announcement` when the component mounts; changing it later is not a reliable way to announce what
	is already there. For `polite`, mount the region empty, or with stable content, then change its
	content. For `assertive`, a Callout inserted with its message is announced (the APG alert pattern), so
	it can be mounted with its content.
	The element stays mounted when `variant` or its content changes. Keep the
	text meaningful without the colour or the icon.

	Other attributes, events, attachments and `class` go to the root `<div>`. Structural CSS: none. A
	theme styles `[data-ui-callout]`, its parts, `data-variant` and `data-announcement`.

	@example
	```svelte
	<Callout variant="success" announcement="polite">
		Statement imported successfully.
	</Callout>
	```
-->
<script lang="ts">
	import { announcementAttributes } from '../../utils/feedback.js';
	import type { CalloutProps } from './types.js';

	let {
		children,
		icon,
		variant = 'neutral',
		announcement = 'none',
		...rest
	}: CalloutProps = $props();
</script>

<div
	{...rest}
	{...announcementAttributes(announcement)}
	data-ui-callout
	data-variant={variant}
	data-announcement={announcement}
>
	{#if icon}
		<span data-ui-callout-icon>{@render icon()}</span>
	{/if}
	<span data-ui-callout-content>{@render children()}</span>
</div>
