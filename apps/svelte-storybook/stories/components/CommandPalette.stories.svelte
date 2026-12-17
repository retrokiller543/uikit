<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { CommandPalette } from '@tosic/uikit-svelte/command-palette';

	const { Story } = defineMeta({
		title: 'Components/CommandPalette',
		component: CommandPalette,
		tags: ['autodocs']
	});

	const commands = [
		{ id: 'new', label: 'New transaction', shortcut: 'N' },
		{ id: 'search', label: 'Search transactions', keywords: ['find'], shortcut: 'S' },
		{ id: 'export', label: 'Export report', disabled: true },
		{ id: 'settings', label: 'Open settings', group: 'Go to', keywords: ['preferences'] },
		{ id: 'accounts', label: 'Open accounts', group: 'Go to' },
		{ id: 'theme', label: 'Switch theme', group: 'View' },
		{ id: 'density', label: 'Change density', group: 'View' }
	];
</script>

<script lang="ts">
	import { shortcut } from '@tosic/uikit-svelte/attachments';

	let open1 = $state(false);
	let open2 = $state(false);
	let open3 = $state(false);
	let open4 = $state(false);
	let open5 = $state(false);
	let open6 = $state(false);
	let open7 = $state(false);
	let last = $state('Nothing run yet');
	let keepOpen = $state(false);
	let loading = $state(false);
	let query = $state('');
	let custom = $state(false);
	let german = $state(false);

	function run(label: string): void {
		last = `Ran ${label}`;
	}
</script>

<Story name="Default and the mod+K shortcut" asChild>
	<div class="frame">
		<button
			type="button"
			onclick={() => (open1 = true)}
			{@attach shortcut('mod+k', () => (open1 = true), {
				scope: 'document',
				allowInEditable: true
			})}
		>
			Commands <kbd>Mod</kbd>+<kbd>K</kbd>
		</button>
		<output>{last}</output>
		<CommandPalette
			bind:open={open1}
			items={commands}
			onselect={({ item, source }) => run(`${item.label} (${source})`)}
		/>
	</div>
</Story>

<Story name="Groups and disabled commands" asChild>
	<div class="frame">
		<button type="button" onclick={() => (open2 = true)}>Open palette</button>
		<p>Grouped commands come after the ungrouped ones; Export report is announced but skipped.</p>
		<CommandPalette bind:open={open2} items={commands} onselect={({ item }) => run(item.label)} />
	</div>
</Story>

<Story name="Item snippet" asChild>
	<div class="frame">
		<button type="button" onclick={() => (open3 = true)}>Open palette</button>
		<CommandPalette bind:open={open3} items={commands} onselect={({ item }) => run(item.label)}>
			{#snippet item(entry, state)}
				<span>{state.active ? '> ' : ''}{entry.label}</span>
			{/snippet}
		</CommandPalette>
	</div>
</Story>

<Story name="Keep open and bound query" asChild>
	<div class="frame">
		<button type="button" onclick={() => (open4 = true)}>Open palette</button>
		<label>Query <input bind:value={query} /></label>
		<label><input type="checkbox" bind:checked={keepOpen} /> Keep open after running</label>
		<output>{last}</output>
		<CommandPalette
			bind:open={open4}
			bind:query
			items={commands}
			onselect={(event) => {
				if (keepOpen) event.preventDefault();

				run(event.item.label);
			}}
		/>
	</div>
</Story>

<Story name="Custom filter" asChild>
	<div class="frame">
		<button type="button" onclick={() => (open5 = true)}>Open palette</button>
		<p>The filter matches words that start with the query.</p>
		<CommandPalette
			bind:open={open5}
			items={commands}
			filter={(all, text) =>
				all.filter((entry) =>
					entry.label
						.toLowerCase()
						.split(' ')
						.some((word) => word.startsWith(text.toLowerCase().trim()))
				)}
		/>
	</div>
</Story>

<Story name="Loading and empty" asChild>
	<div class="frame">
		<button type="button" onclick={() => (open6 = true)}>Open palette</button>
		<label><input type="checkbox" bind:checked={loading} /> Loading</label>
		<label><input type="checkbox" bind:checked={custom} /> Custom empty state</label>
		<p>Type something that matches nothing to see the empty state.</p>
		<CommandPalette bind:open={open6} items={commands} {loading}>
			{#snippet empty()}
				{#if custom}<strong>Nothing to run. Try another word.</strong>{/if}
			{/snippet}
		</CommandPalette>
	</div>
</Story>

<Story name="Labels" asChild>
	<div class="frame">
		<button type="button" onclick={() => (open7 = true)}>Open palette</button>
		<label><input type="checkbox" bind:checked={german} /> German texts</label>
		<CommandPalette
			bind:open={open7}
			items={commands}
			labels={german
				? {
						title: 'Befehle',
						search: 'Befehle suchen',
						placeholder: 'Befehl eingeben',
						list: 'Befehle',
						empty: 'Nichts gefunden'
					}
				: undefined}
		/>
	</div>
</Story>

<style>
	.frame {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--space-3);
		width: min(560px, 90vw);
	}

	p {
		margin: 0;
	}
</style>
