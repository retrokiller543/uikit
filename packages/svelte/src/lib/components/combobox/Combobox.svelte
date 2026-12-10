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
	import { onDestroy, tick, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { HTMLButtonAttributes, HTMLInputAttributes } from 'svelte/elements';
	import { floatingLayer } from '../../floating/index.js';
	import { onFormReset } from '../../utils/form-reset.js';
	import ComboboxListbox from './ComboboxListbox.svelte';
	import { EditableText } from './editable.svelte.js';
	import { ListboxModel } from './listbox.svelte.js';
	import type {
		ComboboxCustomSource,
		ComboboxChangeSource,
		ComboboxOption,
		ComboboxProps
	} from './types.js';

	const uid = $props.id();
	const listboxId = `ui-combobox-${uid}-listbox`;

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

	// The select-only trigger's own handlers; an editable field's go through `EditableText`.
	const button = $derived({ onclick, onkeydown, onblur, oninput, oncompositionend } as Pick<
		HTMLButtonAttributes,
		'onclick' | 'onkeydown' | 'onblur' | 'oninput' | 'oncompositionend'
	>);

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while nothing is selected.
	const initialValue = untrack(() => defaultValue);
	if (initialValue !== undefined) value = initialValue;
	const resetValue = untrack(() => value);

	const selectedOption = $derived(options.find((entry) => entry.value === value));
	const committedText = $derived(selectedOption?.label ?? (allowCustomValue ? (value ?? '') : ''));
	const listbox: ListboxModel<ComboboxOption<Value, Data>> = new ListboxModel<
		ComboboxOption<Value, Data>
	>({
		id: listboxId,
		options: () => options,
		filter: () => text.filter(),
		isSelected: (candidate) => candidate === value
	});
	const text: EditableText<ComboboxOption<Value, Data>> = new EditableText({
		listbox,
		options: () => options,
		committedText: () => committedText,
		filter: () =>
			filter as ((entry: ComboboxOption<Value, Data>, query: string) => boolean) | undefined,
		custom: () => allowCustomValue,
		disabled: () => disabled,
		expanded: () => expanded,
		requested: () => Boolean(open),
		handlers: () => ({ onclick, oninput, onkeydown, onblur, oncompositionend }),
		setOpen: (next) => (open = next),
		show,
		commit,
		change,
		reveal
	});
	// Nothing to show is not an expanded popup, whatever `open` says.
	const expanded = $derived(Boolean(open) && !disabled && listbox.options.length > 0);
	let trigger = $state<HTMLButtonElement | HTMLInputElement>();
	let hidden: HTMLInputElement | undefined;
	let listboxElement: HTMLElement | undefined;
	let listboxName = $state<string>();
	let placed = false;

	onDestroy(() => listbox.destroy());

	function reveal(): void {
		void tick().then(() => {
			const activeId = listbox.activeId;
			if (activeId)
				trigger?.ownerDocument.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
		});
	}

	function show(place: () => void): void {
		place();
		placed = true;
		open = true;
		reveal();
	}

	function change(
		next: string | undefined,
		entry: ComboboxOption<Value, Data> | undefined,
		source: ComboboxCustomSource
	): void {
		const previousValue = value;
		if (next === previousValue) return;

		value = next as typeof value;
		// An Enter that submits the form reads the input before the next render.
		if (hidden) hidden.value = next ?? '';
		if (allowCustomValue) oncustomchange?.({ value: next, previousValue, option: entry, source });
		// A select-only or strict combobox only reports the options the user chose.
		else if (entry)
			onvaluechange?.({
				value: entry.value,
				previousValue: previousValue as Value | undefined,
				option: entry,
				source: source as ComboboxChangeSource
			});
		void tick().then(() => {
			hidden?.dispatchEvent(new Event('input', { bubbles: true }));
			hidden?.dispatchEvent(new Event('change', { bubbles: true }));
		});
	}

	function commit(entry: ComboboxOption<Value, Data>, source: 'pointer' | 'keyboard'): void {
		if (entry.disabled) return;
		open = false;
		text.revert();
		change(entry.value, entry, source);
	}

	function commitActive(): void {
		const active = listbox.active;
		if (active) commit(active, 'keyboard');
		else open = false;
	}

	function handleClick(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
		button.onclick?.(event);
		if (event.defaultPrevented || disabled) return;
		if (expanded) open = false;
		else {
			// Safari does not focus a clicked button.
			event.currentTarget.focus();
			show(() => listbox.selectedOrFirst());
		}
	}

	function handleKeydown(
		event: KeyboardEvent & { currentTarget: EventTarget & HTMLButtonElement }
	) {
		button.onkeydown?.(event);
		if (event.defaultPrevented || disabled) return;

		const { key, altKey, ctrlKey, metaKey } = event;
		const printable = key.length === 1 && !altKey && !ctrlKey && !metaKey;

		if (!expanded) {
			if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key))
				show(() => listbox.selectedOrFirst());
			else if (key === 'Home') show(() => listbox.first());
			else if (key === 'End') show(() => listbox.last());
			else if (printable) {
				show(() => {
					listbox.selectedOrFirst();
					listbox.typeahead(key);
				});
			} else return;
			event.preventDefault();
			return;
		}

		if (key === 'Tab') return commitActive();
		if (altKey && key === 'ArrowUp') commitActive();
		else if (key === 'ArrowDown') listbox.move(1);
		else if (key === 'ArrowUp') listbox.move(-1);
		else if (key === 'PageDown') listbox.move(10);
		else if (key === 'PageUp') listbox.move(-10);
		else if (key === 'Home') listbox.first();
		else if (key === 'End') listbox.last();
		else if (key === 'Escape') open = false;
		else if (key === ' ' && listbox.searching) listbox.typeahead(key);
		else if (key === 'Enter' || key === ' ') commitActive();
		else if (printable) listbox.typeahead(key);
		else return;
		event.preventDefault();
		reveal();
	}

	function handleBlur(event: FocusEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
		button.onblur?.(event);
		open = false;
	}

	function inLabel(target: EventTarget | null): boolean {
		return target instanceof Node && [...(trigger?.labels ?? [])].some((l) => l.contains(target));
	}

	// A label forwards its click to the trigger, which toggles the listbox itself. Pressing it must
	// neither count as outside nor take focus away, or the forwarded click would reopen it.
	function handleLabelPress(event: MouseEvent): void {
		if (expanded && inLabel(event.target)) event.preventDefault();
	}

	function handleOutsidePress(event: PointerEvent): void {
		if (!expanded || !(event.target instanceof Node)) return;
		if (trigger?.contains(event.target) || listboxElement?.contains(event.target)) return;
		if (!inLabel(event.target)) open = false;
	}

	// A `<label for>` names the button only, so the listbox copies its text.
	function labelText(element: HTMLButtonElement | HTMLInputElement): string | undefined {
		const labels = [...(element.labels ?? [])].map((label) => label.textContent?.trim());

		return labels.filter(Boolean).join(' ') || undefined;
	}

	const captureTrigger: Attachment<HTMLButtonElement | HTMLInputElement> = (element) => {
		trigger = element;
	};

	const listboxLabel = $derived(
		rest['aria-labelledby'] ? undefined : (rest['aria-label'] ?? listboxName)
	);

	// Runs for every way the listbox opens, a bound `open` included: names it from the label as it
	// is now and, when `show()` did not, places the active option the same way.
	$effect.pre(() => {
		if (!expanded) {
			placed = false;
			return;
		}
		untrack(() => {
			if (!placed && !editable) listbox.selectedOrFirst();
			placed = true;
			listboxName = trigger && labelText(trigger);
		});
	});

	// Options that arrive or leave while the user types can drop the active first match.
	$effect.pre(() => {
		if (editable && !allowCustomValue && text.editing && expanded && listbox.activeIndex < 0)
			untrack(() => listbox.first());
	});

	$effect(() => {
		if (disabled && open) open = false;
	});

	const captureHidden: Attachment<HTMLInputElement> = (element) => {
		hidden = element;
	};

	const syncReset = onFormReset<HTMLInputElement>((element) => {
		text.revert();
		value = (element.value || undefined) as typeof value;
	});
