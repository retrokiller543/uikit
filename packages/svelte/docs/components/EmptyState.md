# EmptyState

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/empty-state`, `@tosic/uikit-svelte`.

## API

### EmptyState

The absence of content: a required title with an optional description, illustration and actions.
It is a plain `<div>` with no landmark, status or live-region semantics, so a list or table that
empties out is not announced by this component; announce that where the change happens.

The component renders the title heading itself: `title` is a string or a snippet of phrasing
content, and `headingLevel` picks the `<h2>` to `<h6>` element. Use an illustration only when it
supports the message, and keep it decorative: it is hidden from assistive technology, so anything informative belongs in `description`. Actions should help the user resolve the empty
condition.

Other attributes, events, attachments and `class` go to the root `<div>`. Structural CSS: none. A
theme styles `[data-ui-empty-state]` and its parts.

**Example**

```svelte
<EmptyState title="No transactions yet" headingLevel={3}>
	{#snippet description()}<p>Import a statement or add your first transaction.</p>{/snippet}
	{#snippet actions()}<button type="button">Add transaction</button>{/snippet}
</EmptyState>
```

**Props:** `EmptyStateProps`

### EmptyStateProps

Props of `EmptyState`. Other attributes, `class` included, go to the root `<div>`.

| Member          | Type             | Default | Description                                                                                                                  |
| --------------- | ---------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `title`         | `SnippetOrLabel` |         | Visible title, rendered inside the component's heading. A string is text; a snippet renders phrasing content only.           |
| `headingLevel?` | `HeadingLevel`   | `2`     | Level of the title heading, `<h2>` to `<h6>`.                                                                                |
| `description?`  | `Snippet`        |         | Optional supporting explanation.                                                                                             |
| `illustration?` | `Snippet`        |         | Optional illustration. It is decorative and hidden from assistive technology; anything informative belongs in `description`. |
| `actions?`      | `Snippet`        |         | Optional controls or links that help the user move past the empty condition.                                                 |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `title`.

### SnippetOrLabel

A prop that takes either a plain string label or a snippet for custom content.

```ts
type SnippetOrLabel = Snippet | string;
```

### HeadingLevel

The level of a title heading a component renders: `<h2>` to `<h6>`, below the page's `<h1>`.

```ts
type HeadingLevel = 2 | 3 | 4 | 5 | 6;
```

## Examples

### Title only

```svelte
<script>
	import { EmptyState } from '@tosic/uikit-svelte/empty-state';
</script>

<EmptyState title="No transactions yet" />
```

### Full

```svelte
<script>
	import { EmptyState } from '@tosic/uikit-svelte/empty-state';
</script>

<EmptyState headingLevel={3} title="No transactions yet">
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
	{#snippet description()}<p>Import a statement or add your first transaction.</p>{/snippet}
	{#snippet actions()}
		<button type="button">Add transaction</button>
		<a href="#import">Import statement</a>
	{/snippet}
</EmptyState>
```
