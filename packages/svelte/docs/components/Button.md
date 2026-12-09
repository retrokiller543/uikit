# Button

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/button`, `@tosic/uikit-svelte`.

## API

### Button

An action rendered as a native `<button>`, or as an `<a>` when given `href`. `type` defaults to
`"button"` so it never submits a form by accident. Pass visible text as `label` (a string or a
snippet) and decorative artwork as `icon`; children between the tags are not supported. Without a
`label` the button is icon-only and the types require `aria-label` or `aria-labelledby`.

`loading` sets `aria-busy` and `aria-disabled`, ignores activation (the click never reaches
`onclick` or submits a form) and renders the spinner part in place of the icon at `iconPlacement`
(an icon-only button always shows it); the label stays. The button stays focusable, so a keyboard
user does not lose their place. Button does not announce loading: the app announces progress
through its own live region. The spinner part is empty: a theme draws it. `disabled` stays the
native attribute. A link has no `disabled`, `type` or
`loading`, and the types forbid them.

The component ships no CSS. A theme styles `[data-ui-button]` and its `data-variant`, `data-size`,
`data-shape`, `data-icon-only`, `data-full-width` and `data-loading` state.

**Example**

```svelte
<script lang="ts">
	import { Button } from '@tosic/uikit-svelte/button';

	let saving = $state(false);
</script>

