<!--
	@component
	A combobox: a floating listbox of `options` opened from a `<button role="combobox">` showing the
	selected option's label (select-only), or from an `<input role="combobox">` that filters them as
	the user types (`editable`). Use it where a native Select cannot do the job, such as a popup you
	style yourself or rich option content; otherwise prefer Select. The `option` snippet
	replaces an option's content. It renders inside the `role="option"` element, so it must not
	contain interactive content.

	Use `value` with `bind:value` for observed selection, or `defaultValue` for a combobox that keeps
	its own; the two are mutually exclusive. `onvaluechange` receives the new and previous value, the
	chosen option (with its `data`) and whether the pointer or the keyboard chose it. It is not
	called for a parent's `value` or a form reset. A `value` that is not in `options` shows the
	placeholder and is still submitted, so it can arrive before its options do.

	Focus stays on the button; the active option is announced through `aria-activedescendant`.
	Closed, ArrowDown, ArrowUp, Enter and Space open the listbox on the selected option, Home and End
	on the first and last, and typing on the next match after the selected option. Open, the arrows, Home, End, PageUp and
	PageDown move the active option without wrapping and skip disabled ones; typing jumps to the
	next label or keyword match; Enter, Space, Alt+ArrowUp and Tab select the active option and
	close; Escape, a press outside or leaving the button closes without selecting.

	With `editable` the text field filters the options on their label and `keywords` (or on your
	`filter`) while the user types, and typing opens the listbox. Focus stays in the field. ArrowDown
	opens and moves, Alt+ArrowDown opens without moving, Enter selects the active option, the first
	Escape closes and a second clears the field and the value silently, and Home, End and the other editing keys stay in the text. ArrowUp opens on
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

	Name it like a native control: a `<label for>` matching `id` (a Field's `control` props do
	this), `aria-labelledby` or `aria-label`. The listbox takes the same name.

	A visually hidden input carries the value for the form: `name`, `form`, `required` and
	`disabled` apply to it. It fires bubbling `input` and `change` events after the user's change,
	and a native form reset restores the value the combobox had when it mounted and updates
	`value`. When the form blocks an empty required combobox, focus goes to the button or text field.

	The consumer's `class` goes to the root element; every other attribute, and `id`, goes to the
	button, or to the input when `editable`. Its `onclick`, `onkeydown` and `onblur` run first, and
	so does its `oninput` when `editable`; preventing the default of a click or key press skips the
	combobox's own handling. Without `editable`, `oninput` is spread onto the button, which has no
	text to input.

	Structural CSS only: the hidden input, the listbox's own scrolling and a user agent focus
	outline on the active option. A theme styles `[data-ui-combobox]` with `data-open` and
	`data-disabled`, its trigger and value (`data-placeholder`) or `[data-ui-combobox-text]` when
	`editable`, the listbox (`[data-ui-combobox-listbox]`, a native popover rendered right after the
	field; the floating layer adds `data-kind="listbox"` and `data-placement`, and `:popover-open`
	matches it while shown)
	and each `[data-ui-combobox-option]` with `data-active`, `data-selected` and `data-disabled`.

	@example
	```svelte
	<label for="currency">Currency</label>
	<Combobox id="currency" name="currency" placeholder="Choose" {options} bind:value>
		{#snippet option(currency, state)}
			{currency.label} <small>{currency.data?.code}</small>
			{#if state.selected}<span aria-hidden="true">✓</span>{/if}
		{/snippet}
	</Combobox>
	```
