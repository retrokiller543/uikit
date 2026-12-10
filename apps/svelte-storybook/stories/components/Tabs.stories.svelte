<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Tabs } from '@tosic/uikit-svelte/tabs';

	const { Story } = defineMeta({
		title: 'Components/Tabs',
		component: Tabs,
		tags: ['autodocs']
	});

	const sections = [
		{ id: 'overview', label: 'Overview', text: 'Balances and recent movements.' },
		{ id: 'activity', label: 'Activity', text: 'Every transaction of the last 30 days.' },
		{ id: 'archive', label: 'Archive', text: 'Closed statements.', disabled: true },
		{ id: 'settings', label: 'Settings', text: 'Notifications and limits.' }
	];
	const documents = [
		{ id: 'readme', label: 'README.md', text: 'Project overview.', unsaved: false },
		{ id: 'main', label: 'main.ts', text: 'Application entry point.', unsaved: true },
		{ id: 'styles', label: 'styles.css', text: 'Global styles.', unsaved: false }
	];
	const mounts = ['always', 'lazy', 'active'] as const;
</script>

<script lang="ts">
	let value = $state('activity');
	let events = $state<string[]>([]);
	let open = $state(documents.map((document) => ({ ...document, closable: true })));
	let gripOrdered = $state(sections.map((section) => ({ ...section })));
	let wholeOrdered = $state(sections.map((section) => ({ ...section })));
	let asyncOrdered = $state(sections.map((section) => ({ ...section })));
	let closeEvents = $state<string[]>([]);
	let errors = $state<string[]>([]);
	let dragged = $state('');

	function move<T extends { id: string }>(items: T[], id: string, toIndex: number): T[] {
		const item = items.find((candidate) => candidate.id === id)!;
		const rest = items.filter((candidate) => candidate !== item);

		rest.splice(toIndex, 0, item);

		return rest;
	}
</script>

<Story name="Default" asChild>
	<div class="frame">
		<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} bind:value indicator>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
		<p>value: {value}</p>
	</div>
</Story>

<Story name="Pill" asChild>
	<div class="frame">
		<Tabs
			items={sections}
			listProps={{ 'aria-label': 'Account' }}
			variant="pill"
			size="small"
			indicator
		>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
	</div>
</Story>

