# Banner

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/banner`, `@tosic/uikit-svelte`.

## API

### Banner

A titled message with an optional icon and actions. It owns no dismiss state and renders no
dismiss control: the consumer decides when to remove it.

`variant` is only the visual meaning. `announcement` is chosen separately, by when the message
appears: `none` adds no live-region semantics, `polite` renders a `status` and `assertive` an
`alert`. When announced, the title names the live region through `aria-labelledby`.
A live region is announced reliably only when it exists before its content changes.
Set `announcement` when the component mounts; changing it later is not a reliable way to announce what
is already there. For `polite`, mount the region empty, or with stable content, then change its
content. For `assertive`, a Banner inserted with its message is announced (the APG alert pattern), so
it can be mounted with its content.
The element stays mounted when `variant` or its content changes.

The `title` is a snippet so the consumer picks the heading level. Keep icons decorative unless
they say something the text does not. Put buttons and links in `actions`.

Other attributes, events, attachments and `class` go to the root `<div>`. Structural CSS: none. A
theme styles `[data-ui-banner]`, its parts, `data-variant`, `data-announcement` and
`data-has-icon`.

**Example**

```svelte
<Banner variant="warning" announcement="polite">
	{#snippet title()}<h2>Bank connection needs attention</h2>{/snippet}
	{#snippet icon()}<WarningIcon aria-hidden="true" />{/snippet}
	<p>Reconnect the account to continue importing transactions.</p>
	{#snippet actions()}<button type="button">Reconnect</button>{/snippet}
</Banner>
```

**Props:** `BannerProps`

### BannerProps

Props of `Banner`. Other attributes, `class` included, go to the root `<div>`. The role,
live-region attributes and accessible name belong to `announcement` and `title`, so they cannot
be set directly.

| Member          | Type                 | Default     | Description                                                                               |
| --------------- | -------------------- | ----------- | ----------------------------------------------------------------------------------------- |
| `title`         | `Snippet`            |             | Visible title. Render the heading level that fits the page; it names an announced Banner. |
| `children`      | `Snippet`            |             | The explanatory content.                                                                  |
| `icon?`         | `Snippet`            |             | Optional leading icon. Keep it decorative (`aria-hidden`) unless it adds information.     |
| `actions?`      | `Snippet`            |             | Optional controls or links that belong to the message.                                    |
| `variant?`      | `BannerVariant`      | `'neutral'` | Visual treatment, independent of `announcement`.                                          |
| `announcement?` | `BannerAnnouncement` | `'none'`    | Live announcement: `none` adds no role, `polite` a `status`, `assertive` an `alert`.      |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`, `title`, `role`, `aria-label`, `aria-labelledby`, `aria-live`, `aria-atomic`.

### BannerVariant

Visual treatment of a `Banner`, exposed as `data-variant`. It never decides announcement.

```ts
type BannerVariant = FeedbackVariant;
```

### FeedbackVariant

Visual treatment of a feedback message. It never decides how the message is announced.

```ts
type FeedbackVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
```

### BannerAnnouncement

When assistive technology announces a `Banner`, exposed as `data-announcement`.

```ts
type BannerAnnouncement = FeedbackAnnouncement;
```

### FeedbackAnnouncement

When assistive technology announces a feedback message: never, politely or at once.

```ts
type FeedbackAnnouncement = 'none' | 'polite' | 'assertive';
```

## Examples

### Titled

```svelte
<script>
	import { Banner } from '@tosic/uikit-svelte/banner';
</script>

<Banner variant="info">
	{#snippet title()}<h2>Scheduled maintenance</h2>{/snippet}
	<p>Imports are paused on Sunday between 02:00 and 03:00.</p>
</Banner>
```

### Announced with actions

```svelte
<script>
	import { Banner } from '@tosic/uikit-svelte/banner';
</script>

<Banner variant="warning" announcement="polite">
	{#snippet title()}<h2>Bank connection needs attention</h2>{/snippet}
	{#snippet icon()}
		<svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20">
			<path
				d="M10 3l8 14H2z M10 8v4 M10 14v1"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
			/>
		</svg>
	{/snippet}
	<p>Reconnect the account to continue importing transactions.</p>
	{#snippet actions()}
		<button type="button">Reconnect</button>
		<a href="#help">Learn more</a>
	{/snippet}
</Banner>
```

### Assertive

```svelte
<script>
	import { Banner } from '@tosic/uikit-svelte/banner';
</script>

<Banner variant="danger" announcement="assertive">
	{#snippet title()}<h2>Payment failed</h2>{/snippet}
	<p>The card was declined. Update the payment method to keep the plan active.</p>
</Banner>
```
