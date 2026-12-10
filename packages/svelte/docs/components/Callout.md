# Callout

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/callout`, `@tosic/uikit-svelte`.

## API

### Callout

A concise message in the flow of the page, with an optional leading icon. It has no title,
actions or dismiss state: use `Banner` when the message needs a title or actions.

`variant` is only the visual meaning. `announcement` is chosen separately, by when the message
appears: `none` adds no live-region semantics, `polite` renders a `status` and `assertive` an
`alert`. A live region is announced reliably only when it exists before its content changes. Set
`announcement` when the component mounts; changing it later is not a reliable way to announce what
is already there. For `polite`, mount the region empty, or with stable content, then change its
content. For `assertive`, a Callout inserted with its message is announced (the APG alert pattern), so
it can be mounted with its content.
The element stays mounted when `variant` or its content changes. Keep the
text meaningful without the colour or the icon.

Other attributes, events, attachments and `class` go to the root `<div>`. Structural CSS: none. A
theme styles `[data-ui-callout]`, its parts, `data-variant` and `data-announcement`.

**Example**

```svelte
<Callout variant="success" announcement="polite">Statement imported successfully.</Callout>
```

**Props:** `CalloutProps`

### CalloutProps

Props of `Callout`. Other attributes, `class` included, go to the root `<div>`. The role
and live-region attributes belong to `announcement`, so they cannot be set directly, and a
role-less div is not named, so `aria-label` and `aria-labelledby` are omitted too.

| Member          | Type                  | Default     | Description                                                                                         |
| --------------- | --------------------- | ----------- | --------------------------------------------------------------------------------------------------- |
| `children`      | `Snippet`             |             | The concise message, as phrasing content (text and inline elements). Paragraphs belong in `Banner`. |
| `icon?`         | `Snippet`             |             | Optional leading icon. Keep it decorative (`aria-hidden`) unless it adds information.               |
| `variant?`      | `CalloutVariant`      | `'neutral'` | Visual treatment, independent of `announcement`.                                                    |
| `announcement?` | `CalloutAnnouncement` | `'none'`    | Live announcement: `none` adds no role, `polite` a `status`, `assertive` an `alert`.                |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `role`, `aria-label`, `aria-labelledby`, `aria-live`, `aria-atomic`.

### CalloutVariant

Visual treatment of a `Callout`, exposed as `data-variant`. It never decides announcement.

```ts
type CalloutVariant = FeedbackVariant;
```

### FeedbackVariant

Visual treatment of a feedback message. It never decides how the message is announced.

```ts
type FeedbackVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
```

### CalloutAnnouncement

When assistive technology announces a `Callout`, exposed as `data-announcement`.

```ts
type CalloutAnnouncement = FeedbackAnnouncement;
```

### FeedbackAnnouncement

When assistive technology announces a feedback message: never, politely or at once.

```ts
type FeedbackAnnouncement = 'none' | 'polite' | 'assertive';
```

## Examples

### Passive

```svelte
<script>
	import { Callout } from '@tosic/uikit-svelte/callout';
</script>

<Callout variant="info">The opening balance was updated.</Callout>
```

### Variants

```svelte
<script>
	import { Callout } from '@tosic/uikit-svelte/callout';
</script>

<div class="stack">
	<Callout>Neutral note.</Callout>
	<Callout variant="info">Info note.</Callout>
	<Callout variant="success">Success note.</Callout>
	<Callout variant="warning">Warning note.</Callout>
	<Callout variant="danger">Danger note.</Callout>
</div>
```

### Announced with icon

```svelte
<script>
	import { Callout } from '@tosic/uikit-svelte/callout';
</script>

<Callout variant="success" announcement="polite">
	{#snippet icon()}
		<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16">
			<path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" />
		</svg>
	{/snippet}
	Statement imported successfully.
</Callout>
```
