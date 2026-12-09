<!--
	@component
	A scalar measurement within a known range, as a native `<meter>`, so assistive technology
	announces a meter with its value, minimum and maximum. Use it for gauges such as storage or
	budget use, not for task completion (use ProgressBar). `value` is required; `min`, `max`, `low`,
	`high` and `optimum` keep their native threshold meaning.

	Give it exactly one accessible name, with `aria-label` or `aria-labelledby`. Role and ARIA value
	attributes are native and cannot be set. Other attributes, events, attachments and `class` go to
	the element. The theme paints the gauge through the browser's meter pseudo-elements.

	@example
	```svelte
	<Meter aria-label="Monthly budget used" value={72} min={0} max={100} high={85} optimum={45} />
	```
-->
<script lang="ts">
	import type { MeterProps } from './types.js';

	let { value, min, max, low, high, optimum, ...rest }: MeterProps = $props();
</script>

<meter
	{...rest}
	{value}
	{min}
	{max}
	{low}
	{high}
	{optimum}
	role={undefined}
	aria-hidden={undefined}
	aria-valuemin={undefined}
	aria-valuemax={undefined}
	aria-valuenow={undefined}
	data-ui-meter
></meter>
