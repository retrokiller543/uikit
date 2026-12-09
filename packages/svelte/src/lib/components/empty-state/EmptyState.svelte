<!--
	@component
	The absence of content: a required title with an optional description, illustration and actions.
	It is a plain `<div>` with no landmark, status or live-region semantics, so a list or table that
	empties out is not announced by this component; announce that where the change happens.

	The `title` is a snippet so the consumer picks the heading level. Use an illustration only when it
	supports the message, and keep it decorative: it is hidden from assistive technology, so anything informative belongs in `description`. Actions should help the user resolve the empty
	condition.

	Other attributes, events, attachments and `class` go to the root `<div>`. Structural CSS: none. A
	theme styles `[data-ui-empty-state]` and its parts.

	@example
	```svelte
	<EmptyState>
		{#snippet title()}<h2>No transactions yet</h2>{/snippet}
		{#snippet description()}<p>Import a statement or add your first transaction.</p>{/snippet}
		{#snippet actions()}<button type="button">Add transaction</button>{/snippet}
	</EmptyState>
	```
-->
<script lang="ts">
	import type { EmptyStateProps } from './types.js';

	let { title, description, illustration, actions, ...rest }: EmptyStateProps = $props();
</script>

<div {...rest} data-ui-empty-state>
	{#if illustration}
		<div data-ui-empty-state-illustration aria-hidden="true">{@render illustration()}</div>
	{/if}
	<div data-ui-empty-state-content>
		<div data-ui-empty-state-title>{@render title()}</div>
		{#if description}
			<div data-ui-empty-state-description>{@render description()}</div>
		{/if}
	</div>
	{#if actions}
		<div data-ui-empty-state-actions>{@render actions()}</div>
	{/if}
</div>
