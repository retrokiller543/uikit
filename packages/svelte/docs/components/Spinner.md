# Spinner

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/spinner`.

## API

### Spinner

A loading indicator. Without `label` it is decorative and hidden from assistive technology.
With `label` the root becomes one `status` region and the label is visually hidden text; do not
wrap it in another live region.

`role` and the ARIA naming and live attributes belong to the component. Other attributes, events,
attachments and `class` go to the root. The ring, its size and the rotation (including the
reduced-motion fallback) belong to the theme, which styles `[data-ui-spinner-indicator]`.

**Example**

```svelte
<Spinner />
<Spinner label="Saving transaction" />
```

**Props:** `SpinnerProps`

### SpinnerProps

Props of `Spinner`. Other attributes, `class` included, go to the root `<span>`.

| Member   | Type     | Default | Description                                                                      |
| -------- | -------- | ------- | -------------------------------------------------------------------------------- |
| `label?` | `string` |         | Status text announced by assistive technology. Omit it for a decorative spinner. |

Also takes every member of `Omit< HTMLAttributes<HTMLSpanElement>, \| 'children' \| 'role' \| 'aria-hidden' \| 'aria-label' \| 'aria-labelledby' \| 'aria-live' \| 'aria-atomic' >`.

## Examples

### Labelled

```svelte
<script>
	import { Spinner } from '@tosic/uikit-svelte/spinner';
</script>

<Spinner label="Saving transaction" />
```

### Decorative

```svelte
<script>
	import { Spinner } from '@tosic/uikit-svelte/spinner';
</script>

<p class="row">Importing <Spinner /> <span>The words already say what is happening.</span></p>
```
