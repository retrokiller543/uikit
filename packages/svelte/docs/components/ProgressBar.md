# ProgressBar

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/progress-bar`.

## API

### ProgressBar

Task completion as a native `<progress>`, so assistive technology announces a progressbar with
its value and maximum. Omit `value` while the amount done is unknown: the bar is then
indeterminate and exposes no current value. `max` defaults to 1, as natively.

Give it exactly one accessible name, with `aria-label` or `aria-labelledby`. Role and ARIA value
attributes are native and cannot be set. `data-state` is `determinate` or `indeterminate`; the
theme draws the bar and the indeterminate motion, including its reduced-motion fallback. Other
attributes, events, attachments and `class` go to the element.

**Example**

```svelte
<ProgressBar aria-label="Uploading statements" value={6} max={10} />
<ProgressBar aria-labelledby="sync-label" />
```

**Props:** `ProgressBarProps`

### ProgressBarProps

Props of `ProgressBar`: one accessible name and an optional value.

```ts
type ProgressBarProps = NativeProgressProps &
	AccessibleName & {
		value?: number;
		max?: number;
	};
```

### NativeProgressProps

Native progress attributes, minus those the component owns.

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

### Determinate

```svelte
<script>
	import { ProgressBar } from '@tosic/uikit-svelte/progress-bar';
</script>

<ProgressBar aria-label="Uploading statements" value={6} max={10} />
```

### Indeterminate

```svelte
<script>
	import { ProgressBar } from '@tosic/uikit-svelte/progress-bar';
</script>

<ProgressBar aria-label="Syncing accounts" />
```
