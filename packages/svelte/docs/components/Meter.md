# Meter

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/meter`, `@tosic/uikit-svelte`.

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

| Member     | Type     | Default | Description                                          |
| ---------- | -------- | ------- | ---------------------------------------------------- |
| `value`    | `number` |         | Current scalar measurement represented by the gauge. |
| `min?`     | `number` | `0`     | Lower bound of the measured range.                   |
| `max?`     | `number` | `1`     | Upper bound of the measured range.                   |
| `low?`     | `number` |         | Upper boundary of the native low range.              |
| `high?`    | `number` |         | Lower boundary of the native high range.             |
| `optimum?` | `number` |         | Value representing the optimum part of the range.    |

Also takes every member of `NativeMeterProps`.

Takes exactly one alternative of `AccessibleName`.

### NativeMeterProps

Native meter attributes, minus those the component owns.

Also takes every `HTMLMeterAttributes` member except `children`, `value`, `min`, `max`, `low`, `high`, `optimum`, `role`, `aria-hidden`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-label`, `aria-labelledby`.

### AccessibleName

Exactly one way to name an element: a literal label or a reference to visible text. Giving both,
or neither, is a type error.

Exactly one of these alternatives applies.

**Alternative 1**

| Member             | Type     | Default | Description                                |
| ------------------ | -------- | ------- | ------------------------------------------ |
| `aria-label`       | `string` |         | Accessible name announced for the element. |
| `aria-labelledby?` | `never`  |         | Not allowed together with `aria-label`.    |

**Alternative 2**

| Member            | Type     | Default | Description                                          |
| ----------------- | -------- | ------- | ---------------------------------------------------- |
| `aria-label?`     | `never`  |         | Not allowed together with `aria-labelledby`.         |
| `aria-labelledby` | `string` |         | ID reference to visible text that names the element. |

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