<Story name="Label snippet, no indicator" asChild>
	<div class="frame">
		<Tabs items={documents} listProps={{ 'aria-label': 'Open documents' }}>
			{#snippet label(document, state)}
				{document.label}
				{#if document.unsaved}<span aria-hidden="true">●</span>{/if}
				<small aria-hidden="true">{state.index + 1}/{state.count}</small>
			{/snippet}
			{#snippet panel(document)}<p>{document.text}</p>{/snippet}
		</Tabs>
	</div>
</Story>

<Story name="Vertical" asChild>
	<div class="frame">
		<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} orientation="vertical" indicator>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
	</div>
</Story>

<Story name="Placement end" asChild>
	<div class="frame">
		<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} placement="end" indicator>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
	</div>
</Story>

<Story name="Manual activation" asChild>
	<div class="frame">
		<Tabs
			items={sections}
			listProps={{ 'aria-label': 'Account' }}
			activation="manual"
			indicator
			onchange={({ item, source }) => (events = [`${source}: ${item.label}`, ...events])}
		>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
		<p>Arrow keys move focus; Enter or Space selects.</p>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Panel mounting" asChild>
	<div class="column">
		{#each mounts as mount (mount)}
			<div class="frame">
				<h3>panelMount="{mount}"</h3>
				<Tabs
					items={sections}
					listProps={{ 'aria-label': `Panels mounted ${mount}` }}
					panelMount={mount}
					indicator
				>
					{#snippet panel(section)}
						<label>
							{section.label} notes
							<input placeholder="Type, switch tabs, come back" />
						</label>
					{/snippet}
				</Tabs>
			</div>
		{/each}
	</div>
</Story>

<Story name="Equal sizing" asChild>
	<div class="column">
		<div class="frame">
			<Tabs items={sections} listProps={{ 'aria-label': 'Equal' }} tabSizing="equal" indicator>
				{#snippet panel(section)}<p>{section.text}</p>{/snippet}
			</Tabs>
		</div>
		<div class="narrow">
			<Tabs items={sections} listProps={{ 'aria-label': 'Scrolling' }} tabSizing="equal" indicator>
				{#snippet panel(section)}<p>The list scrolls when its tabs do not fit.</p>{/snippet}
			</Tabs>
		</div>
	</div>
</Story>

<Story name="Actions" asChild>
	<div class="frame">
		<Tabs items={documents} listProps={{ 'aria-label': 'Open documents' }} indicator>
			{#snippet panel(document)}<p>{document.text}</p>{/snippet}
			{#snippet actions({ items, selectedItem })}
				<button type="button" aria-label="New document">+</button>
				<small>{items.length} open, {selectedItem?.label}</small>
			{/snippet}
		</Tabs>
	</div>
</Story>

<Story name="Closable" asChild>
	<div class="frame">
		<Tabs
			items={open}
			listProps={{ 'aria-label': 'Open documents' }}
			indicator
			onclose={({ item, source }) => {
				closeEvents = [`${source}: closed ${item.label}`, ...closeEvents];
				open = open.filter((document) => document !== item);
			}}
		>
			{#snippet panel(document)}<p>{document.text}</p>{/snippet}
		</Tabs>
		<p>Delete or the close target closes a tab; focus moves to the tab at its place.</p>
		<ul>
			{#each closeEvents as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Reorderable with a grip" asChild>
	<div class="frame">
		<Tabs
			items={gripOrdered}
			listProps={{ 'aria-label': 'Account' }}
			indicator
			reorderable={{
				pointer: 'handle',
				onvisualchange: (change) => (dragged = change.phase === 'active' ? change.value : '')
			}}
			onreorder={({ value, toIndex }) => {
				gripOrdered = move(gripOrdered, value, toIndex);
			}}
		>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
		<p>
			Drag the grip, click it or press Shift+F10 for the move menu, or use Alt+Shift+Arrow.
			{#if dragged}Dragging {dragged}.{/if}
		</p>
	</div>
</Story>

<Story name="Reorderable by the whole tab" asChild>
	<div class="frame">
		<Tabs
			items={wholeOrdered}
			listProps={{ 'aria-label': 'Account' }}
			indicator
			reorderable={{ pointer: 'tab' }}
			onreorder={({ value, toIndex }) => {
				wholeOrdered = move(wholeOrdered, value, toIndex);
			}}
		>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
	</div>
</Story>

<Story name="Asynchronous reorder" asChild>
	<div class="frame">
		<Tabs
			items={asyncOrdered}
			listProps={{ 'aria-label': 'Account' }}
			indicator
			reorderable={{ pointer: 'handle' }}
			onreorder={async ({ value, toIndex }) => {
				await new Promise((resolve) => setTimeout(resolve, 600));
				asyncOrdered = move(asyncOrdered, value, toIndex);
			}}
			onreordererror={(error) => (errors = [`reorder failed: ${error}`, ...errors])}
		>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
		<p>The list is busy for 600 ms after each move, and closing waits for it.</p>
		<ul>
			{#each errors as error, index (index)}<li>{error}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Right to left" asChild>
	<div class="frame" dir="rtl">
		<Tabs items={sections} listProps={{ 'aria-label': 'Account' }} indicator>
			{#snippet panel(section)}<p>{section.text}</p>{/snippet}
		</Tabs>
	</div>
</Story>

<style>
	.frame {
		width: min(560px, 90vw);
	}

	.narrow {
		width: 240px;
	}

	.column {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
	}

	h3,
	p,
	ul {
		margin: 0;
	}
</style>