{#snippet plus()}
	<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" /></svg>
{/snippet}

<Button label="Save changes" loading={saving} onclick={() => (saving = true)} />
<Button icon={plus} aria-label="Add transaction" shape="circle" />
<Button label="View transactions" href="/transactions" />
```

**Props:** `ButtonProps`

### ButtonProps

Props of `Button`: a button, or with `href` a link.

```ts
type ButtonProps = ActionButtonProps | LinkButtonProps;
```

### ActionButtonProps

Props of a `Button` that renders a native `<button>`. Other attributes go to the element.

| Member     | Type                           | Default    | Description                                                                                                                                                                                     |
| ---------- | ------------------------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `href?`    | `never`                        |            | Absent on a button: supplying `href` makes it a link.                                                                                                                                           |
| `type?`    | `HTMLButtonAttributes['type']` | `'button'` | Native button type. Defaults to `"button"` so the button never submits a form by accident.                                                                                                      |
| `loading?` | `boolean`                      | `false`    | Shows the spinner part in place of the icon, sets `aria-busy` and `aria-disabled`, and ignores activation while keeping focus on the button. The label stays. Button does not announce loading. |

Also takes every `HTMLButtonAttributes` member except `children`, `href`, `aria-busy`, `aria-label`, `aria-labelledby` and every member of `ButtonContentProps`.

Takes exactly one alternative of `ButtonName`.

### ButtonContentProps

Props shared by the button and link forms of `Button`.

| Member           | Type                  | Default     | Description                                                                  |
| ---------------- | --------------------- | ----------- | ---------------------------------------------------------------------------- |
| `icon?`          | `Snippet`             |             | Decorative icon rendered beside the label, hidden from assistive technology. |
| `iconPlacement?` | `ButtonIconPlacement` | `'start'`   | The side of the label the icon sits on.                                      |
| `variant?`       | `ButtonVariant`       | `'primary'` | Emphasis or intent, exposed as `data-variant`.                               |
| `size?`          | `ButtonSize`          | `'medium'`  | Scale, exposed as `data-size`.                                               |
| `shape?`         | `ButtonShape`         | `'default'` | Corner treatment, exposed as `data-shape`.                                   |
| `fullWidth?`     | `boolean`             | `false`     | Marks the button as filling its container, exposed as `data-full-width`.     |

### ButtonIconPlacement

The side of the label the icon, or the loading spinner, sits on.

```ts
type ButtonIconPlacement = 'start' | 'end';
```

### ButtonVariant

Emphasis or intent a theme can style, exposed as `data-variant`.

```ts
type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost';
```

### ButtonSize

Scale a theme can style, exposed as `data-size`.

```ts
type ButtonSize = 'small' | 'medium' | 'large';
```

### ButtonShape

Corner treatment a theme can style, exposed as `data-shape`.

```ts
type ButtonShape = 'default' | 'square' | 'circle';
```

### SnippetOrLabel

A prop that takes either a plain string label or a snippet for custom content.

```ts
type SnippetOrLabel = Snippet | string;
```

### ButtonName

The accessible name: a visible `label`, or for an icon-only button `aria-label` or `aria-labelledby`.

Exactly one of these alternatives applies.

**Alternative 1**

| Member  | Type             | Default | Description                                                   |
| ------- | ---------------- | ------- | ------------------------------------------------------------- |
| `label` | `SnippetOrLabel` |         | Visible text or custom label content, which names the button. |

**Alternative 2**

| Member       | Type        | Default | Description                                                        |
| ------------ | ----------- | ------- | ------------------------------------------------------------------ |
| `label?`     | `undefined` |         | Absent: an icon-only button is named by an ARIA attribute instead. |
| `aria-label` | `string`    |         | Names an icon-only button, which has no `label`.                   |

**Alternative 3**

| Member            | Type        | Default | Description                                                             |
| ----------------- | ----------- | ------- | ----------------------------------------------------------------------- |
| `label?`          | `undefined` |         | Absent: an icon-only button is named by an ARIA attribute instead.      |
| `aria-labelledby` | `string`    |         | Id of the element that names an icon-only button, which has no `label`. |

### LinkButtonProps

Props of a `Button` that renders a native `<a>`. Links have no `disabled`, `type` or `loading`.

| Member      | Type     | Default | Description                                                              |
| ----------- | -------- | ------- | ------------------------------------------------------------------------ |
| `href`      | `string` |         | The destination. Supplying `href` renders an anchor instead of a button. |
| `disabled?` | `never`  |         | Not available: a link has no native disabled state.                      |
| `type?`     | `never`  |         | Not available: a link does not submit forms.                             |
| `loading?`  | `never`  |         | Not available: a link has no loading state.                              |

Also takes every `HTMLAnchorAttributes` member except `children`, `disabled`, `type`, `aria-label`, `aria-labelledby` and every member of `ButtonContentProps`.

Takes exactly one alternative of `ButtonName`.

## Examples

### Variants

```svelte
<script>
	import { Button } from '@tosic/uikit-svelte/button';
</script>

<div class="row">
	<Button label="Primary" variant="primary" />
	<Button label="Secondary" variant="secondary" />
	<Button label="Tertiary" variant="tertiary" />
	<Button label="Danger" variant="danger" />
	<Button label="Ghost" variant="ghost" />
</div>
```

### Sizes and shapes

```svelte
<script>
	import { Button } from '@tosic/uikit-svelte/button';
</script>

<div class="row">
	<Button label="Small" size="small" />
	<Button label="Medium" size="medium" />
	<Button label="Large" size="large" />
	<Button label="Square" shape="square" />
	<Button icon={plus} aria-label="Add" shape="circle" />
</div>

{#snippet plus()}<svg
		viewBox="0 0 20 20"
		width="16"
		height="16"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
	>
		<path d="M10 4v12M4 10h12" />
	</svg>{/snippet}
```

### Icons

```svelte
<script>
	import { Button } from '@tosic/uikit-svelte/button';
</script>

<div class="row">
	<Button label="Add transaction" icon={plus} />
	<Button label="Add transaction" icon={plus} iconPlacement="end" />
	<Button icon={plus} aria-label="Add transaction" />
</div>

{#snippet plus()}<svg
		viewBox="0 0 20 20"
		width="16"
		height="16"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
	>
		<path d="M10 4v12M4 10h12" />
	</svg>{/snippet}
```

### Loading

```svelte
<script lang="ts">
	import { Button } from '@tosic/uikit-svelte/button';

	let saving = $state(false);
	function save() {
		saving = true;
		setTimeout(() => (saving = false), 1500);
	}
</script>

<div class="row">
	<Button label={saving ? 'Saving' : 'Save changes'} loading={saving} onclick={save} />
	<Button label="Saving" loading />
	<Button label="Saving" loading iconPlacement="end" />
</div>
```

### Link

```svelte
<script>
	import { Button } from '@tosic/uikit-svelte/button';
</script>

<div class="row">
	<Button label="View transactions" href="#transactions" variant="secondary" />
</div>
```

### Disabled and full width

```svelte
<script>
	import { Button } from '@tosic/uikit-svelte/button';
</script>

<div class="column">
	<Button label="Unavailable" disabled />
	<Button label="Fills its container" fullWidth variant="secondary" />
</div>
```
