# ProgressBar

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/progress-bar`, `@tosic/uikit-svelte`.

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

| Member   | Type     | Default | Description                                                         |
| -------- | -------- | ------- | ------------------------------------------------------------------- |
| `value?` | `number` |         | Current progress. Omit it to render the native indeterminate state. |
| `max?`   | `number` | `1`     | Upper bound for `value`.                                            |

Also takes every member of `NativeProgressProps`.

Takes exactly one alternative of `AccessibleName`.

### NativeProgressProps

Native progress attributes, minus those the component owns.

Also takes every `HTMLProgressAttributes` member except `children`, `value`, `max`, `role`, `aria-hidden`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-label`, `aria-labelledby`.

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
