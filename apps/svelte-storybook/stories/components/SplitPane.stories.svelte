<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { SplitPane } from '@tosic/uikit-svelte/split-pane';
	import type { SplitPaneSizes } from '@tosic/uikit-svelte/split-pane';
	import {
		playCollapsible,
		playDisabled,
		playKeyboard,
		playNested,
		playPixels,
		playVertical
	} from './SplitPane.play.js';

	const { Story } = defineMeta({
		title: 'Components/SplitPane',
		component: SplitPane,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	let sizes = $state<SplitPaneSizes>();
	let collapsed = $state<string[]>(['inspector']);
	let events = $state<string[]>([]);
</script>

{#snippet summary(entry: { label: string }, state: { size: number })}
	<div class="pane">
		<strong>{entry.label}</strong>
		<span>{Math.round(state.size)}%</span>
	</div>
{/snippet}

<Story name="Two panes" asChild play={playKeyboard}>
	<div class="frame">
		<SplitPane
			class="fill"
			bind:sizes
			pane={summary}
			aria-label="Files and editor"
			panes={[
				{ id: 'files', label: 'Files', size: 30, min: 15 },
				{ id: 'editor', label: 'Editor' }
			]}
			onresize={({ source }) => (events = [`resize (${source})`, ...events.slice(0, 2)])}
			onresizeend={({ source }) => (events = [`resizeend (${source})`, ...events.slice(0, 2)])}
		/>
	</div>
	<p>Drag the line, or focus it and use the arrow keys, Home and End.</p>
	<p>sizes: {JSON.stringify(sizes ?? {})}</p>
	<ul>
		{#each events as event, index (index)}<li>{event}</li>{/each}
	</ul>
</Story>

<Story name="Three panes" asChild>
	<div class="frame">
		<SplitPane
			class="fill"
			pane={summary}
			panes={[
				{ id: 'files', label: 'Files', size: 20 },
				{ id: 'editor', label: 'Editor', size: 55 },
				{ id: 'outline', label: 'Outline', size: 25 }
			]}
		/>
	</div>
	<p>A separator that reaches a pane's limit pushes the next pane along.</p>
</Story>

<Story name="Vertical" asChild play={playVertical}>
	<div class="frame">
		<SplitPane
			style="height: 200px"
			pane={summary}
			orientation="vertical"
			panes={[
				{ id: 'editor', label: 'Editor', size: 65 },
				{ id: 'terminal', label: 'Terminal' }
			]}
		/>
	</div>
	<p>A vertical SplitPane needs a height from its parent.</p>
</Story>

<Story name="Pixel limits" asChild play={playPixels}>
	<div class="frame">
		<SplitPane
			class="fill"
			pane={summary}
			panes={[
				{ id: 'files', label: 'Files', size: 30, min: '160px', max: '320px' },
				{ id: 'editor', label: 'Editor', min: 30 }
			]}
		/>
	</div>
	<p>Files stays between 160px and 320px at any width; Editor keeps at least 30%.</p>
</Story>

<Story name="Collapsible" asChild play={playCollapsible}>
	<div class="frame">
		<SplitPane
			style="height: 200px"
			bind:collapsed
			pane={summary}
			panes={[
				{ id: 'sidebar', label: 'Sidebar', size: 25, min: '120px', collapsible: true },
				{ id: 'editor', label: 'Editor', min: 20 },
				{ id: 'inspector', label: 'Inspector', size: 25, min: '120px', collapsible: true }
			]}
		/>
	</div>
	<p>
		Drag a line past half the smallest size of the pane beside it, or focus the line and press
		Enter.
	</p>
	<p>
		<button type="button" onclick={() => (collapsed = [])}>Open all</button>
		collapsed: {JSON.stringify(collapsed)}
	</p>
</Story>

<Story name="Nested" asChild play={playNested}>
	<div class="frame">
		<SplitPane
			style="height: 200px"
			aria-label="Workspace"
			panes={[
				{ id: 'files', label: 'Files', size: 25 },
				{ id: 'main', label: 'Main' }
			]}
		>
			{#snippet pane(entry, state)}
				{#if entry.id === 'main'}
					<SplitPane
						aria-label="Editor and terminal"
						orientation="vertical"
						pane={summary}
						panes={[
							{ id: 'editor', label: 'Editor', size: 70 },
							{ id: 'terminal', label: 'Terminal' }
						]}
					/>
				{:else}
					{@render summary(entry, state)}
				{/if}
			{/snippet}
		</SplitPane>
	</div>
</Story>

<Story name="Disabled" asChild play={playDisabled}>
	<div class="frame">
		<SplitPane
			class="fill"
			pane={summary}
			disabled
			panes={[
				{ id: 'files', label: 'Files', size: 30 },
				{ id: 'editor', label: 'Editor' }
			]}
		/>
	</div>
	<p>The separator is out of the tab order and shows no resize cursor.</p>
</Story>

<style>
	.frame {
		width: min(640px, 90vw);
		height: 200px;
		border: 1px solid var(--border);
	}

	.frame > :global(.fill) {
		height: 100%;
	}

	.pane {
		display: flex;
		gap: var(--space-2, 0.5rem);
		padding: var(--space-2, 0.5rem) var(--space-3, 0.75rem);
	}

	p,
	ul {
		margin: var(--space-2, 0.5rem) 0 0;
	}
</style>
