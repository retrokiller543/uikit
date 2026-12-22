<script lang="ts">
	import { Strict, strictLayouts } from '../../test/app-shell-shell.js';
	import { defineAppShell } from './defineAppShell.js';
	import type { AppShellLayouts } from './types.js';

	/** Modes without `responsive`: Root needs a `mode`, which the types make the host pass. */
	const Moded = defineAppShell({ main: 'content', regions: { content: {} }, modes: ['a', 'b'] });
	const noMode = {} as { mode: 'a' };

	type Props = {
		/** What the host leaves out or puts in the wrong place. */
		fault?:
			| 'header'
			| 'tools'
			| 'area-outside'
			| 'region-outside'
			| 'edge'
			| 'mode'
			| 'twice'
			| 'not-openable'
			| 'unknown-region'
			| 'undeclared-area'
			| 'trigger-outside';
		layouts?: AppShellLayouts<typeof Strict.definition>;
	};

	let { fault, layouts = strictLayouts }: Props = $props();
</script>

{#if fault === 'region-outside'}
	<Strict.Region id="header">{#snippet top()}Header{/snippet}</Strict.Region>
{:else if fault === 'trigger-outside'}
	<Strict.Trigger for="sidebar">
		{#snippet children({ attachment })}<button {@attach attachment}>Sidebar</button>{/snippet}
	</Strict.Trigger>
{:else if fault === 'mode'}
	<Moded.Root layouts={{ a: [], b: [] }} {...noMode}>
		<Moded.Region id="content">Content</Moded.Region>
	</Moded.Root>
{:else}
	<Strict.Root {layouts} data-testid="shell">
		<Strict.Region id="content">
			{#if fault === 'area-outside'}
				<Strict.Area region="aside" id="tools">Tools</Strict.Area>
			{/if}
			Content
		</Strict.Region>
		{#if fault !== 'header'}
			<Strict.Region id="header">{#snippet top()}Header{/snippet}</Strict.Region>
		{/if}
		{#if fault === 'unknown-region'}
			<Strict.Region id={'menu' as 'header'}>{#snippet top()}Menu{/snippet}</Strict.Region>
		{/if}
		{#if fault === 'twice'}
			<Strict.Region id="header">{#snippet top()}Header{/snippet}</Strict.Region>
		{/if}
		<Strict.Region id="aside">
			{#snippet start()}
				{#if fault === 'undeclared-area'}
					<Strict.Area region="aside" id={'menu' as 'tools'}>Menu</Strict.Area>
				{/if}
				{#if fault !== 'tools'}
					<Strict.Area region="aside" id="tools">Tools</Strict.Area>
				{/if}
			{/snippet}
		</Strict.Region>
		{#if fault === 'edge'}
			<Strict.Region id="sidebar">{#snippet top()}Sidebar{/snippet}</Strict.Region>
		{:else}
			<Strict.Region id="sidebar">{#snippet start()}Sidebar{/snippet}</Strict.Region>
		{/if}
		{#if fault === 'not-openable'}
			<Strict.Trigger for={'header' as 'sidebar'}>
				{#snippet children({ attachment })}<button {@attach attachment}>Header</button>{/snippet}
			</Strict.Trigger>
		{/if}
	</Strict.Root>
{/if}
