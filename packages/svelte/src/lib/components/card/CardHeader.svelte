<!--
	@component
	The leading region of a Card, for manual composition: a `<div>` marked `data-ui-card-header`. A theme
	owns its padding and any divider. Card renders the same part itself when given a `header` snippet.

	@example
	```svelte
	<Card>
		<CardHeader>Content</CardHeader>
	</Card>
	```
-->
<script lang="ts">
	import type { CardHeaderProps } from './types.js';

	let { children, ...rest }: CardHeaderProps = $props();
</script>

<div {...rest} data-ui-card-header>
	{@render children()}
</div>
