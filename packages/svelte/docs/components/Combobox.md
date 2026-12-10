# Combobox

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/combobox`, `@tosic/uikit-svelte`.

## API

### Combobox

A combobox: a floating listbox of `options` opened from a `<button role="combobox">` showing the
selected option's label (select-only), or from an `<input role="combobox">` that filters them as
the user types (`editable`); `multiple` selects several values. Use it where a native Select
cannot do the job, such as a popup you style yourself or rich option content; otherwise prefer
Select. The `option` snippet replaces an option's content. It renders inside the
`role="option"` element, so it must not contain interactive content.

Use `value` with `bind:value` for observed selection, or `defaultValue` for a combobox that keeps
its own; the two are mutually exclusive. `onvaluechange` receives the new and previous value, the
chosen option (with its `data`) and whether the pointer or the keyboard chose it. It is not
called for a parent's `value` or a form reset. A `value` that is not in `options` shows the
placeholder and is still submitted, so it can arrive before its options do.

Focus stays on the button; the active option is announced through `aria-activedescendant`.
Closed, ArrowDown, ArrowUp, Enter and Space open the listbox on the selected option, Home and End
on the first and last, and typing on the next match after the selected option. Open, the
arrows, Home, End, PageUp and PageDown move the active option without wrapping and skip
disabled ones; typing jumps to the next label or keyword match; Enter, Space, Alt+ArrowUp and
Tab select the active option and close; Escape, a press outside or leaving the button closes
without selecting.

With `editable` the text field filters the options on their label and `keywords` (or on your
`filter`) while the user types, and typing opens the listbox. Focus stays in the field. ArrowDown
opens and moves, Alt+ArrowDown opens without moving, Enter selects the active option, the first
Escape closes and a second clears the field and the value (`onclear` reports it, `onvaluechange` does not), and Home, End and the other editing keys stay in the text. ArrowUp opens on
the selected option, or the last one. Tab commits an option the arrow keys moved to; Tab or blur
commit the option whose label the text matches exactly (ignoring case and surrounding spaces)
and revert any other text to the selected label. The first match, active as the user types, is
chosen by Enter only. With `allowCustomValue` the typed text is the value instead, committed on
Enter, Tab or blur (`oncustomchange` reports `source: 'custom'` and no `option`), and the value
is then any string; picking an option still selects its `value`, and text that equals an
option's label exactly commits that option's value, reported with its `option`. A listbox with
nothing to show stays closed, whatever `open` requests. Input method composition is left alone:
the filter and Enter wait for it to end. The native input attributes, `id` included, go to the
input.

With `multiple`, `value` and `defaultValue` are arrays in the order the values were selected,
and the listbox (`aria-multiselectable`) stays open while Enter, Space or a press adds or removes
the active option. Tab, Alt+ArrowUp, Escape or leaving the field close it and change no value,
even after the arrow keys or on text that matches a label exactly. The selected values
show in a list before the field, as their labels or through the `selected` snippet, and a button
also shows their labels as its value, which a theme may hide visually. With `removable` each
value gets a remove button named by `removeLabel`, and Backspace in an empty text field removes
the last value. `editable` adds a search: choosing an option empties the text, and Escape never
clears the values. `onvaluechange` receives the new and previous arrays, the option added or
removed, and whether it was added (`selected`).

Name it like a native control: a `<label for>` matching `id` (a Field's `control` props do
this), `aria-labelledby` or `aria-label`. The listbox takes the same name.

A visually hidden input carries the value for the form, one per value with `multiple`: `name`,
`form`, `required` (at least one value with `multiple`) and `disabled` apply to them. They fire
bubbling `input` and `change` events after the user's change, and a native form reset restores
the value the combobox had when it mounted and updates `value`. When the form blocks an empty
required combobox, focus goes to the button or text field.

The consumer's `class` goes to the root element; every other attribute, and `id`, goes to the
button, or to the input when `editable`. Its `onclick`, `onkeydown` and `onblur` run first, and
so does its `oninput` when `editable`; preventing the default of a click or key press skips the
combobox's own handling. Without `editable`, `oninput` is spread onto the button, which has no
text to input.

Structural CSS only: the hidden inputs, the listbox's own scrolling and a user agent focus
outline on the active option. A theme styles `[data-ui-combobox]` with `data-open`,
`data-disabled` and `data-multiple`; its trigger and value (`data-placeholder`), or
`[data-ui-combobox-text]` when `editable`; with `multiple`, the `[data-ui-combobox-selected]`
list of `[data-ui-combobox-tag]` values (`data-disabled`) and their `[data-ui-combobox-remove]`
buttons; the listbox (`[data-ui-combobox-listbox]`, a native popover rendered right after the
field; the floating layer adds `data-kind="listbox"` and `data-placement`, and `:popover-open`
matches it while shown); and each `[data-ui-combobox-option]` with `data-active`,
`data-selected` and `data-disabled`.

**Example**

```svelte
<label for="currency">Currency</label>
<Combobox id="currency" name="currency" placeholder="Choose" {options} bind:value>
	{#snippet option(currency, state)}
		{currency.label} <small>{currency.data?.code}</small>
		{#if state.selected}<span aria-hidden="true">✓</span>{/if}
	{/snippet}
</Combobox>
```

**Props:** `ComboboxProps`

### ComboboxProps<Value extends string = string, Data = unknown>

Props of `Combobox`: select-only, `editable`, or `multiple` with or without `editable`.
`value` or `defaultValue`, never both.

```ts
type ComboboxProps<Value extends string = string, Data = unknown> =
	| ComboboxSelectOnlyProps<Value, Data>
	| ComboboxEditableProps<Value, Data>
	| ComboboxMultipleProps<Value, Data>;
```

### ComboboxSelectOnlyProps<Value extends string = string, Data = unknown>

Select-only `Combobox` props: a `<button role="combobox">` that opens a listbox of the
options and selects one value.

| Member              | Type                                                              | Default | Description                                                                                       |
| ------------------- | ----------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `editable?`         | `false`                                                           |         | Not set: a select-only combobox is a button. Set it to `true` for a text field.                   |
| `filter?`           | `never`                                                           |         | Not available without `editable`: there is no text to filter by.                                  |
| `allowCustomValue?` | `never`                                                           |         | Not available without `editable`: there is no text to commit.                                     |
| `oncustomchange?`   | `never`                                                           |         | Not available without `allowCustomValue`.                                                         |
| `onclear?`          | `never`                                                           |         | Not available without `editable`: a button never clears its value.                                |
| `onvaluechange?`    | `(change: ComboboxChange<NoInfer<Value>, NoInfer<Data>>) => void` |         | Called after the user chose a different option. Not called by a form reset or a parent's `value`. |

Also takes every member of `ComboboxTriggerAttributes` and every member of `ComboboxBaseProps<Value, Data>` and every member of `ComboboxSingle`.

Takes exactly one of `ComboboxControlledValue<NoInfer<Value>>` or `ComboboxDefaultValue<NoInfer<Value>>`.

### ComboboxTriggerAttributes

Native `<button>` attributes of the select-only trigger, minus those the combobox owns.

Also takes every `HTMLButtonAttributes` member except `children`, `type`, `role`, `value`, `name`, `form`, `disabled`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-haspopup`, `aria-required`.

### ComboboxOption<Value extends string = string, Data = unknown>

One option of a `Combobox`.

| Member      | Type                | Default | Description                                                                              |
| ----------- | ------------------- | ------- | ---------------------------------------------------------------------------------------- |
| `value`     | `Value`             |         | Stable, non-empty, unique identity; it is what the combobox's `value` holds and submits. |
| `label`     | `string`            |         | Text of the option, shown in the trigger once selected and matched by typeahead.         |
| `disabled?` | `boolean`           | `false` | Keeps the option visible but stops it from being activated or selected.                  |
| `keywords?` | `readonly string[]` |         | Extra words typeahead and an editable combobox's filter match, such as a currency code.  |
| `data?`     | `Data`              |         | Consumer data, kept for the `option` snippet and `onvaluechange`.                        |

### SelectableItemState

State for items of a selectable collection: the collection state plus whether the item is selected.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |
| `selected` | `boolean` |         | True when the item is part of the current selection.          |

### CollectionItemState

State a collection item snippet receives about the item it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |

### ComboboxSingle

The members that keep a single-value `Combobox` apart from a `multiple` one.

| Member         | Type    | Default | Description                                                            |
| -------------- | ------- | ------- | ---------------------------------------------------------------------- |
| `multiple?`    | `false` |         | Not set: one value. Set it to `true` to select several.                |
| `selected?`    | `never` |         | Not available without `multiple`: one value shows in the field itself. |
| `removable?`   | `never` |         | Not available without `multiple`.                                      |
| `removeLabel?` | `never` |         | Not available without `multiple`.                                      |

### ComboboxControlledValue<Value>

A single selection held in a bindable `value`.

| Member          | Type    | Default | Description                                                                                             |
| --------------- | ------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `value?`        | `Value` |         | Bindable selected value, `undefined` while nothing is selected. Mutually exclusive with `defaultValue`. |
| `defaultValue?` | `never` |         | Not available with `value`; use one or the other.                                                       |

### ComboboxChange<Value extends string = string, Data = unknown>

The change of a single-value `Combobox`, after the user chose a different option.

| Member          | Type                          | Default | Description                           |
| --------------- | ----------------------------- | ------- | ------------------------------------- |
| `value`         | `Value`                       |         | The selected value after the change.  |
| `previousValue` | `Value \| undefined`          |         | The selected value before the change. |
| `option`        | `ComboboxOption<Value, Data>` |         | The option that was chosen.           |
| `source`        | `ComboboxChangeSource`        |         | The interaction that chose it.        |

### ComboboxChangeSource

The interaction that changed a `Combobox`.

```ts
type ComboboxChangeSource = 'pointer' | 'keyboard';
```

### ComboboxDefaultValue<Value>

A single selection the combobox keeps itself, starting from `defaultValue`.

| Member          | Type    | Default | Description                                                |
| --------------- | ------- | ------- | ---------------------------------------------------------- |
| `value?`        | `never` |         | Not available with `defaultValue`; use one or the other.   |
| `defaultValue?` | `Value` |         | Initially selected value, restored by a native form reset. |

### ComboboxBaseProps<Value extends string, Data>

Props every `Combobox` takes, whatever its mode.

| Member         | Type                                                                            | Default | Description                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`      | `readonly ComboboxOption<Value, Data>[]`                                        |         | The options, in order. Their `value`s must be non-empty and unique.                                                                                                                               |
| `option?`      | `Snippet<[ComboboxOption<NoInfer<Value>, NoInfer<Data>>, ComboboxOptionState]>` |         | Renders an option's content in place of its `label`. It renders inside the `role="option"` element, so it must not contain interactive content.                                                   |
| `children?`    | `never`                                                                         |         | Not available: the data source owns the structure.                                                                                                                                                |
| `open?`        | `boolean`                                                                       | `false` | Bindable: whether the listbox is requested open. It is shown only while this is `true` and there are options to show, so a filter that matches nothing keeps it hidden. Ignored while `disabled`. |
| `placeholder?` | `string`                                                                        |         | Text shown while no option is selected: on the button, or as the text field's placeholder.                                                                                                        |
| `name?`        | `string`                                                                        |         | Name the selected value is submitted under; with `multiple`, every value is submitted under it. Without it, nothing is submitted.                                                                 |
| `form?`        | `string`                                                                        |         | Id of a `<form>` the combobox belongs to, when it is outside it.                                                                                                                                  |
| `required?`    | `boolean`                                                                       | `false` | Requires a selection before the form submits: with `multiple`, at least one value.                                                                                                                |
| `disabled?`    | `boolean`                                                                       | `false` | Disables the combobox; its value is not submitted.                                                                                                                                                |

### ComboboxSource<Value extends string, Data>

The data a `Combobox` renders, and how its options can be customized.

| Member      | Type                                                                            | Default | Description                                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `options`   | `readonly ComboboxOption<Value, Data>[]`                                        |         | The options, in order. Their `value`s must be non-empty and unique.                                                                             |
| `option?`   | `Snippet<[ComboboxOption<NoInfer<Value>, NoInfer<Data>>, ComboboxOptionState]>` |         | Renders an option's content in place of its `label`. It renders inside the `role="option"` element, so it must not contain interactive content. |
| `children?` | `never`                                                                         |         | Not available: the data source owns the structure.                                                                                              |

### DataDrivenAuthoring<Source extends object, Templates extends object = object>

Data owns collection structure; optional snippets customize its presentation.

```ts
type DataDrivenAuthoring<Source extends object, Templates extends object = object> = Source &
	Templates & {
		children?: never;
	};
```

### ComboboxOptionState

What a `Combobox`'s `option` snippet receives about the option it renders.

| Member     | Type      | Default | Description                                                   |
| ---------- | --------- | ------- | ------------------------------------------------------------- |
| `active`   | `boolean` |         | True when this is the collection's active (highlighted) item. |
| `disabled` | `boolean` |         | True when the item cannot be activated or selected.           |
| `selected` | `boolean` |         | True when the item is part of the current selection.          |

### ComboboxEditableProps<Value extends string = string, Data = unknown>

Editable `Combobox` props: an `<input role="combobox">` that filters the options. Its
native attributes go to the input. `allowCustomValue` decides whether the value is held to the
options.

Also takes every member of `ComboboxInputAttributes` and every member of `ComboboxBaseProps<Value, Data>` and every member of `ComboboxSingle` and every member of `ComboboxEditableBase<Value, Data>`.

Takes exactly one of `ComboboxEditableStrict<Value, Data>` or `ComboboxEditableCustom<Value, Data>`.

### ComboboxInputAttributes

Native `<input>` attributes of the editable text field, minus those the combobox owns.

Also takes every `HTMLInputAttributes` member except `children`, `type`, `role`, `value`, `defaultValue`, `name`, `form`, `disabled`, `required`, `autocomplete`, `list`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `aria-autocomplete`, `aria-haspopup`, `aria-required`.

### ComboboxEditableBase<Value extends string, Data>

The members every editable `Combobox` takes.

| Member     | Type                                                                                | Default | Description                                                                                                                                                                      |
| ---------- | ----------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `editable` | `true`                                                                              |         | Makes the combobox a text field that filters the options as the user types.                                                                                                      |
| `filter?`  | `(option: ComboboxOption<NoInfer<Value>, NoInfer<Data>>, query: string) => boolean` |         | Decides whether an option stays in the listbox for the text typed so far, in place of the default match on the label and `keywords`. It is only called while the user is typing. |

### ComboboxClear<Value extends string = string, Data = unknown>

What a strict editable `Combobox` reports after the user cleared its value.

| Member           | Type                                       | Default | Description                                                                  |
| ---------------- | ------------------------------------------ | ------- | ---------------------------------------------------------------------------- |
| `previousValue`  | `Value`                                    |         | The value that was cleared.                                                  |
| `previousOption` | `ComboboxOption<Value, Data> \| undefined` |         | The option that was selected, if the value was one of the options.           |
| `source`         | `ComboboxClearSource`                      |         | The interaction that cleared it: the second Escape, which empties the field. |

### ComboboxClearSource

The interaction that cleared a `Combobox`.

```ts
type ComboboxClearSource = 'escape';
```

### ComboboxCustomChange<Value extends string = string, Data = unknown>

The change of an editable `Combobox` with `allowCustomValue`, whose value is any text.

| Member          | Type                                       | Default | Description                                                                                                                 |
| --------------- | ------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `value`         | `string \| undefined`                      |         | The value after the change, `undefined` when it was cleared.                                                                |
| `previousValue` | `string \| undefined`                      |         | The value before the change.                                                                                                |
| `option`        | `ComboboxOption<Value, Data> \| undefined` |         | The option that was chosen, or whose label the typed text matched exactly; `undefined` when the value was typed or cleared. |
| `source`        | `ComboboxCustomSource`                     |         | The interaction: a chosen option, the typed text (`'custom'`) or Escape (`'clear'`).                                        |

### ComboboxCustomSource

What a `Combobox` with `allowCustomValue` reports as the source of a change.

```ts
type ComboboxCustomSource = ComboboxChangeSource | 'custom' | 'clear';
```

### ComboboxEditableStrict<Value extends string, Data>

An editable combobox whose value is always one of the options.

| Member              | Type                                                              | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------- | ----------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `allowCustomValue?` | `false`                                                           | `false` | Text that is not an option reverts to the selected option's label when the field loses focus. Tab or blur commits the option whose label the text matches exactly (ignoring case and surrounding spaces), and Tab commits an option the arrow keys moved to. Set it as a literal (`allowCustomValue` or omitted), not a boolean variable: the props type is a union picked by the literal, and a boolean variable passes the type check as either member without checking the callbacks. |
| `oncustomchange?`   | `never`                                                           |         | Not available without `allowCustomValue`.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `onvaluechange?`    | `(change: ComboboxChange<NoInfer<Value>, NoInfer<Data>>) => void` |         | Called after the user chose a different option, as in a select-only combobox. Not called when the value is cleared with Escape (see `onclear`), or by a form reset or a parent's `value`; use `bind:value` to follow those.                                                                                                                                                                                                                                                              |
| `onclear?`          | `(clear: ComboboxClear<NoInfer<Value>, NoInfer<Data>>) => void`   |         | Called after the user cleared the value with the second Escape, once per clear and only when there was a value. Not called by a form reset or a parent's `value`.                                                                                                                                                                                                                                                                                                                        |

Takes exactly one of `ComboboxControlledValue<NoInfer<Value>>` or `ComboboxDefaultValue<NoInfer<Value>>`.

### ComboboxEditableCustom<Value extends string, Data>

An editable combobox whose value is the text the user typed, unless they chose an option.

| Member             | Type                                                                    | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------ | ----------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `allowCustomValue` | `true`                                                                  |         | Commits the typed text as the value on Enter, Tab or blur; the value is then any string. Text that equals an option's label (ignoring case and surrounding spaces) commits that option's value instead, reported with its `option` and `source: 'custom'`. Set it as a literal (`allowCustomValue`), not a boolean variable: the props type is a union picked by the literal, and a boolean variable passes the type check as either member. |
| `onvaluechange?`   | `never`                                                                 |         | Not available with `allowCustomValue`: its changes can be typed text, so they go to `oncustomchange`. A separate callback keeps `onvaluechange` one type in every mode, which is what lets TypeScript type an inline handler when `editable` is left out.                                                                                                                                                                                    |
| `onclear?`         | `never`                                                                 |         | Not available with `allowCustomValue`: Escape reports `source: 'clear'` to `oncustomchange`.                                                                                                                                                                                                                                                                                                                                                 |
| `oncustomchange?`  | `(change: ComboboxCustomChange<NoInfer<Value>, NoInfer<Data>>) => void` |         | Called after the user chose a different option, typed a value (`source: 'custom'`) or cleared it. Not called by a form reset or a parent's `value`.                                                                                                                                                                                                                                                                                          |

Takes exactly one of `ComboboxControlledValue<string>` or `ComboboxDefaultValue<string>`.

### ComboboxMultipleProps<Value extends string = string, Data = unknown>

`multiple` `Combobox` props: the selected values, shown before a button or, with
`editable`, a text field that filters the options.

Also takes every member of `ComboboxBaseProps<Value, Data>` and every member of `ComboboxMultipleBase<Value, Data>`.

Takes exactly one of `ComboboxControlledValues<NoInfer<Value>>` or `ComboboxDefaultValues<NoInfer<Value>>`.

Takes exactly one of `ComboboxMultipleSelectOnly` or `ComboboxMultipleEditable<Value, Data>`.

### ComboboxMultipleBase<Value extends string, Data>

The members every `multiple` `Combobox` takes.

| Member              | Type                                                                              | Default                                | Description                                                                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `multiple`          | `true`                                                                            |                                        | Selects several values: `value` is an array, and the listbox stays open while the user adds and removes them. Read when the combobox mounts.                                       |
| `selected?`         | `Snippet<[ComboboxOption<NoInfer<Value>, NoInfer<Data>>, ComboboxSelectedState]>` |                                        | Renders a selected value's content in place of its option's `label`. It renders inside the value's element, next to its remove button, so it must not contain interactive content. |
| `removable?`        | `boolean`                                                                         | `false`                                | Gives each selected value a remove button, and lets Backspace in an empty text field remove the last one. Values of disabled options stay.                                         |
| `removeLabel?`      | `(option: ComboboxOption<NoInfer<Value>, NoInfer<Data>>) => string`               | `(option) => 'Remove ' + option.label` | The accessible name of a value's remove button.                                                                                                                                    |
| `allowCustomValue?` | `never`                                                                           |                                        | Not available with `multiple`: every value is one of the options.                                                                                                                  |
| `oncustomchange?`   | `never`                                                                           |                                        | Not available with `multiple`.                                                                                                                                                     |
| `onclear?`          | `never`                                                                           |                                        | Not available with `multiple`: Escape never clears the values.                                                                                                                     |
| `onvaluechange?`    | `(change: ComboboxMultipleChange<NoInfer<Value>, NoInfer<Data>>) => void`         |                                        | Called after the user added or removed a value, with the new array. Not called by a form reset or a parent's `value`.                                                              |

### ComboboxSelectedState

What a `multiple` `Combobox`'s `selected` snippet receives about the value it renders.

| Member      | Type      | Default | Description                                                     |
| ----------- | --------- | ------- | --------------------------------------------------------------- |
| `removable` | `boolean` |         | Whether the value has a remove button next to it.               |
| `disabled`  | `boolean` |         | Whether its option is disabled, so the value cannot be removed. |

### ComboboxMultipleChange<Value extends string = string, Data = unknown>

The change of a `multiple` `Combobox`, after the user added or removed one value.

| Member          | Type                          | Default | Description                                                                           |
| --------------- | ----------------------------- | ------- | ------------------------------------------------------------------------------------- |
| `value`         | `Value[]`                     |         | The selected values after the change, in the order they were selected. A plain array. |
| `previousValue` | `Value[]`                     |         | The selected values before the change. A plain array.                                 |
| `option`        | `ComboboxOption<Value, Data>` |         | The option that was added or removed.                                                 |
| `selected`      | `boolean`                     |         | Whether `option` was added (`true`) or removed (`false`).                             |
| `source`        | `ComboboxChangeSource`        |         | The interaction that added or removed it.                                             |

### ComboboxControlledValues<Value>

Several selected values held in a bindable `value`.

| Member          | Type               | Default | Description                                                                                                                 |
| --------------- | ------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `value?`        | `readonly Value[]` |         | Bindable selected values, in the order they were selected; `undefined` is no value. Mutually exclusive with `defaultValue`. |
| `defaultValue?` | `never`            |         | Not available with `value`; use one or the other.                                                                           |

### ComboboxDefaultValues<Value>

Several selected values the combobox keeps itself, starting from `defaultValue`.

| Member          | Type               | Default | Description                                                 |
| --------------- | ------------------ | ------- | ----------------------------------------------------------- |
| `value?`        | `never`            |         | Not available with `defaultValue`; use one or the other.    |
| `defaultValue?` | `readonly Value[]` |         | Initially selected values, restored by a native form reset. |

### ComboboxMultipleSelectOnly

A `multiple` combobox opened from a button.

| Member      | Type    | Default | Description                                                                       |
| ----------- | ------- | ------- | --------------------------------------------------------------------------------- |
| `editable?` | `false` |         | Not set: the listbox opens from a button. Set it to `true` to search the options. |
| `filter?`   | `never` |         | Not available without `editable`: there is no text to filter by.                  |

Also takes every member of `ComboboxTriggerAttributes`.

### ComboboxMultipleEditable<Value extends string, Data>

A `multiple` combobox whose text field searches the options.

| Member     | Type                                                                                | Default | Description                                                                                                                                                                      |
| ---------- | ----------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `editable` | `true`                                                                              |         | Makes the combobox a text field that filters the options as the user types.                                                                                                      |
| `filter?`  | `(option: ComboboxOption<NoInfer<Value>, NoInfer<Data>>, query: string) => boolean` |         | Decides whether an option stays in the listbox for the text typed so far, in place of the default match on the label and `keywords`. It is only called while the user is typing. |

Also takes every member of `ComboboxInputAttributes`.

## Examples

### Bound

```svelte
<script module lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<script lang="ts">
	let currency = $state<string | undefined>('eur');
</script>

<div class="width">
	<label for="bound-currency">Currency</label>
	<Combobox
		id="bound-currency"
		name="currency"
		placeholder="Choose a currency"
		options={currencies}
		bind:value={currency}
	/>
	<p>value: {currency ?? 'none'}</p>
</div>
```

### Option snippet

```svelte
<script lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<div class="width">
	<label for="templated-currency">Currency</label>
	<Combobox id="templated-currency" options={currencies} defaultValue="sek">
		{#snippet option(entry, state)}
			<span class="grow">{entry.label}</span>
			<small>{entry.data?.code} · {entry.data?.rate}</small>
			<span aria-hidden="true" class="check">{state.selected ? '✓' : ''}</span>
		{/snippet}
	</Combobox>
</div>
```

### Change callback

```svelte
<script module lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<script lang="ts">
	let events = $state<string[]>([]);
</script>

<div class="width">
	<label for="callback-currency">Currency</label>
	<Combobox
		id="callback-currency"
		placeholder="Choose a currency"
		options={currencies}
		onvaluechange={({ value, previousValue, option, source }) =>
			(events = [
				`${source}: ${previousValue ?? 'none'} -> ${value} (${option.data?.code})`,
				...events
			])}
	/>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Required in a form

```svelte
<script module lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<script lang="ts">
	let submitted = $state('');
</script>

<form
	class="width"
	onsubmit={(event) => {
		event.preventDefault();
		submitted = new FormData(event.currentTarget).get('currency')?.toString() ?? '';
	}}
>
	<label for="required-currency">Currency</label>
	<Combobox
		id="required-currency"
		name="currency"
		placeholder="Choose a currency"
		options={currencies}
		required
	/>
	<div class="row">
		<button type="submit">Submit</button>
		<button type="reset">Reset</button>
	</div>
	<p>submitted: {submitted || 'nothing yet'}</p>
</form>
```

### Editable

```svelte
<script module lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<script lang="ts">
	let editableCurrency = $state<string | undefined>('eur');
</script>

<div class="width">
	<label for="editable-currency">Currency</label>
	<Combobox
		id="editable-currency"
		name="currency"
		editable
		placeholder="Type a currency or code"
		options={currencies}
		bind:value={editableCurrency}
	/>
	<p>value: {editableCurrency ?? 'none'}</p>
</div>
```

### Custom value

```svelte
<script module lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<script lang="ts">
	let custom = $state<string | undefined>();
	let customEvents = $state<string[]>([]);
</script>

<div class="width">
	<label for="custom-currency">Currency</label>
	<Combobox
		id="custom-currency"
		editable
		allowCustomValue
		placeholder="Type or pick a currency"
		options={currencies}
		bind:value={custom}
		oncustomchange={({ value, option, source }) =>
			(customEvents = [
				`${source}: ${value ?? 'none'} (${option?.label ?? 'typed'})`,
				...customEvents
			])}
	/>
	<p>value: {custom ?? 'none'}</p>
	<ul>
		{#each customEvents as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Custom filter

```svelte
<script lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const countries = Array.from({ length: 60 }, (_, index) => ({
		value: `country-${index + 1}`,
		label: `Country ${index + 1}`
	}));
</script>

<div class="width">
	<label for="filtered-country">Country</label>
	<Combobox
		id="filtered-country"
		editable
		placeholder="Type the start of a name"
		options={countries}
		filter={(entry, query) => entry.label.toLowerCase().startsWith(query.trim().toLowerCase())}
	/>
</div>
```

### Multiple

```svelte
<script module lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<script lang="ts">
	let picked = $state<string[]>(['eur', 'usd']);
	let multipleEvents = $state<string[]>([]);
</script>

<div class="width">
	<label for="multiple-currencies">Currencies</label>
	<Combobox
		id="multiple-currencies"
		name="currencies"
		multiple
		placeholder="Choose currencies"
		options={currencies}
		bind:value={picked}
		onvaluechange={({ option, selected, source }) =>
			(multipleEvents = [
				`${source}: ${selected ? 'added' : 'removed'} ${option.label}`,
				...multipleEvents
			])}
	/>
	<p>value: {picked.join(', ') || 'none'}</p>
	<ul>
		{#each multipleEvents as event, index (index)}<li>{event}</li>{/each}
	</ul>
</div>
```

### Multiple searchable

```svelte
<script lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const countries = Array.from({ length: 60 }, (_, index) => ({
		value: `country-${index + 1}`,
		label: `Country ${index + 1}`
	}));
</script>

<div class="width">
	<label for="searchable-countries">Countries</label>
	<Combobox
		id="searchable-countries"
		name="countries"
		multiple
		editable
		removable
		placeholder="Search countries"
		options={countries}
		defaultValue={['country-3', 'country-14']}
	/>
</div>
```

### Removable values

```svelte
<script lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<div class="width">
	<label for="removable-currencies">Currencies</label>
	<Combobox
		id="removable-currencies"
		multiple
		removable
		placeholder="Choose currencies"
		options={currencies}
		defaultValue={['sek', 'nzd', 'gbp']}
		removeLabel={(entry) => `Remove ${entry.data?.code ?? entry.label}`}
	>
		{#snippet selected(entry)}
			<abbr title={entry.label}>{entry.data?.code}</abbr>
		{/snippet}
	</Combobox>
</div>
```

### Many options

```svelte
<script lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const countries = Array.from({ length: 60 }, (_, index) => ({
		value: `country-${index + 1}`,
		label: `Country ${index + 1}`
	}));
</script>

<div class="width">
	<label for="many-countries">Country</label>
	<Combobox
		id="many-countries"
		placeholder="Choose a country"
		options={countries}
		defaultValue="country-42"
	/>
</div>
```

### Disabled

```svelte
<script lang="ts">
	import { Combobox } from '@tosic/uikit-svelte/combobox';

	const currencies = [
		{ value: 'sek', label: 'Swedish krona', keywords: ['SEK'], data: { code: 'SEK', rate: 1 } },
		{ value: 'eur', label: 'Euro', keywords: ['EUR'], data: { code: 'EUR', rate: 11.5 } },
		{ value: 'usd', label: 'US dollar', keywords: ['USD'], data: { code: 'USD', rate: 10.4 } },
		{
			value: 'nzd',
			label: 'New Zealand dollar',
			keywords: ['NZD'],
			data: { code: 'NZD', rate: 6.2 }
		},
		{ value: 'gbp', label: 'Pound', disabled: true, data: { code: 'GBP', rate: 13.3 } }
	];
</script>

<div class="width">
	<label for="disabled-currency">Currency</label>
	<Combobox id="disabled-currency" options={currencies} defaultValue="sek" disabled />
</div>
```