-->
<script lang="ts" generics="Value extends string = string, Data = unknown">
	import './combobox.css';
	import { untrack, type Snippet } from 'svelte';
	import type { HTMLButtonAttributes, HTMLInputAttributes } from 'svelte/elements';
	import { onFormReset } from '../../utils/form-reset.js';
	import ComboboxListbox from './ComboboxListbox.svelte';
	import { ComboboxCore } from './core.svelte.js';
	import { EditableText } from './editable.svelte.js';
	import { SelectOnlyTrigger } from './select-only.svelte.js';
	import { SingleSelection } from './single.svelte.js';
	import type {
		ComboboxChange,
		ComboboxCustomChange,
		ComboboxOption,
		ComboboxOptionState,
		ComboboxProps
	} from './types.js';

	type Option = ComboboxOption<Value, Data>;

	const uid = $props.id();

	let {
		options,
		option,
		defaultValue,
		value = $bindable(),
		open = $bindable(),
		placeholder,
		name,
		form,
		required = false,
		disabled = false,
		editable = false,
		filter,
		allowCustomValue = false,
		onvaluechange,
		oncustomchange,
		class: className,
		onclick,
		onkeydown,
		onblur,
		oninput,
		oncompositionend,
		...rest
	}: ComboboxProps<Value, Data> = $props();

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while nothing is selected.
	const initialValue = untrack(() => defaultValue);
	if (initialValue !== undefined) value = initialValue;
	const resetValue = untrack(() => value);

	// This component is the glue between the modes: the core, a selection and a trigger behaviour.
	const core: ComboboxCore<Option> = new ComboboxCore<Option>({
		id: `ui-combobox-${uid}-listbox`,
		options: () => options,
		filter: () => text.filter(),
		isSelected: (candidate) => selection.isSelected(candidate),
		open: () => open,
		setOpen: (next) => (open = next),
		disabled: () => disabled,
		placeOnOpen: () => !editable
	});
	const selection: SingleSelection<Option> = new SingleSelection<Option>({
		core,
		options: () => options,
		value: () => value,
		setValue: (next) => (value = next as Value | undefined),
		custom: () => allowCustomValue,
		revert: () => text.revert(),
		onvaluechange: () => onvaluechange as ((change: ComboboxChange) => void) | undefined,
		oncustomchange: () => oncustomchange as ((change: ComboboxCustomChange) => void) | undefined
	});
	const text: EditableText<Option> = new EditableText<Option>({
		core,
		selection,
		options: () => options,
		filter: () => filter as ((entry: Option, query: string) => boolean) | undefined,
		custom: () => allowCustomValue,
		disabled: () => disabled,
		handlers: () => ({ onclick, oninput, onkeydown, onblur, oncompositionend })
	});
	const trigger = new SelectOnlyTrigger<Option>({
		core,
		selection,
		disabled: () => disabled,
		handlers: () =>
			({ onclick, onkeydown, onblur }) as Pick<
				HTMLButtonAttributes,
				'onclick' | 'onkeydown' | 'onblur'
			>
	});

	core.connect();

	// Options that arrive or leave while the user types can drop the active first match.
	$effect.pre(() => {
		if (
			editable &&
			!allowCustomValue &&
			text.editing &&
			core.expanded &&
			core.listbox.activeIndex < 0
		)
			untrack(() => core.listbox.first());
	});

	const syncReset = onFormReset<HTMLInputElement>((input) => {
		text.revert();
		value = (input.value || undefined) as Value | undefined;
	});
</script>

<svelte:document
	onpointerdown={(event) => core.pressOutside(event)}
	onmousedown={(event) => core.pressLabel(event)}
/>

<div
	class={className}
	data-ui-combobox
	data-open={core.expanded || undefined}
	data-disabled={disabled || undefined}
>
	{#if editable}
		<input
			{...rest as HTMLInputAttributes}
			type="text"
			role="combobox"
			autocomplete="off"
			aria-autocomplete="list"
			aria-expanded={core.expanded}
			aria-controls={core.listbox.id}
			aria-activedescendant={core.expanded ? core.listbox.activeId : undefined}
			aria-required={required || undefined}
			{placeholder}
			{disabled}
			{form}
			value={text.text}
			data-ui-combobox-text
			onclick={(event) => text.click(event)}
			oninput={(event) => text.input(event)}
			oncompositionend={(event) => text.compositionend(event)}
			onkeydown={(event) => text.keydown(event)}
			onblur={(event) => text.blur(event)}
			{@attach core.captureTrigger}
		/>
	{:else}
		<button
			{...rest as HTMLButtonAttributes}
			oninput={oninput as HTMLButtonAttributes['oninput']}
			oncompositionend={oncompositionend as HTMLButtonAttributes['oncompositionend']}
			type="button"
			role="combobox"
			aria-expanded={core.expanded}
			aria-controls={core.listbox.id}
			aria-activedescendant={core.expanded ? core.listbox.activeId : undefined}
			aria-required={required || undefined}
			{disabled}
			data-ui-combobox-trigger
			onclick={(event) => trigger.click(event)}
			onkeydown={(event) => trigger.keydown(event)}
			onblur={(event) => trigger.blur(event)}
			{@attach core.captureTrigger}
		>
			<span data-ui-combobox-value data-placeholder={!selection.selected || undefined}>
				{selection.selected?.label ?? placeholder ?? ''}
			</span>
		</button>
	{/if}
	<ComboboxListbox
		{core}
		content={option as Snippet<[Option, ComboboxOptionState]> | undefined}
		labelledby={rest['aria-labelledby']}
		label={rest['aria-label']}
		onselect={(entry) => selection.pick(entry, 'pointer')}
	/>
	<input
		data-ui-combobox-input
		tabindex="-1"
		aria-hidden="true"
		autocomplete="off"
		{name}
		{form}
		{required}
		{disabled}
		value={value ?? ''}
		defaultValue={resetValue ?? ''}
		onfocus={() => core.trigger?.focus()}
		{@attach core.captureCarrier}
		{@attach syncReset}
	/>
</div>
