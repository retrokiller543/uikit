<!--
	@component
	A category or value token as a native `<span>`, such as a transaction category, a currency or an
	account type. It adds no ARIA role and takes no focus, so the tag itself is passive: use Badge for
	status and a button for an action.

	Set `onremove` for a tag the user can take away. That adds a real `<button type="button">`
	inside the tag, named by `removeLabel` (required with `onremove`, for example "Remove
	Groceries"). The tag does not remove itself: `onremove` is where the source drops it.

	The `variant` is exposed as `data-variant`. Other attributes, events, attachments and `class`
	go to the span. A theme styles `[data-ui-tag]` and `[data-ui-tag-remove]`.

	@example
	```svelte
	<Tag>Groceries</Tag>
	<Tag variant="accent" onremove={() => drop('sek')} removeLabel="Remove SEK">SEK</Tag>
	```
-->
<script lang="ts">
	import type { TagProps } from './types.js';

	let { children, variant = 'neutral', onremove, removeLabel, ...rest }: TagProps = $props();
</script>

<span {...rest} data-ui-tag data-variant={variant}>
	{@render children()}
	{#if onremove}
		<button type="button" data-ui-tag-remove aria-label={removeLabel} onclick={onremove}>
			<span aria-hidden="true">×</span>
		</button>
	{/if}
</span>
