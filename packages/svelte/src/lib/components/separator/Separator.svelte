<!--
	@component
	A thematic break between sections or groups of controls: a native `<hr>`, so assistive
	technology announces it as a separator. `orientation="vertical"` sets `aria-orientation` for a
	separator inside a row.

	The component ships no CSS. A theme draws the line and the space around it from
	`[data-ui-separator]` and `[data-orientation]`; unstyled, it is the browser's default rule.

	@example
	```svelte
	<Separator />
	<Separator orientation="vertical" />
	```
-->
<script lang="ts">
	import type { SeparatorProps } from './types.js';

	let { orientation = 'horizontal', ...rest }: SeparatorProps = $props();
</script>

<hr
	{...rest}
	aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
	data-ui-separator
	data-orientation={orientation}
/>
