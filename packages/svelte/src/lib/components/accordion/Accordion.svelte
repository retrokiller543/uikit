<!--
	@component
	A stack of sections that each show or hide a panel, following the WAI-ARIA accordion pattern.
	Give `items` (`{ value, label, content?, disabled?, data? }`) for the complete UI, and optional
	`header` and `item` snippets to change what a header button and a panel show. Each header is a
	real `<button>` inside a heading of level `headingLevel`; each panel is a `role="region"` named
	by its header.

	Without `multiple` one section is open at a time, and `value` is its `value` or `undefined`.
	Opening another closes it. The open section cannot be closed again unless `collapsible` is set;
	until then its header is `aria-disabled`. With `multiple`, any number of sections are open and
	`value` is an array. Bind `value` or set the initial `defaultValue`, not both. `onvaluechange`
	receives the new and previous value, the section (with its `data`) and whether the pointer or
	the keyboard did it. A value that is not in `items` opens nothing.

	Every header is a tab stop. Up and Down move focus between headers, wrapping at either end, and
	Home and End go to the first and last. Disabled headers are skipped. Panels stay rendered,
	hidden, while closed, so state inside them survives.

	The component ships no look. A theme styles `[data-ui-accordion]` with `data-multiple` and
	`data-disabled`, each `[data-ui-accordion-item]` with `data-state="open" | "closed"` and
	`data-disabled`, and the parts `[data-ui-accordion-heading]`, `[data-ui-accordion-trigger]` and
	`[data-ui-accordion-content]`.

	@example
	```svelte
	<script lang="ts">
		import { Accordion } from '@tosic/uikit-svelte/accordion';

		const sections = [
			{ value: 'shipping', label: 'Shipping', content: 'Ships in two days.' },
			{ value: 'returns', label: 'Returns', content: 'Free within 30 days.' }
		];
	</script>

	<Accordion items={sections} collapsible defaultValue="shipping" />
	```
-->
<script lang="ts" generics="Value extends string = string, Data = unknown">
	import { untrack } from 'svelte';
	import '../disclosure/disclosure.css';
	import { MenuController } from '../menu/menu-model.svelte.js';
	import AccordionItem from './AccordionItem.svelte';
	import type { AccordionItem as Item, AccordionModel, AccordionProps } from './types.js';

	const uid = $props.id();

	let {
		items,
		item: panel,
		header,
		multiple = false,
		collapsible = false,
		defaultValue,
		value = $bindable(),
		headingLevel = 3,
		disabled = false,
		onvaluechange,
		...rest
	}: AccordionProps<Value, Data> = $props();

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while nothing is open.
	const initialValue = untrack(() => defaultValue);
	if (initialValue !== undefined) value = initialValue as typeof value;

	$effect.pre(() => {
		const seen = new Set<string>();

		for (const { value: id } of items) {
			if (id.trim() === '') throw new Error('Accordion item values must be non-empty.');
			if (seen.has(id)) throw new Error(`Accordion item values must be unique: "${id}".`);
			seen.add(id);
		}
	});

	type Selection = Value | undefined | readonly Value[];

	function openValues(selection: Selection): readonly Value[] {
		if (selection === undefined) return [];

		return typeof selection === 'string' ? [selection] : selection;
	}

	// The selection for the current mode: one value (the first still in `items`) or an array.
	const selection = $derived.by((): Selection => {
		const list = openValues(value as Selection);

		if (multiple) return list;

		return list.find((id) => items.some((entry) => entry.value === id));
	});

	// Switching mode on a live instance rewrites the stored value, so a bound `value` follows.
	$effect.pre(() => {
		if (multiple && !Array.isArray(value))
			value = (value === undefined ? [] : [value]) as unknown as typeof value;
		else if (!multiple && Array.isArray(value)) value = selection as unknown as typeof value;
	});

	// Arrow-key focus runs on the same roving model as Menu, over the headers that can take focus.
	const controller = new MenuController<Item<Value, Data>>({
		entries: () => items.filter((entry) => !entry.disabled && !disabled),
		onselect: () => {}
	});

	const keys: Record<string, () => void> = {
		ArrowDown: () => controller.focusRelative('next'),
		ArrowUp: () => controller.focusRelative('previous'),
		Home: () => controller.focusBoundary('first'),
		End: () => controller.focusBoundary('last')
	};

	const accordion: AccordionModel<Value, Data> = {
		get disabled() {
			return Boolean(disabled);
		},
		isOpen: (id) => openValues(selection).includes(id),
		isLocked: (id) => !multiple && !collapsible && accordion.isOpen(id),
		toggle(entry, event, button) {
			if (accordion.disabled || entry.disabled || accordion.isLocked(entry.value)) return;

			const current = openValues(selection);
			const previousValue = multiple ? [...current] : selection;
			const isOpen = current.includes(entry.value);
			let next: Selection;

			if (multiple)
				next = isOpen ? current.filter((v) => v !== entry.value) : [...current, entry.value];
			else next = isOpen ? undefined : entry.value;

			value = next as typeof value;
			(onvaluechange as ((change: unknown) => void) | undefined)?.({
				value: next,
				previousValue,
				item: entry,
				source: event.detail === 0 ? 'keyboard' : 'pointer',
				button,
				originalEvent: event
			});
		},
		activate: (id) => controller.activate(id),
		register: (id, element) => controller.register(id, element),
		navigate(key) {
			const move = keys[key];

			move?.();

			return move !== undefined;
		}
	};

	$effect(() => () => controller.destroy());
</script>

<div
	{...rest}
	data-ui-accordion
	data-multiple={multiple || undefined}
	data-disabled={disabled || undefined}
>
	{#each items as entry, index (entry.value)}
		<AccordionItem
			item={entry}
			{accordion}
			base={`ui-accordion-${uid}-${index}`}
			level={headingLevel}
			{panel}
			{header}
		/>
	{/each}
</div>
