# Tag

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/tag`.

## API

### Tag

A category or value token as a native `<span>`, such as a transaction category, a currency or an
account type. It adds no ARIA role and takes no focus, so the tag itself is passive: use Badge for
status and a button for an action.

Set `onremove` for a tag the user can take away. That adds a real `<button type="button">`
inside the tag, named by `removeLabel` (required with `onremove`, for example "Remove
Groceries"). The tag does not remove itself: `onremove` is where the source drops it.

The `variant` is exposed as `data-variant`. Other attributes, events, attachments and `class`
go to the span. A theme styles `[data-ui-tag]` and `[data-ui-tag-remove]`.

**Example**

```svelte
<Tag>Groceries</Tag>
<Tag variant="accent" onremove={() => drop('sek')} removeLabel="Remove SEK">SEK</Tag>
```

**Props:** `TagProps`

### TagProps

Props of `Tag`: `onremove` and `removeLabel` come together or not at all.

```ts
type TagProps = TagStaticProps | TagRemovableProps;
```

### TagStaticProps

`Tag` props for a tag that cannot be removed.

| Member         | Type         | Default     | Description                                       |
| -------------- | ------------ | ----------- | ------------------------------------------------- |
| `children`     | `Snippet`    |             | The category or value the tag shows.              |
| `variant?`     | `TagVariant` | `'neutral'` | The tone of the tag.                              |
| `onremove?`    | `undefined`  |             | Adds a remove button when set.                    |
| `removeLabel?` | `never`      |             | Only a removable tag has a remove button to name. |

Also takes every member of `TagBaseProps`.

### NativeRootProps

Native `<span>` attributes, minus `children`. They go to the root.

Also takes every `HTMLAttributes<HTMLSpanElement>` member except `children`.

### TagBaseProps

Props every `Tag` takes, removable or not.

| Member     | Type         | Default     | Description                          |
| ---------- | ------------ | ----------- | ------------------------------------ |
| `children` | `Snippet`    |             | The category or value the tag shows. |
| `variant?` | `TagVariant` | `'neutral'` | The tone of the tag.                 |

Also takes every member of `NativeRootProps`.

### TagVariant

The tone a `Tag` has, exposed as its `data-variant`.

```ts
type TagVariant = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
```

### TagRemovableProps

`Tag` props for a tag with a remove button.

| Member        | Type                          | Default     | Description                                                                                  |
| ------------- | ----------------------------- | ----------- | -------------------------------------------------------------------------------------------- |
| `children`    | `Snippet`                     |             | The category or value the tag shows.                                                         |
| `variant?`    | `TagVariant`                  | `'neutral'` | The tone of the tag.                                                                         |
| `onremove`    | `(event: MouseEvent) => void` |             | Called when the remove button is activated. The tag does not remove itself: the source does. |
| `removeLabel` | `string`                      |             | Accessible name of the remove button, such as `Remove Groceries`. Required with `onremove`.  |

Also takes every member of `TagBaseProps`.

## Examples

### Neutral

```svelte
<script>
	import { Tag } from '@tosic/uikit-svelte/tag';
</script>

<Tag>Groceries</Tag>
```

### Variants

```svelte
<script>
	import { Tag } from '@tosic/uikit-svelte/tag';
</script>

<div class="row">
	<Tag>SEK</Tag>
	<Tag variant="accent">Checking</Tag>
	<Tag variant="info">Scheduled</Tag>
	<Tag variant="success">Reconciled</Tag>
	<Tag variant="warning">Needs review</Tag>
	<Tag variant="danger">Overdue</Tag>
</div>
```

### Removable

```svelte
<script lang="ts">
	import { Tag } from '@tosic/uikit-svelte/tag';

	let categories = $state(['Groceries', 'Rent', 'Travel']);
</script>

<div class="row">
	{#each categories as category (category)}
		<Tag
			onremove={() => (categories = categories.filter((each) => each !== category))}
			removeLabel={`Remove ${category}`}
		>
			{category}
		</Tag>
	{:else}
		<p>All tags removed.</p>
	{/each}
</div>
```
