# Badge

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/badge`.

## API

### Badge

Concise, passive status or metadata as a native `<span>`. It adds no ARIA role: keep the meaning
in its text rather than in colour alone, and add native attributes only where the surrounding
context needs them. Use a button for actions.

The `variant` is exposed as `data-variant`; the theme gives each its look. Other attributes,
events, attachments and `class` go to the span.

**Example**

```svelte
<Badge>Draft</Badge>
<Badge variant="success">Reconciled</Badge>
<Badge variant="danger">Overdue</Badge>
```

**Props:** `BadgeProps`

### BadgeProps

Props of `Badge`. Other attributes, `class` included, go to the `<span>`.

| Member     | Type           | Default     | Description                                           |
| ---------- | -------------- | ----------- | ----------------------------------------------------- |
| `children` | `Snippet`      |             | Status or metadata content rendered inside the badge. |
| `variant?` | `BadgeVariant` | `'neutral'` | The status the badge conveys.                         |

Also takes every member of `Omit<HTMLAttributes<HTMLSpanElement>, 'children'>`.

### BadgeVariant

The status a `Badge` conveys, exposed as its `data-variant`.

```ts
type BadgeVariant = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
```

## Examples

### Neutral

```svelte
<script>
	import { Badge } from '@tosic/uikit-svelte/badge';
</script>

<Badge>Draft</Badge>
```

### Variants

```svelte
<script>
	import { Badge } from '@tosic/uikit-svelte/badge';
</script>

<div class="row">
	<Badge>Draft</Badge>
	<Badge variant="accent">New</Badge>
	<Badge variant="info">Scheduled</Badge>
	<Badge variant="success">Reconciled</Badge>
	<Badge variant="warning">Needs review</Badge>
	<Badge variant="danger">Overdue</Badge>
</div>
```
