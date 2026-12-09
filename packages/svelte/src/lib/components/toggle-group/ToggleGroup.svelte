<!--
	@component
	A `role="group"` of native `<button aria-pressed>` items that select one value or several. Give
	`options` for the complete UI, and an optional `option` snippet to change what each button shows.
	`type` picks `'single'` or `'multiple'`; bind `value` or set the initial `defaultValue`. Name the
	group with `aria-label` or `aria-labelledby`. `required` keeps a single group from clearing its
	selection. Every button is its own tab stop: there is no roving focus.
	`onvaluechange` receives the new and previous value, the option (with its `data`) and whether
	the pointer or the keyboard did it.

	A `value` that is not in `options` presses no button; in `multiple` it stays in the array.
	Single mode suits toolbar-style choices. For a form choice where exclusivity must be announced,
	use RadioGroup.

	Keep each button's accessible name constant: `aria-pressed` announces the state, so the `option`
	snippet may change an `aria-hidden` cue from `state.selected`, never the label.

	The component ships no CSS, so without a theme pressed and unpressed buttons look alike: show a
	cue such as an `aria-hidden` check in the `option` snippet. A theme styles
	`[data-ui-toggle-group]` with `data-type`, `data-size`, `data-segmented`, `data-full-width` and
	`data-disabled`, and each
	`[data-ui-toggle-group-item]` with `data-state="on" | "off"` and `data-disabled`.

	@example
	```svelte
	<script lang="ts">
		import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

		const columns = [
			{ value: 'name', label: 'Name' },
			{ value: 'email', label: 'Email' }
		];
		let visible = $state<string[]>(['name']);
	</script>

	<ToggleGroup type="multiple" aria-label="Visible columns" options={columns} bind:value={visible}>
		{#snippet option(column, state)}
			<span aria-hidden="true">{state.selected ? '✓' : '+'}</span>
			{column.label}
		{/snippet}
	</ToggleGroup>
	```
-->
<script lang="ts" generics="Value extends string = string, Data = unknown">
	import { untrack } from 'svelte';
	import ToggleGroupItem from './ToggleGroupItem.svelte';
	import type {
		ToggleGroupChangeSource,
		ToggleGroupModel,
		ToggleGroupOption,
		ToggleGroupProps
	} from './types.js';

	let {
		type,
		options,
		option,
		defaultValue,
		value = $bindable(),
		disabled = false,
		required = false,
		size = 'medium',
		segmented = false,
		fullWidth = false,
		onvaluechange,
		...rest
	}: ToggleGroupProps<Value, Data> = $props();

	// `$bindable(defaultValue)` would reject a parent that binds `undefined` while nothing is selected.
	const initialValue = untrack(() => defaultValue);
	if (initialValue !== undefined) value = initialValue as typeof value;

	$effect.pre(() => {
		for (const item of options) {
			if (item.value.trim() === '') throw new Error('ToggleGroup option values must be non-empty.');
		}
	});

	type Selection = Value | undefined | readonly Value[];

	function selected(selection: Selection): readonly Value[] {
		if (selection === undefined) return [];

		return typeof selection === 'string' ? [selection] : selection;
	}

	function source(event: MouseEvent): ToggleGroupChangeSource {
		return event.detail === 0 ? 'keyboard' : 'pointer';
	}

	const group: ToggleGroupModel<Value, Data> = {
		get disabled() {
			return Boolean(disabled);
		},
		isSelected: (itemValue) => selected(value as Selection).includes(itemValue),
		select(item: ToggleGroupOption<Value, Data>, event, button) {
			if (group.disabled || item.disabled) return;

			const current = selected(value as Selection);
			const previousValue = type === 'multiple' ? [...current] : (value as Selection);
			const pressed = current.includes(item.value);
			let next: Selection;

			if (type === 'multiple') {
				next = pressed ? current.filter((v) => v !== item.value) : [...current, item.value];
			} else if (pressed) {
				if (required) return;
				next = undefined;
			} else {
				next = item.value;
			}

			value = next as typeof value;
			(onvaluechange as ((change: unknown) => void) | undefined)?.({
				value: next,
				previousValue,
				option: item,
				source: source(event),
				button,
				originalEvent: event
			});
		}
	};
</script>

<div
	{...rest}
	role="group"
	data-ui-toggle-group
	data-type={type}
	data-size={size}
	data-segmented={segmented || undefined}
	data-full-width={fullWidth || undefined}
	data-disabled={disabled || undefined}
>
	{#each options as item (item.value)}
		<ToggleGroupItem option={item} {group} content={option} />
	{/each}
</div>
