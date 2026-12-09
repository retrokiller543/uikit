# Meter

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/meter`.

## API

### Meter

A scalar measurement within a known range, as a native `<meter>`, so assistive technology
announces a meter with its value, minimum and maximum. Use it for gauges such as storage or
budget use, not for task completion (use ProgressBar). `value` is required; `min`, `max`, `low`,
`high` and `optimum` keep their native threshold meaning.

Give it exactly one accessible name, with `aria-label` or `aria-labelledby`. Role and ARIA value
attributes are native and cannot be set. Other attributes, events, attachments and `class` go to
the element. The theme paints the gauge through the browser's meter pseudo-elements.

**Example**

```svelte
<Meter aria-label="Monthly budget used" value={72} min={0} max={100} high={85} optimum={45} />
```

**Props:** `MeterProps`

### MeterProps

Props of `Meter`: one accessible name, a value, and optional range thresholds.

```ts
type MeterProps = NativeMeterProps &
	AccessibleName & {
		value: number;
		min?: number;
		max?: number;
		low?: number;
		high?: number;
		optimum?: number;
	};
```

### NativeMeterProps

Native meter attributes, minus those the component owns.

### AccessibleName

Exactly one way to name the element: a literal label or a reference to visible text.

```ts
type AccessibleName =
	| {
			'aria-label': string;
			'aria-labelledby'?: never;
	  }
	| {
			'aria-label'?: never;
			'aria-labelledby': string;
	  };
```

## Examples

### Default

```svelte
<script>
	import { Meter } from '@tosic/uikit-svelte/meter';
</script>

<Meter aria-label="Monthly budget used" value={72} min={0} max={100} />
```

### Thresholds

```svelte
<script>
	import { Meter } from '@tosic/uikit-svelte/meter';
</script>

<div class="stack">
	<Meter aria-label="Comfortable" value={30} min={0} max={100} low={40} high={85} optimum={10} />
	<Meter
		aria-label="Approaching the limit"
		value={70}
		min={0}
		max={100}
		low={40}
		high={85}
		optimum={10}
	/>
	<Meter aria-label="Over budget" value={95} min={0} max={100} low={40} high={85} optimum={10} />
</div>
```
