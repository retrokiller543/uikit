<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Menu, type MenuEntry } from '@tosic/uikit-svelte/menu';

	const { Story } = defineMeta({
		title: 'Components/Menu',
		component: Menu,
		tags: ['autodocs']
	});

	const actions: MenuEntry[] = [
		{ value: 'rename', label: 'Rename' },
		{ value: 'duplicate', label: 'Duplicate', disabled: true },
		{ value: 'archive', label: 'Archive', keywords: ['store'] },
		{ type: 'separator' },
		{ value: 'delete', label: 'Delete', variant: 'danger' }
	];
	const grouped: MenuEntry[] = [
		{
			type: 'group',
			label: 'File',
			items: [
				{ value: 'new', label: 'New file' },
				{ value: 'open', label: 'Open…' }
			]
		},
		{ type: 'separator' },
		{
			type: 'group',
			label: 'Edit',
			items: [
				{ value: 'undo', label: 'Undo' },
				{ value: 'redo', label: 'Redo' }
			]
		}
	];
	const shortcuts = [
		{ value: 'copy', label: 'Copy', shortcut: 'Ctrl+C' },
		{ value: 'paste', label: 'Paste', shortcut: 'Ctrl+V' }
	];
</script>

<script lang="ts">
	let open = $state(false);
	let last = $state('none');
</script>

<Story name="Default" asChild>
	<Menu items={actions} onselect={({ item }) => (last = item.value)}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Actions</button>
		{/snippet}
	</Menu>
	<p>Last action: {last}</p>
</Story>

<Story name="Groups" asChild>
	<Menu items={grouped}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Document</button>
		{/snippet}
	</Menu>
</Story>

<Story name="Custom item" asChild>
	<Menu items={shortcuts}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Edit</button>
		{/snippet}
		{#snippet item(entry)}
			<span>{entry.label}</span>
			<kbd>{entry.shortcut}</kbd>
		{/snippet}
	</Menu>
</Story>

<Story name="Stay open" asChild>
	<Menu items={actions} closeOnSelect={false}>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Actions</button>
		{/snippet}
	</Menu>
</Story>

<Story name="Bound" asChild>
	<Menu items={actions} bind:open>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Actions</button>
		{/snippet}
	</Menu>
	<p>The menu is {open ? 'open' : 'closed'}.</p>
</Story>

<Story name="Disabled" asChild>
	<Menu items={actions} disabled>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Actions</button>
		{/snippet}
	</Menu>
</Story>
