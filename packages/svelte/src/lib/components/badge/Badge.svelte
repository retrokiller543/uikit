<!--
	@component
	Concise, passive status or metadata as a native `<span>`. It adds no ARIA role: keep the meaning
	in its text rather than in colour alone, and add native attributes only where the surrounding
	context needs them. Use a button for actions.

	The `variant` is exposed as `data-variant`; the theme gives each its look. Other attributes,
	events, attachments and `class` go to the span.

	@example
	```svelte
	<Badge>Draft</Badge>
	<Badge variant="success">Reconciled</Badge>
	<Badge variant="danger">Overdue</Badge>
	```
-->
<script lang="ts">
	import type { BadgeProps } from './types.js';

	let { children, variant = 'neutral', ...rest }: BadgeProps = $props();
</script>

<span {...rest} data-ui-badge data-variant={variant}>
	{@render children()}
</span>
