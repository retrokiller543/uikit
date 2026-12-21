<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Dialog } from '@tosic/uikit-svelte/dialog';
	import { Toaster, createToaster, toast } from '@tosic/uikit-svelte/toast';
	import {
		later,
		playDialog,
		playKeepOpen,
		playLimit,
		playSnippets,
		playStack,
		playSwipe,
		playUndo,
		playVariants
	} from './Toast.play.js';
	import type {
		ToastItemState,
		ToastLayout,
		ToastPosition,
		ToastVariant
	} from '@tosic/uikit-svelte/toast';

	const { Story } = defineMeta({
		title: 'Components/Toast',
		component: Toaster,
		tags: ['autodocs']
	});

	const positions = [
		'top-start',
		'top-center',
		'top-end',
		'bottom-start',
		'bottom-center',
		'bottom-end'
	] as const satisfies readonly ToastPosition[];
	const glyphs: Record<ToastVariant, string> = {
		neutral: 'i',
		info: 'i',
		success: '✓',
		warning: '!',
		danger: '×'
	};
</script>

<script lang="ts">
	// A Docs page shows every story at once, so each story has its own store and Toaster, and a
	// story's buttons never fill another story's toasts. Only the first story uses the shared `toast`
	// and the default `F8` hotkey; every other Toaster passes `hotkey={null}`, otherwise each `F8`
	// press would focus the newest toast of all of them.
	const variantsStore = createToaster();
	const undoStore = createToaster();
	const promiseStore = createToaster();
	const positionsStore = createToaster();
	const limitStore = createToaster();
	const layoutStore = createToaster();
	const swipeStore = createToaster();
	const snippetsStore = createToaster();
	const dialogStore = createToaster();
	const keepStore = createToaster();

	let saved = $state(true);
	let attempts = $state(0);
	let dialogOpen = $state(false);
	let position = $state<ToastPosition>('bottom-end');
	let layout = $state<ToastLayout>('stack');
	let counter = 0;

	function undo(): void {
		saved = true;
		undoStore('Change undone', { variant: 'info' });
	}

	function deleteItem(): void {
		saved = false;
		undoStore.success('Item deleted', {
			description: 'It is gone from your list.',
			action: { label: 'Undo', onclick: undo }
		});
	}

	function save(shouldFail: boolean): void {
		promiseStore
			.promise(
				later(1500, () => {
					if (shouldFail) throw new Error('Disk full');

					return 'report.pdf';
				}),
				{
					loading: 'Saving report…',
					success: (name) => ({ title: `Saved ${name}`, description: 'Stored in Documents.' }),
					error: (error) => ({
						title: 'Could not save',
						description: error instanceof Error ? error.message : 'Unknown error'
					})
				}
			)
			.catch(() => {});
	}

	function retry(): void {
		const id = keepStore.error('Upload failed', {
			description: 'The connection dropped.',
			action: {
				label: 'Retry',
				onclick: (event) => {
					event.preventDefault();
					attempts += 1;
					keepStore.update(id, {
						description: `Retried ${attempts} time${attempts === 1 ? '' : 's'}.`
					});
				}
			}
		});
	}

	function addThree(): void {
		layoutStore('Backup finished', {
			description: 'All 240 files are safe, and 12 of them are new.'
		});
		layoutStore.info('Update ready');
		layoutStore.success('Profile saved', { action: { label: 'View' } });
	}

	function addMany(): void {
		for (let index = 0; index < 4; index += 1) {
			counter += 1;
			limitStore.info(`Message ${counter}`, { duration: Infinity });
		}
	}
</script>

