<script lang="ts">
	import { untrack } from 'svelte';
	import { commands } from '../../test/command-palette-fixtures.js';
	import CommandPalette from './CommandPalette.svelte';
	import type { CommandPaletteItem, CommandPaletteProps } from './types.js';

	type Props = Partial<CommandPaletteProps> & {
		items?: CommandPaletteItem[];
		startOpen?: boolean;
		withItem?: boolean;
		withEmpty?: boolean;
	};

	let {
		items = commands,
		startOpen = false,
		withItem = false,
		withEmpty = false,
		...props
	}: Props = $props();
	let open = $state(untrack(() => startOpen));
	let query = $state(untrack(() => props.query ?? ''));
	let chosen = $state('');
</script>

{#snippet itemContent(entry: CommandPaletteItem, state: { active: boolean; disabled: boolean })}
	<em data-custom={entry.id}>{entry.label}{state.active ? ' (active)' : ''}</em>
{/snippet}

{#snippet emptyContent()}<b>Nothing here</b>{/snippet}

<button type="button" onclick={() => (open = true)}>Open palette</button>
<button type="button" onclick={() => (query = 'theme')}>Set query</button>

<CommandPalette
	{...props}
	{items}
	bind:open
	bind:query
	item={withItem ? itemContent : undefined}
	empty={withEmpty ? emptyContent : undefined}
	data-testid="palette"
	class="custom"
	onselect={(event) => {
		chosen = `${event.item.id}:${event.source}`;
		props.onselect?.(event);
	}}
/>

<output data-testid="open">{open ? 'open' : 'closed'}</output>
<output data-testid="query">{query}</output>
<output data-testid="chosen">{chosen}</output>
