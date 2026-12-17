<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Toolbar } from '@tosic/uikit-svelte/toolbar';

	const { Story } = defineMeta({
		title: 'Components/Toolbar',
		component: Toolbar,
		tags: ['autodocs']
	});

	const edit = [
		{ id: 'cut', label: 'Cut' },
		{ id: 'copy', label: 'Copy' },
		{ id: 'paste', label: 'Paste' },
		{ id: 'delete', label: 'Delete', disabled: true }
	];
</script>

<script lang="ts">
	let events = $state<string[]>([]);
	let items = $state([...edit]);
	let saving = $state(false);
</script>

{#snippet star()}
	<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
		<path
			d="M10 2l2.4 5 5.6.7-4.1 3.8 1 5.5L10 14.3 5.1 17l1-5.5L2 7.7 7.6 7z"
			fill="currentColor"
		/>
	</svg>
{/snippet}

<Story name="Default" asChild>
	<div class="frame">
		<Toolbar
			items={edit}
			aria-label="Edit"
			onselect={({ id, event }) => {
				events = [`${id} (${event.detail === 0 ? 'key' : 'click'})`, ...events];
			}}
		/>
		<p>Tab enters once; arrows, Home and End move.</p>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Vertical" asChild>
	<div class="frame">
		<Toolbar items={edit} aria-label="Edit" orientation="vertical" />
	</div>
</Story>

<Story name="Icons, hidden and loading items" asChild>
	<div class="frame">
		<Toolbar
			aria-label="Document"
			items={[
				{ id: 'star', label: 'Star', icon: star },
				{ id: 'save', label: 'Save', loading: saving },
				{ id: 'secret', label: 'Secret', hidden: true },
				{ id: 'share', label: 'Share' }
			]}
			onselect={async ({ id }) => {
				if (id !== 'star') return;
				saving = true;
				await new Promise((resolve) => setTimeout(resolve, 1200));
				saving = false;
			}}
		/>
		<p>Star starts Save's loading state; a loading item is skipped.</p>
	</div>
</Story>

<Story name="Item snippet" asChild>
	<div class="frame">
		<Toolbar items={edit} aria-label="Edit">
			{#snippet item(entry, state)}
				<span>{state.index + 1}. {entry.label}</span>
			{/snippet}
		</Toolbar>
	</div>
</Story>

<Story name="Errors" asChild>
	<div class="frame">
		<Toolbar
			aria-label="Failing commands"
			items={[
				{ id: 'throw', label: 'Throw' },
				{ id: 'reject', label: 'Reject' }
			]}
			onselect={({ id }) => {
				if (id === 'throw') throw new Error('It threw');
				return Promise.reject(new Error('It rejected'));
			}}
			onselecterror={(error, { id }) => {
				events = [`${id}: ${(error as Error).message}`, ...events];
			}}
		/>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Changing items" asChild>
	<div class="frame">
		<Toolbar {items} aria-label="Edit" />
		<button type="button" onclick={() => (items = items.slice(1))}>Remove first</button>
		<button type="button" onclick={() => (items = [...edit])}>Reset</button>
		<p>With focus on the removed item, focus moves to the nearest one.</p>
	</div>
</Story>

<Story name="Right to left" asChild>
	<div class="frame" dir="rtl">
		<Toolbar items={edit} aria-label="Edit" />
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

	p,
	ul {
		margin: 0;
	}
</style>
