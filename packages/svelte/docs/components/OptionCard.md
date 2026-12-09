# OptionCard

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/card`, `@tosic/uikit-svelte/option-card`.

## API

### OptionCard

A single native radio or checkbox presented as a card.

The input owns focus, keyboard interaction, validation, form association, submission and reset.
Radio cards that share a `name` keep the browser's grouping and arrow keys; the consumer groups
them, for example in a `<fieldset>` with a `<legend>`. Use `selected` with `bind:selected` for
observed state, or `defaultSelected` for state the card keeps itself; the two are mutually
exclusive.

The `label` names the input and is visually hidden: it should contain the visible heading text
(WCAG 2.5.3 label in name) and no interactive content. With `selectionTarget="surface"` (the
default) the native input stays visible and the `<label>` is stretched over the card, so the whole
card toggles it and by pointer only `actions` is clickable as its own control; put buttons and
links there, never in the other parts. With `selectionTarget="control"` the input stays in flow
as a visible checkbox or radio and only it toggles the choice. A `disabledReason` stays visible
and is referenced by the input's `aria-describedby`.

`onchange` is called for the user's own change of this card. It is not called when another radio
of the same name unchecks this card, although `selected` and `data-selected` still update.
`data-disabled` follows the `disabled` prop only: a `<fieldset disabled>` disables the input
natively without setting it, so a theme should also match `:has(> [data-ui-option-card-control]:disabled)`.

The consumer's `class` is applied to the root element; every other attribute goes to the input.
`variant` and `size` go to the inner card.

Structural CSS only: the stretched label, the layering of `actions` and the visually hidden
label text. A theme draws everything else from `[data-ui-option-card]`, its parts, `data-type`,
`data-selection-target`, `data-selected` and `data-disabled`, and shows focus with
`:has(:focus-visible)`.

**Example**

```svelte
<fieldset>
	<legend>Plan</legend>
	<OptionCard type="radio" name="plan" value="annual" defaultSelected>
		{#snippet label()}Annual plan{/snippet}
		{#snippet header()}<h3>Annual plan</h3>{/snippet}
		{#snippet body()}Billed once a year.{/snippet}
	</OptionCard>
</fieldset>
```

**Props:** `OptionCardProps`

### OptionCardProps

Props of `OptionCard`: `selected` or `defaultSelected`, never both.

```ts
type OptionCardProps = OptionCardControlledProps | OptionCardDefaultProps;
```

### OptionCardControlledProps

`OptionCard` props with `selected`, for `bind:selected`.

| Member              | Type                                     | Default      | Description                                                                                                                                                                                                                  |
| ------------------- | ---------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`              | `OptionCardType`                         |              | The native control. Radio cards sharing a `name` keep the browser's grouping and arrow keys.                                                                                                                                 |
| `label`             | `Snippet`                                |              | The input's accessible name, visually hidden and associated with a `<label>`. It should contain the visible heading text (WCAG 2.5.3 label in name) and no interactive content.                                              |
| `body`              | `Snippet`                                |              | Required primary content, in the card's body part.                                                                                                                                                                           |
| `media?`            | `Snippet`                                |              | Optional media before the header, in the card's media part.                                                                                                                                                                  |
| `header?`           | `Snippet`                                |              | Optional leading content, in the card's header part.                                                                                                                                                                         |
| `footer?`           | `Snippet`                                |              | Optional trailing content, in the card's footer part.                                                                                                                                                                        |
| `actions?`          | `Snippet`                                |              | Interactive content kept above the input and outside the label, such as buttons or links. In surface mode the label covers the header, body, footer and media, so by pointer only `actions` is clickable as its own control. |
| `selectionTarget?`  | `OptionCardSelectionTarget`              | `'surface'`  | `surface` stretches the label over the whole card, so it toggles the visible input; `control` shows the input as a dedicated checkbox or radio that alone toggles the choice.                                                |
| `disabledReason?`   | `Snippet`                                |              | Why the choice is unavailable. It stays visible and is referenced by the input's `aria-describedby`.                                                                                                                         |
| `variant?`          | `CardVariant`                            | `'outlined'` | Surface treatment of the inner card, exposed as its `data-variant`.                                                                                                                                                          |
| `size?`             | `CardSize`                               | `'medium'`   | Padding scale of the inner card, exposed as its `data-size`.                                                                                                                                                                 |
| `aria-describedby?` | `string`                                 |              | Extra description ids, merged with the generated one for `disabledReason`.                                                                                                                                                   |
| `onchange?`         | `(event: OptionCardChangeEvent) => void` |              | Called with the native change event after the bindable state has been updated. Not called when another radio of the same name unchecks this card; `selected` still updates.                                                  |
| `selected?`         | `boolean`                                | `false`      | Bindable selected state. Mutually exclusive with `defaultSelected`.                                                                                                                                                          |
| `defaultSelected?`  | `never`                                  |              | Not available with `selected`; use one or the other.                                                                                                                                                                         |

Also takes every member of `OptionCardBaseProps`.

### OptionCardNativeProps

Native input attributes an OptionCard forwards to its input; `class` goes to the root element.

Also takes every `HTMLInputAttributes` member except `type`, `role`, `children`, `checked`, `defaultChecked`, `onchange`, `aria-describedby`, `aria-label`, `aria-labelledby`, `size`.

### OptionCardType

The native control an `OptionCard` renders.

```ts
type OptionCardType = 'radio' | 'checkbox';
```

### OptionCardChangeEvent

The native change event of an `OptionCard`.

| Member          | Type               | Default | Description                         |
| --------------- | ------------------ | ------- | ----------------------------------- |
| `currentTarget` | `HTMLInputElement` |         | The card's radio or checkbox input. |

Also takes every member of `Event`.

### OptionCardBaseProps

Props shared by both ways of holding the selected state.

| Member              | Type                                     | Default      | Description                                                                                                                                                                                                                  |
| ------------------- | ---------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`              | `OptionCardType`                         |              | The native control. Radio cards sharing a `name` keep the browser's grouping and arrow keys.                                                                                                                                 |
| `label`             | `Snippet`                                |              | The input's accessible name, visually hidden and associated with a `<label>`. It should contain the visible heading text (WCAG 2.5.3 label in name) and no interactive content.                                              |
| `body`              | `Snippet`                                |              | Required primary content, in the card's body part.                                                                                                                                                                           |
| `media?`            | `Snippet`                                |              | Optional media before the header, in the card's media part.                                                                                                                                                                  |
| `header?`           | `Snippet`                                |              | Optional leading content, in the card's header part.                                                                                                                                                                         |
| `footer?`           | `Snippet`                                |              | Optional trailing content, in the card's footer part.                                                                                                                                                                        |
| `actions?`          | `Snippet`                                |              | Interactive content kept above the input and outside the label, such as buttons or links. In surface mode the label covers the header, body, footer and media, so by pointer only `actions` is clickable as its own control. |
| `selectionTarget?`  | `OptionCardSelectionTarget`              | `'surface'`  | `surface` stretches the label over the whole card, so it toggles the visible input; `control` shows the input as a dedicated checkbox or radio that alone toggles the choice.                                                |
| `disabledReason?`   | `Snippet`                                |              | Why the choice is unavailable. It stays visible and is referenced by the input's `aria-describedby`.                                                                                                                         |
| `variant?`          | `CardVariant`                            | `'outlined'` | Surface treatment of the inner card, exposed as its `data-variant`.                                                                                                                                                          |
| `size?`             | `CardSize`                               | `'medium'`   | Padding scale of the inner card, exposed as its `data-size`.                                                                                                                                                                 |
| `aria-describedby?` | `string`                                 |              | Extra description ids, merged with the generated one for `disabledReason`.                                                                                                                                                   |
| `onchange?`         | `(event: OptionCardChangeEvent) => void` |              | Called with the native change event after the bindable state has been updated. Not called when another radio of the same name unchecks this card; `selected` still updates.                                                  |

Also takes every member of `OptionCardNativeProps`.

### OptionCardSelectionTarget

Which part of the card toggles the choice, exposed as `data-selection-target`.

```ts
type OptionCardSelectionTarget = 'surface' | 'control';
```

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

### OptionCardDefaultProps

`OptionCard` props with `defaultSelected`, for a card that keeps its own state.

| Member              | Type                                     | Default      | Description                                                                                                                                                                                                                  |
| ------------------- | ---------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`              | `OptionCardType`                         |              | The native control. Radio cards sharing a `name` keep the browser's grouping and arrow keys.                                                                                                                                 |
| `label`             | `Snippet`                                |              | The input's accessible name, visually hidden and associated with a `<label>`. It should contain the visible heading text (WCAG 2.5.3 label in name) and no interactive content.                                              |
| `body`              | `Snippet`                                |              | Required primary content, in the card's body part.                                                                                                                                                                           |
| `media?`            | `Snippet`                                |              | Optional media before the header, in the card's media part.                                                                                                                                                                  |
| `header?`           | `Snippet`                                |              | Optional leading content, in the card's header part.                                                                                                                                                                         |
| `footer?`           | `Snippet`                                |              | Optional trailing content, in the card's footer part.                                                                                                                                                                        |
| `actions?`          | `Snippet`                                |              | Interactive content kept above the input and outside the label, such as buttons or links. In surface mode the label covers the header, body, footer and media, so by pointer only `actions` is clickable as its own control. |
| `selectionTarget?`  | `OptionCardSelectionTarget`              | `'surface'`  | `surface` stretches the label over the whole card, so it toggles the visible input; `control` shows the input as a dedicated checkbox or radio that alone toggles the choice.                                                |
| `disabledReason?`   | `Snippet`                                |              | Why the choice is unavailable. It stays visible and is referenced by the input's `aria-describedby`.                                                                                                                         |
| `variant?`          | `CardVariant`                            | `'outlined'` | Surface treatment of the inner card, exposed as its `data-variant`.                                                                                                                                                          |
| `size?`             | `CardSize`                               | `'medium'`   | Padding scale of the inner card, exposed as its `data-size`.                                                                                                                                                                 |
| `aria-describedby?` | `string`                                 |              | Extra description ids, merged with the generated one for `disabledReason`.                                                                                                                                                   |
| `onchange?`         | `(event: OptionCardChangeEvent) => void` |              | Called with the native change event after the bindable state has been updated. Not called when another radio of the same name unchecks this card; `selected` still updates.                                                  |
| `selected?`         | `never`                                  |              | Not available with `defaultSelected`; use one or the other.                                                                                                                                                                  |
| `defaultSelected?`  | `boolean`                                | `false`      | Initial selected state, restored by a native form reset.                                                                                                                                                                     |

Also takes every member of `OptionCardBaseProps`.

## Examples

### Radio set

```svelte
<script>
	import { OptionCard } from '@tosic/uikit-svelte/option-card';
</script>

<fieldset class="set">
	<legend>Billing plan</legend>
	<OptionCard type="radio" name="plan" value="monthly">
		{#snippet label()}Monthly plan{/snippet}
		{#snippet header()}<h3>Monthly plan</h3>{/snippet}
		{#snippet body()}$12 a month, cancel any time.{/snippet}
	</OptionCard>
	<OptionCard type="radio" name="plan" value="annual" defaultSelected>
		{#snippet label()}Annual plan{/snippet}
		{#snippet header()}<h3>Annual plan</h3>{/snippet}
		{#snippet body()}$120 a year, two months free.{/snippet}
		{#snippet actions()}<a href="#compare">Compare plans</a>{/snippet}
	</OptionCard>
</fieldset>
```

### Checkbox with a dedicated control

```svelte
<script>
	import { OptionCard } from '@tosic/uikit-svelte/option-card';
</script>

<div class="frame">
	<OptionCard type="checkbox" name="extras" value="insurance" selectionTarget="control">
		{#snippet label()}Travel insurance{/snippet}
		{#snippet header()}<h3>Travel insurance</h3>{/snippet}
		{#snippet body()}Covers cancellations and lost luggage.{/snippet}
		{#snippet actions()}<button type="button">Read the terms</button>{/snippet}
	</OptionCard>
</div>
```

### Bound

```svelte
<script lang="ts">
	import { OptionCard } from '@tosic/uikit-svelte/option-card';

	let newsletter = $state(true);
</script>

<div class="frame">
	<OptionCard type="checkbox" name="newsletter" bind:selected={newsletter}>
		{#snippet label()}Weekly newsletter{/snippet}
		{#snippet header()}<h3>Weekly newsletter</h3>{/snippet}
		{#snippet body()}A short digest every Monday.{/snippet}
	</OptionCard>
	<p>selected: {newsletter}</p>
</div>
```

### Disabled with a reason

```svelte
<script>
	import { OptionCard } from '@tosic/uikit-svelte/option-card';
</script>

<div class="frame">
	<OptionCard type="radio" name="tier" value="enterprise" disabled>
		{#snippet label()}Enterprise plan{/snippet}
		{#snippet header()}<h3>Enterprise plan</h3>{/snippet}
		{#snippet body()}Single sign-on and audit logs.{/snippet}
		{#snippet disabledReason()}Contact sales to enable this plan.{/snippet}
	</OptionCard>
</div>
```