</script>

<svelte:document onpointerdown={handleOutsidePress} onmousedown={handleLabelPress} />

<div
	class={className}
	data-ui-combobox
	data-open={expanded || undefined}
	data-disabled={disabled || undefined}
>
	{#if editable}
		<input
			{...rest as HTMLInputAttributes}
			type="text"
			role="combobox"
			autocomplete="off"
			aria-autocomplete="list"
			aria-expanded={expanded}
			aria-controls={listboxId}
			aria-activedescendant={expanded ? listbox.activeId : undefined}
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
			{@attach captureTrigger}
		/>
	{:else}
		<button
			{...rest as HTMLButtonAttributes}
			oninput={button.oninput}
			oncompositionend={button.oncompositionend}
			type="button"
			role="combobox"
			aria-expanded={expanded}
			aria-controls={listboxId}
			aria-activedescendant={expanded ? listbox.activeId : undefined}
			aria-required={required || undefined}
			{disabled}
			data-ui-combobox-trigger
			onclick={handleClick}
			onkeydown={handleKeydown}
			onblur={handleBlur}
			{@attach captureTrigger}
		>
			<span data-ui-combobox-value data-placeholder={!selectedOption || undefined}>
				{selectedOption?.label ?? placeholder ?? ''}
			</span>
		</button>
	{/if}
	<!-- Pressing an option or the scrollbar must not take focus from the combobox. -->
	<!-- svelte-ignore a11y_no_static_element_interactions, a11y_interactive_supports_focus -->
	<div
		bind:this={listboxElement}
		id={listboxId}
		role="listbox"
		popover="manual"
		aria-labelledby={rest['aria-labelledby'] ?? undefined}
		aria-label={listboxLabel}
		data-ui-floating-layer
		data-kind="listbox"
		data-ui-combobox-listbox
		onmousedown={(event) => event.preventDefault()}
		{@attach floatingLayer(() => ({
			anchor: trigger,
			open: expanded,
			mode: 'manual',
			placement: 'bottom',
			matchAnchorWidth: true
		}))}
	>
		{#if expanded}
			<ComboboxListbox
				model={listbox}
				content={option}
				onselect={(entry) => commit(entry, 'pointer')}
			/>
		{/if}
	</div>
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
		onfocus={() => trigger?.focus()}
		{@attach captureHidden}
		{@attach syncReset}
	/>
</div>
