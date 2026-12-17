<!--
	@component
	A searchable list of commands in a modal dialog, rendered from `items`: the native `<dialog>` of
	the kit's Dialog holding a search field (`role="combobox"`) and a `role="listbox"` of options.
	Bind `open` to show it and `query` to read or set the search text, which is kept when the palette
	closes. Item ids must be non-empty and unique; CommandPalette throws otherwise. Option ids derive
	from position, never from an item's id.

	Commands are filtered by a case-insensitive substring match on the label and the `keywords`; a
	`filter(items, query)` prop replaces it and returns the commands to keep (they stay in the order
	of `items`). Commands with a `group` are listed under that group's heading, in order of first
	appearance, after the commands without one. The first enabled match is active when the palette
	opens and whenever the query changes, so Enter runs it. Arrow keys move and wrap over the enabled
	commands, Home and End go to the ends, Enter runs the active command, and Escape closes and returns
	focus to where it was. Keys do nothing during IME composition. A disabled command is listed and
	announced but never active or run. Moving the pointer over a command makes it active, and the
	active command scrolls into view.

	`onselect` receives `{ item, source, preventDefault }`, where `source` is `'keyboard'` or
	`'pointer'`. The palette closes after it returns unless it called `preventDefault()`. What the
	handler throws is not caught. The `item` snippet renders a command's content in place of its
	label and shortcut and receives the item and `{ active, disabled }`; `empty` replaces the text
	shown when nothing matches. While `loading` is true the loading text replaces the commands. The
	empty and loading texts are announced politely. Every text comes from `labels`, in English by
	default.

	There is no shortcut prop: open the palette with the `shortcut` attachment, as in the example
	(`mod` is Cmd on Apple platforms and Ctrl elsewhere). The `<dialog>` takes the consumer's `class`
	and every other native attribute. Structural CSS hides the title, lets the list scroll inside the
	body, and outlines the active option until a theme replaces it; a theme styles
	`[data-ui-command-palette]` and its parts.

	@example
	```svelte
	<script lang="ts">
		import { shortcut } from '@tosic/uikit-svelte/attachments';
		import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

		let open = $state(false);

		function run(id: string): void {
			console.log(id);
		}
	</script>

	<button
		type="button"
		onclick={() => (open = true)}
		{@attach shortcut('mod+k', () => (open = true), { scope: 'document', allowInEditable: true })}
	>
		Commands
	</button>

	<CommandPalette
		bind:open
		items={[
			{ id: 'new', label: 'New transaction', shortcut: 'N' },
			{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] }
		]}
		onselect={({ item }) => run(item.id)}
	/>
	```
-->
<script lang="ts" generics="Item extends CommandPaletteItem">
	import { untrack } from 'svelte';
	import { announcementAttributes } from '../../utils/feedback.js';
	import { validateIds } from '../../utils/ids.js';
	import { ListboxModel, matchesQuery } from '../combobox/listbox.svelte.js';
	import type { ComboboxOption } from '../combobox/types.js';
	import DialogBase from '../dialog/DialogBase.svelte';
	import './command-palette.css';
	import { isComposing } from '../../utils/composing.js';
	import { arrange, sections, type Section } from './groups.js';
	import { defaultLabels } from './labels.js';
	import type {
		CommandPaletteItem,
		CommandPaletteProps,
		CommandPaletteSelectSource
	} from './types.js';

	type Option = ComboboxOption<string, Item>;

	let {
		items,
		item: content,
		empty,
		open = $bindable(false),
		query = $bindable(''),
		filter,
		loading = false,
		closeOnOutside = true,
		labels,
		onselect,
		...rest
	}: CommandPaletteProps<Item> = $props();

	const uid = $props.id();
	const listId = `ui-command-palette-${uid}-list`;
	const text = $derived({ ...defaultLabels, ...labels });
	const options: Option[] = $derived(
		arrange(validateIds(items, 'Command')).map((entry) => ({
			value: entry.id,
			label: entry.label,
			keywords: entry.keywords,
			disabled: entry.disabled,
			data: entry
		}))
	);
	const model = new ListboxModel<Option>({
		id: listId,
		options: () => options,
		filter: narrow,
		isSelected: () => false,
		wrap: true
	});
	const groups = $derived(sections(model.options, (option) => itemOf(option).group));

	let list = $state.raw<HTMLElement>();

	function narrow(): ((option: Option) => boolean) | undefined {
		if (loading) return () => false;
		if (!filter) return (option) => matchesQuery(option, query);

		const kept = new Set(filter(items, query).map((entry) => entry.id));

		return (option) => kept.has(option.value);
	}

	function itemOf(option: Option): Item {
		return option.data as Item;
	}

	function choose(option: Option | undefined, source: CommandPaletteSelectSource): void {
		if (!option || option.disabled) return;

		let prevented = false;

		onselect?.({
			item: itemOf(option),
			source,
			preventDefault: () => {
				prevented = true;
			}
		});

		if (!prevented) open = false;
	}

	function action(key: string): (() => void) | undefined {
		switch (key) {
			case 'ArrowDown':
				return () => model.move(1);
			case 'ArrowUp':
				return () => model.move(-1);
			case 'Home':
				return () => model.first();
			case 'End':
				return () => model.last();
			case 'Enter':
				return () => choose(model.active, 'keyboard');
			default:
				return undefined;
		}
	}

	function keydown(event: KeyboardEvent): void {
		if (isComposing(event)) return;
		if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;

		const run = action(event.key);

		if (!run) return;

		event.preventDefault();
		run();
	}

	$effect(() => {
		if (!open) return;

		void query;
		untrack(() => model.first());
	});

	$effect(() => {
		if (open && model.options.length > 0 && !model.active) untrack(() => model.first());
	});

	$effect(() => {
		const id = model.activeId;

		if (id) list?.querySelector(`[id="${id}"]`)?.scrollIntoView({ block: 'nearest' });
	});