{#snippet badge()}<span aria-hidden="true">★</span>{/snippet}
{#snippet banner({ toast: entry, dismiss }: ToastItemState)}
	<div data-ui-toast-title>{entry.title}</div>
	<div data-ui-toast-description>{entry.data}</div>
	<button type="button" onclick={dismiss}>Got it</button>
{/snippet}

<Story name="Basic and the shared toast" asChild>
	<div class="frame">
		<p>These use the shared <code>toast</code>. Press <kbd>F8</kbd> to focus the newest toast.</p>
		<div class="row">
			<button type="button" onclick={() => toast('Settings saved')}>Plain</button>
			<button
				type="button"
				onclick={() =>
					toast('Settings saved', { description: 'Your changes apply to every device.' })}
			>
				With a description
			</button>
			<button type="button" onclick={() => toast.dismiss()}>Dismiss all</button>
		</div>
		<Toaster />
	</div>
</Story>

<Story name="Variants" asChild play={playVariants}>
	<div class="frame">
		<div class="row">
			<button type="button" onclick={() => variantsStore('Neutral')}>Neutral</button>
			<button type="button" onclick={() => variantsStore.info('Info', { description: 'FYI.' })}>
				Info
			</button>
			<button type="button" onclick={() => variantsStore.success('Success')}>Success</button>
			<button type="button" onclick={() => variantsStore.warning('Warning')}>Warning</button>
			<button
				type="button"
				onclick={() => variantsStore.error('Error', { announcement: 'assertive' })}
			>
				Error (assertive)
			</button>
			<button type="button" onclick={() => variantsStore.loading('Working…')}>Loading</button>
			<button
				type="button"
				onclick={() =>
					variantsStore.warning('A title that is long enough to wrap onto several lines', {
						description: 'https://example.com/an/unbroken/path/that/never/breaks/for/anyone/ever',
						action: { label: 'Review' },
						cancel: { label: 'Later' }
					})}
			>
				Long text
			</button>
			<button type="button" onclick={() => variantsStore.dismiss()}>Dismiss all</button>
		</div>
		<Toaster toaster={variantsStore} layout="list" duration={Infinity} limit={10} hotkey={null} />
	</div>
</Story>

<Story name="Action with Undo" asChild play={playUndo}>
	<div class="frame">
		<p>A toast with an action stays until it is dismissed. Status: {saved ? 'kept' : 'deleted'}.</p>
		<button type="button" onclick={deleteItem}>Delete item</button>
		<Toaster toaster={undoStore} hotkey={null} />
	</div>
</Story>

<Story name="Promise" asChild>
	<div class="frame">
		<p>One toast goes from loading to success or error.</p>
		<div class="row">
			<button type="button" onclick={() => save(false)}>Save and succeed</button>
			<button type="button" onclick={() => save(true)}>Save and fail</button>
		</div>
		<Toaster toaster={promiseStore} hotkey={null} />
	</div>
</Story>

<Story name="Positions" asChild>
	<div class="frame">
		<p>Six places, logical, so they follow right-to-left.</p>
		<label>
			Position
			<select bind:value={position}>
				{#each positions as value (value)}<option {value}>{value}</option>{/each}
			</select>
		</label>
		<div class="row">
			<button type="button" onclick={() => positionsStore.info(`Toast at ${position}`)}>
				Show toast
			</button>
			<button
				type="button"
				onclick={() => positionsStore.success('Fresh toast', { description: position })}
			>
				Show another
			</button>
		</div>
		<Toaster toaster={positionsStore} {position} hotkey={null} />
	</div>
</Story>

<Story name="Stack and list" asChild play={playStack}>
	<div class="frame">
		<p>A stack piles the toasts up and spreads them out on hover and focus.</p>
		<label>
			Layout
			<select bind:value={layout}>
				<option value="stack">stack</option>
				<option value="list">list</option>
			</select>
		</label>
		<button type="button" onclick={addThree}>Add three toasts</button>
		<Toaster toaster={layoutStore} {layout} duration={Infinity} hotkey={null} />
	</div>
</Story>

<Story name="Swipe" asChild play={playSwipe}>
	<div class="frame">
		<p>Drag a toast toward the edges it sits at. <code>dismissible: false</code> holds it.</p>
		<div class="row">
			<button type="button" onclick={() => swipeStore('Not me', { dismissible: false })}>
				Fixed toast
			</button>
			<button type="button" onclick={() => swipeStore.info('Swipe me right or down')}>
				Swipeable toast
			</button>
		</div>
		<Toaster toaster={swipeStore} duration={Infinity} hotkey={null} />
	</div>
</Story>

<Story name="Limit" asChild play={playLimit}>
	<div class="frame">
		<p>At most two toasts show. Older ones wait hidden with their timers paused.</p>
		<div class="row">
			<button type="button" onclick={addMany}>Add four toasts</button>
			<button type="button" onclick={() => limitStore.dismiss()}>Dismiss all</button>
		</div>
		<output>{limitStore.toasts.length} open</output>
		<Toaster toaster={limitStore} duration={Infinity} limit={2} hotkey={null} />
	</div>
</Story>

<Story name="Content, item and icon snippets" asChild play={playSnippets}>
	<div class="frame">
		<p>The Toaster's <code>item</code> and <code>icon</code> snippets apply to every toast.</p>
		<div class="row">
			<button type="button" onclick={() => snippetsStore.success('Synced')}>Item and icon</button>
			<button
				type="button"
				onclick={() => snippetsStore.warning('Starred', { icon: badge, description: 'Own icon.' })}
			>
				Own icon
			</button>
			<button
				type="button"
				onclick={() =>
					snippetsStore.custom(banner, {
						title: 'Custom content',
						data: 'Comes from toast.custom.'
					})}
			>
				Custom content
			</button>
		</div>
		<Toaster toaster={snippetsStore} layout="list" duration={Infinity} hotkey={null}>
			{#snippet icon(entry)}<span aria-hidden="true">
					{glyphs[entry.variant ?? 'neutral']}
				</span>{/snippet}
			{#snippet item({ toast: entry })}
				<div data-ui-toast-title>{entry.title}!</div>
				{#if entry.description}<div data-ui-toast-description>{entry.description}</div>{/if}
			{/snippet}
		</Toaster>
	</div>
</Story>

<Story name="Over a modal dialog" asChild play={playDialog}>
	<div class="frame">
		<p>Toasts stay visible and clickable above an open modal dialog.</p>
		<button type="button" onclick={() => (dialogOpen = true)}>Open dialog</button>
		<Dialog
			bind:open={dialogOpen}
			title="Review changes"
			description="Toasts appear above this dialog."
		>
			{#snippet body()}
				<button
					type="button"
					onclick={() =>
						dialogStore.info('Draft saved', { description: 'From inside the dialog.' })}
				>
					Show a toast
				</button>
			{/snippet}
			{#snippet footer({ close })}
				<button type="button" onclick={() => close()}>Close</button>
			{/snippet}
		</Dialog>
		<Toaster toaster={dialogStore} duration={Infinity} hotkey={null} />
	</div>
</Story>

<Story name="Action that keeps its toast open" asChild play={playKeepOpen}>
	<div class="frame">
		<p>Retry calls <code>preventDefault()</code> and updates the toast instead of closing it.</p>
		<button type="button" onclick={retry}>Start upload</button>
		<Toaster toaster={keepStore} hotkey={null} />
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

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	p {
		margin: 0;
	}
</style>
