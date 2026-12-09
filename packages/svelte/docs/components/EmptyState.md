# EmptyState

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/empty-state`.

## API

### EmptyState

The absence of content: a required title with an optional description, illustration and actions.
It is a plain `<div>` with no landmark, status or live-region semantics, so a list or table that
empties out is not announced by this component; announce that where the change happens.

The `title` is a snippet so the consumer picks the heading level. Use an illustration only when it
supports the message, and keep it decorative: it is hidden from assistive technology, so anything informative belongs in `description`. Actions should help the user resolve the empty
condition.

Other attributes, events, attachments and `class` go to the root `<div>`. Structural CSS: none. A
theme styles `[data-ui-empty-state]` and its parts.

**Example**

```svelte
<EmptyState>
	{#snippet title()}<h2>No transactions yet</h2>{/snippet}
	{#snippet description()}<p>Import a statement or add your first transaction.</p>{/snippet}
	{#snippet actions()}<button type="button">Add transaction</button>{/snippet}
</EmptyState>
```

**Props:** `EmptyStateProps`

### EmptyStateProps

Props of `EmptyState`. Other attributes, `class` included, go to the root `<div>`.

| Member          | Type      | Default | Description                                                                                                                  |
| --------------- | --------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `title`         | `Snippet` |         | Visible title. Render the heading level that fits the page.                                                                  |
| `description?`  | `Snippet` |         | Optional supporting explanation.                                                                                             |
| `illustration?` | `Snippet` |         | Optional illustration. It is decorative and hidden from assistive technology; anything informative belongs in `description`. |
| `actions?`      | `Snippet` |         | Optional controls or links that help the user move past the empty condition.                                                 |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `title`.

## Examples

### Title only

```svelte
<script>
	import { EmptyState } from '@tosic/uikit-svelte/empty-state';
</script>

<EmptyState>
	{#snippet title()}<h2>No transactions yet</h2>{/snippet}
</EmptyState>
```

### Full

```svelte
<script>
	import { EmptyState } from '@tosic/uikit-svelte/empty-state';
</script>

<EmptyState>
	{#snippet illustration()}
		<svg aria-hidden="true" viewBox="0 0 48 48" width="48" height="48">
			<rect
				x="6"
				y="10"
				width="36"
				height="28"
				rx="4"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
			/>
			<path d="M6 20h36" stroke="currentColor" stroke-width="2" />
		</svg>
	{/snippet}
	{#snippet title()}<h2>No transactions yet</h2>{/snippet}
	{#snippet description()}<p>Import a statement or add your first transaction.</p>{/snippet}
	{#snippet actions()}
		<button type="button">Add transaction</button>
		<a href="#import">Import statement</a>
	{/snippet}
</EmptyState>
```
