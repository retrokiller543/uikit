<!--
	@component
	The trailing region of a Card, for manual composition: a `<div>` marked `data-ui-card-footer`. A theme
	owns its padding and any divider. Card renders the same part itself when given a `footer` snippet.

	@example
	```svelte
	<Card>
		<CardFooter>Content</CardFooter>
	</Card>
	```
-->
<script lang="ts">
	import type { CardFooterProps } from './types.js';

	let { children, ...rest }: CardFooterProps = $props();
</script>

<div {...rest} data-ui-card-footer>
	{@render children()}
</div>
