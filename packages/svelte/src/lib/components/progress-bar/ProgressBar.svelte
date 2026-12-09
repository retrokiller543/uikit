<!--
	@component
	Task completion as a native `<progress>`, so assistive technology announces a progressbar with
	its value and maximum. Omit `value` while the amount done is unknown: the bar is then
	indeterminate and exposes no current value. `max` defaults to 1, as natively.

	Give it exactly one accessible name, with `aria-label` or `aria-labelledby`. Role and ARIA value
	attributes are native and cannot be set. `data-state` is `determinate` or `indeterminate`; the
	theme draws the bar and the indeterminate motion, including its reduced-motion fallback. Other
	attributes, events, attachments and `class` go to the element.

	@example
	```svelte
	<ProgressBar aria-label="Uploading statements" value={6} max={10} />
	<ProgressBar aria-labelledby="sync-label" />
	```
-->
<script lang="ts">
	import type { ProgressBarProps } from './types.js';

	let { value, max, ...rest }: ProgressBarProps = $props();
</script>

<!-- Each state gets its own element: removing `value` from a live <progress> would leave it at 0%. -->
{#key value === undefined}
	<progress
		{...rest}
		{value}
		{max}
		role={undefined}
		aria-hidden={undefined}
		aria-valuemin={undefined}
		aria-valuemax={undefined}
		aria-valuenow={undefined}
		data-ui-progress-bar
		data-state={value === undefined ? 'indeterminate' : 'determinate'}
	></progress>
{/key}
