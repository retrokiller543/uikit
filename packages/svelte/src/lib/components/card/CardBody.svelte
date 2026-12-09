<!--
	@component
	The primary region of a Card, for manual composition: a `<div>` marked `data-ui-card-body`. A theme
	owns its padding and any divider. Card renders the same part itself when given a `body` snippet.

	@example
	```svelte
	<Card>
		<CardBody>Content</CardBody>
	</Card>
	```
-->
<script lang="ts">
	import type { CardBodyProps } from './types.js';

	let { children, ...rest }: CardBodyProps = $props();
</script>

<div {...rest} data-ui-card-body>
	{@render children()}
</div>
