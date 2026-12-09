# Separator

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/separator`.

## API

### Separator

A thematic break between sections or groups of controls: a native `<hr>`, so assistive
technology announces it as a separator. `orientation="vertical"` sets `aria-orientation` for a
separator inside a row.

The component ships no CSS. A theme draws the line and the space around it from
`[data-ui-separator]` and `[data-orientation]`; unstyled, it is the browser's default rule.

**Example**

```svelte
<Separator />
<Separator orientation="vertical" />
```

**Props:** `SeparatorProps`

### SeparatorProps

Props of `Separator`. Other attributes, `class` included, go to the `<hr>`.

| Member         | Type                   | Default        | Description                                                                      |
| -------------- | ---------------------- | -------------- | -------------------------------------------------------------------------------- |
| `orientation?` | `SeparatorOrientation` | `'horizontal'` | The axis the separator divides along. `'vertical'` also sets `aria-orientation`. |

Also takes every `HTMLAttributes<HTMLHRElement>` member except `aria-orientation`.

### SeparatorOrientation

The axis a `Separator` divides along, exposed as its `data-orientation`.

```ts
type SeparatorOrientation = 'horizontal' | 'vertical';
```

## Examples

### Horizontal

```svelte
<script>
	import { Separator } from '@tosic/uikit-svelte/separator';
</script>

<section class="stack">
	<p>The statement period closes on the 28th.</p>
	<Separator />
	<p>Payments made after that appear on the next statement.</p>
</section>
```

### Vertical

```svelte
<script>
	import { Separator } from '@tosic/uikit-svelte/separator';
</script>

<div class="row">
	<span>Updated 2 minutes ago</span>
	<Separator orientation="vertical" />
	<span>3 accounts</span>
	<Separator orientation="vertical" />
	<span>USD</span>
</div>
```