</script>

{#snippet rows(section: Section<Option>)}
	{#each section.options as option (option.value)}{@render row(option)}{/each}
{/snippet}

{#snippet row(option: Option)}
	{@const entry = itemOf(option)}
	{@const state = model.state(option)}
	<!-- Options are reached through the search field's aria-activedescendant, which owns the keys. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
	<div
		id={model.optionId(option)}
		role="option"
		aria-selected={state.active}
		aria-disabled={state.disabled || undefined}
		data-ui-command-palette-option
		data-active={state.active || undefined}
		data-disabled={state.disabled || undefined}
		onpointermove={() => model.activate(option.value)}
		onclick={() => choose(option, 'pointer')}
	>
		{#if content}
			{@render content(entry, state)}
		{:else}
			<span data-ui-command-palette-label>{entry.label}</span>
			{#if entry.shortcut}
				<kbd data-ui-command-palette-shortcut aria-hidden="true">{entry.shortcut}</kbd>
			{/if}
		{/if}
	</div>
{/snippet}

<DialogBase kind="command-palette" bind:open {closeOnOutside} {...rest} title={text.title}>
	{#snippet body()}
		<input
			data-ui-command-palette-input
			type="text"
			role="combobox"
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			aria-label={text.search}
			aria-autocomplete="list"
			aria-expanded={open}
			aria-controls={listId}
			aria-activedescendant={model.activeId}
			placeholder={text.placeholder}
			value={query}
			oninput={(event) => (query = event.currentTarget.value)}
			onkeydown={keydown}
		/>
		<!-- Pressing an option or the scrollbar must not take focus from the search field. -->
		<!-- svelte-ignore a11y_no_static_element_interactions, a11y_interactive_supports_focus -->
		<div
			bind:this={list}
			id={listId}
			role="listbox"
			aria-label={text.list}
			data-ui-command-palette-list
			onmousedown={(event) => event.preventDefault()}
		>
			{#each groups as section, index (section.heading ?? '')}
				{#if section.heading}
					{@const headingId = `${listId}-group-${index}`}
					<div role="group" aria-labelledby={headingId} data-ui-command-palette-group>
						<div id={headingId} data-ui-command-palette-heading>{section.heading}</div>
						{@render rows(section)}
					</div>
				{:else}
					{@render rows(section)}
				{/if}
			{/each}
		</div>
		<div data-ui-command-palette-status {...announcementAttributes('polite')}>
			{#if loading}
				<span data-ui-command-palette-loading>{text.loading}</span>
			{:else if model.options.length === 0}
				<span data-ui-command-palette-empty>
					{#if empty}{@render empty()}{:else}{text.empty}{/if}
				</span>
			{/if}
		</div>
	{/snippet}
</DialogBase>
