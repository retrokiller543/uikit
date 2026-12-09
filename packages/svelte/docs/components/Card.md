# Card

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/card`.

## API

### Card

A neutral surface for grouping related content. It imposes no article or landmark semantics: add a
`role` and an accessible name when a particular card is independently meaningful.

Give it `body` and optional `header`, `footer` and `media` snippets and it renders each in its part
in order, or give it `children` and compose `CardHeader`, `CardBody`, `CardFooter` or anything
else by hand. The two modes are exclusive.

With `href` the card is a link: a real `<a>` is stretched over the card as a sibling of the
content, named by the `label` snippet, so there is no nested interactive content. Put independent
buttons and links in `actions`; they sit above the anchor and stay reachable. The stretched link
covers the header, body, footer and media, so by pointer only `actions` is clickable as its own
control: put interactive content there, never in the other parts. The `label` should contain the
visible heading text so the accessible name matches what sighted users read (WCAG 2.5.3, label in
name). A linked card has no disabled state.

Structural CSS only: the stretched anchor, the layering of `actions` and the visually hidden
label. A theme draws the surface from `[data-ui-card]`, `data-variant` and `data-size`.

**Example**

```svelte
<Card variant="outlined" size="medium" href="/accounts/everyday">
	{#snippet label()}Open Everyday account{/snippet}
	{#snippet header()}<h2>Everyday account</h2>{/snippet}
	{#snippet body()}Available balance: $12,480.32{/snippet}
	{#snippet actions()}<button type="button">More actions</button>{/snippet}
</Card>
```

**Props:** `CardProps`

### CardBody

The primary region of a Card, for manual composition: a `<div>` marked `data-ui-card-body`. A theme
owns its padding and any divider. Card renders the same part itself when given a `body` snippet.

**Example**

```svelte
<Card>
	<CardBody>Content</CardBody>
</Card>
```

**Props:** `CardBodyProps`

### CardFooter

The trailing region of a Card, for manual composition: a `<div>` marked `data-ui-card-footer`. A theme
owns its padding and any divider. Card renders the same part itself when given a `footer` snippet.

**Example**

```svelte
<Card>
	<CardFooter>Content</CardFooter>
</Card>
```

**Props:** `CardFooterProps`

### CardHeader

The leading region of a Card, for manual composition: a `<div>` marked `data-ui-card-header`. A theme
owns its padding and any divider. Card renders the same part itself when given a `header` snippet.

**Example**

```svelte
<Card>
	<CardHeader>Content</CardHeader>
</Card>
```

**Props:** `CardHeaderProps`

### CardProps

Props of `Card`: data-driven or composed content, optionally linked with `href`.

Also takes every member of `CardBaseProps`.

Takes exactly one of `CardFocusedProps` or `CardComposedProps`.

Takes exactly one of `CardPlainProps` or `CardLinkedProps`.

### CardBaseProps

Props every `Card` takes. Other attributes, `class` included, go to the root `<div>`.

| Member     | Type          | Default      | Description                                   |
| ---------- | ------------- | ------------ | --------------------------------------------- |
| `variant?` | `CardVariant` | `'outlined'` | Surface treatment, exposed as `data-variant`. |
| `size?`    | `CardSize`    | `'medium'`   | Padding scale, exposed as `data-size`.        |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`.

### CardVariant

Surface treatment a theme can style, exposed as `data-variant`.

```ts
type CardVariant = 'outlined' | 'elevated';
```

### CardSize

Padding scale a theme can style, exposed as `data-size`.

```ts
type CardSize = 'small' | 'medium' | 'large';
```

### CardFocusedProps

Data-driven content: `body` is required and Card wraps each snippet in its part.

| Member      | Type      | Default | Description                                                                           |
| ----------- | --------- | ------- | ------------------------------------------------------------------------------------- |
| `body`      | `Snippet` |         | Required primary content, wrapped in the body part.                                   |
| `header?`   | `Snippet` |         | Optional leading content, wrapped in the header part.                                 |
| `footer?`   | `Snippet` |         | Optional trailing content, wrapped in the footer part.                                |
| `media?`    | `Snippet` |         | Optional media rendered before the header, wrapped in the media part.                 |
| `children?` | `never`   |         | Not available in data-driven mode: use the snippets, or switch to manual composition. |

### CardComposedProps

Manual composition: `children` holds `CardHeader`, `CardBody`, `CardFooter` or anything else.

| Member     | Type      | Default | Description                                                         |
| ---------- | --------- | ------- | ------------------------------------------------------------------- |
| `children` | `Snippet` |         | The card's content, composed by hand.                               |
| `body?`    | `never`   |         | Not available in manual composition: compose `CardBody` instead.    |
| `header?`  | `never`   |         | Not available in manual composition: compose `CardHeader` instead.  |
| `footer?`  | `never`   |         | Not available in manual composition: compose `CardFooter` instead.  |
| `media?`   | `never`   |         | Not available in manual composition: place the media in `children`. |

### CardPlainProps

A card that is not a link: it has no destination, so it takes no anchor attributes.

| Member            | Type    | Default | Description                                      |
| ----------------- | ------- | ------- | ------------------------------------------------ |
| `href?`           | `never` |         | Absent: supplying `href` makes the card a link.  |
| `label?`          | `never` |         | Only a linked card has an anchor to name.        |
| `actions?`        | `never` |         | Only a linked card has actions above the anchor. |
| `download?`       | `never` |         | Not available: only a linked card has an anchor. |
| `hreflang?`       | `never` |         | Not available: only a linked card has an anchor. |
| `ping?`           | `never` |         | Not available: only a linked card has an anchor. |
| `referrerpolicy?` | `never` |         | Not available: only a linked card has an anchor. |
| `rel?`            | `never` |         | Not available: only a linked card has an anchor. |
| `target?`         | `never` |         | Not available: only a linked card has an anchor. |
| `type?`           | `never` |         | Not available: only a linked card has an anchor. |

### CardLinkedProps

A linked card. The destination is a real `<a>` stretched over the card, a sibling of the content
rather than a wrapper around it, so independent controls in `actions` stay reachable.

| Member            | Type                                     | Default | Description                                                                                                           |
| ----------------- | ---------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| `download?`       | `HTMLAnchorAttributes['download']`       |         | Downloads the target instead of navigating, using this value as the file name.                                        |
| `hreflang?`       | `HTMLAnchorAttributes['hreflang']`       |         | Language of the linked resource.                                                                                      |
| `ping?`           | `HTMLAnchorAttributes['ping']`           |         | Space-separated URLs to ping when the link is followed.                                                               |
| `referrerpolicy?` | `HTMLAnchorAttributes['referrerpolicy']` |         | Referrer policy for the request, such as `"no-referrer"`.                                                             |
| `rel?`            | `HTMLAnchorAttributes['rel']`            |         | Relationship of the target to the page, such as `"noopener"`.                                                         |
| `target?`         | `HTMLAnchorAttributes['target']`         |         | Where to open the target, such as `"_blank"`.                                                                         |
| `type?`           | `HTMLAnchorAttributes['type']`           |         | MIME type hint for the linked resource.                                                                               |
| `href`            | `string`                                 |         | The destination. Supplying `href` adds the stretched anchor. There is no disabled link state.                         |
| `label`           | `Snippet`                                |         | The anchor's accessible name, visually hidden. It should contain the visible heading text (WCAG 2.5.3 label in name). |
| `actions?`        | `Snippet`                                |         | Interactive content kept above the stretched anchor, such as buttons or menus.                                        |

### CardAnchorProps

Native `<a>` attributes a linked card forwards to its stretched anchor.

| Member            | Type                                     | Default | Description                                                                    |
| ----------------- | ---------------------------------------- | ------- | ------------------------------------------------------------------------------ |
| `download?`       | `HTMLAnchorAttributes['download']`       |         | Downloads the target instead of navigating, using this value as the file name. |
| `hreflang?`       | `HTMLAnchorAttributes['hreflang']`       |         | Language of the linked resource.                                               |
| `ping?`           | `HTMLAnchorAttributes['ping']`           |         | Space-separated URLs to ping when the link is followed.                        |
| `referrerpolicy?` | `HTMLAnchorAttributes['referrerpolicy']` |         | Referrer policy for the request, such as `"no-referrer"`.                      |
| `rel?`            | `HTMLAnchorAttributes['rel']`            |         | Relationship of the target to the page, such as `"noopener"`.                  |
| `target?`         | `HTMLAnchorAttributes['target']`         |         | Where to open the target, such as `"_blank"`.                                  |
| `type?`           | `HTMLAnchorAttributes['type']`           |         | MIME type hint for the linked resource.                                        |

### CardBodyProps

Props of `CardBody`. Other attributes go to the `<div>`.

| Member     | Type      | Default | Description         |
| ---------- | --------- | ------- | ------------------- |
| `children` | `Snippet` |         | The body's content. |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`.

### CardFooterProps

Props of `CardFooter`. Other attributes go to the `<div>`.

| Member     | Type      | Default | Description           |
| ---------- | --------- | ------- | --------------------- |
| `children` | `Snippet` |         | The footer's content. |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`.

### CardHeaderProps

Props of `CardHeader`. Other attributes go to the `<div>`.

| Member     | Type      | Default | Description           |
| ---------- | --------- | ------- | --------------------- |
| `children` | `Snippet` |         | The header's content. |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`.

## Examples

### Data-driven

```svelte
<script>
	import { Card } from '@tosic/uikit-svelte/card';
</script>

<div class="frame">
	<Card>
		{#snippet header()}<h2>Everyday account</h2>{/snippet}
		{#snippet body()}Available balance: $12,480.32{/snippet}
		{#snippet footer()}<button type="button">View transactions</button>{/snippet}
	</Card>
</div>
```

### Manual composition

```svelte
<script>
	import { Card, CardHeader, CardBody, CardFooter } from '@tosic/uikit-svelte/card';
</script>

<div class="frame">
	<Card variant="elevated" size="large">
		<CardHeader><h2>Savings</h2></CardHeader>
		<CardBody>Available balance: $3,200.00</CardBody>
		<CardFooter><button type="button">Transfer</button></CardFooter>
	</Card>
</div>
```

### Linked

```svelte
<script>
	import { Card } from '@tosic/uikit-svelte/card';
</script>

<div class="frame">
	<Card href="#everyday">
		{#snippet label()}Open Everyday account{/snippet}
		{#snippet header()}<h2>Everyday account</h2>{/snippet}
		{#snippet body()}Available balance: $12,480.32{/snippet}
		{#snippet actions()}<button type="button">More actions</button>{/snippet}
	</Card>
</div>
```
