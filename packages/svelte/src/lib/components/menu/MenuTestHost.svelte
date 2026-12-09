<script lang="ts">
	import { untrack } from 'svelte';
	import Menu from './Menu.svelte';
	import type { MenuEntry, MenuItem, MenuOpenChangeEvent, MenuSelectEvent } from './types.js';

	type Props = {
		initialOpen?: boolean | undefined;
		disabled?: boolean;
		closeOnSelect?: boolean;
		preventArchive?: boolean;
		custom?: boolean;
		inDialog?: boolean;
		extra?: boolean;
		/** Replaces the items with Save and Save as. */
		save?: boolean;
		/** Leaves out the Rename item, which holds focus when the menu opens. */
		withoutRename?: boolean;
		/** Closes the menu from outside, as a parent would. */
		forceClosed?: boolean;
		/** Renders no items at all. */
		empty?: boolean;
		/** Renders far more items than fit the viewport. */
		tall?: boolean;
		onopenchange?: (event: MenuOpenChangeEvent) => void;
		onselect?: (event: MenuSelectEvent<Action>) => void;
	};

	type Action = MenuItem & { shortcut?: string };

	let {
		initialOpen = false,
		disabled = false,
		closeOnSelect = true,
		preventArchive = false,
		custom = false,
		inDialog = false,
		extra = false,
		save = false,
		withoutRename = false,
		empty = false,
		tall = false,
		forceClosed = false,
		onopenchange,
		onselect
	}: Props = $props();
	let open = $state<boolean | undefined>(untrack(() => initialOpen));
	let dialog = $state<HTMLDialogElement>();
	let dialogClosed = $state(false);
	const items: MenuEntry<Action>[] = $derived(
		empty
			? []
			: tall
				? Array.from({ length: 80 }, (_, index) => ({
						value: `item-${index}`,
						label: `Item ${index}: a label long enough to fill a row of its own`
					}))
				: save
					? [
							{ value: 'save', label: 'Save' },
							{ value: 'save-as', label: 'Save as' }
						]
					: [
							{
								type: 'group',
								label: 'Account',
								items: [
									...(withoutRename ? [] : [{ value: 'rename', label: 'Rename', shortcut: 'R' }]),
									{ value: 'duplicate', label: 'Duplicate', disabled: true },
									{ value: 'archive', label: 'Archive', keywords: ['store'] }
								]
							},
							{ type: 'separator' },
							{ value: 'delete', label: 'Delete', variant: 'danger' },
							...(extra ? [{ value: 'export', label: 'Export' }] : [])
						]
	);

	function select(event: MenuSelectEvent<Action>): void {
		if (event.item.value === 'archive' && preventArchive) event.preventDefault();
		onselect?.(event);
	}

	$effect(() => {
		if (forceClosed) open = false;
	});

	$effect(() => {
		if (inDialog) dialog?.showModal();
	});
</script>

{#snippet menu()}
	<Menu
		bind:open
		{items}
		{disabled}
		{closeOnSelect}
		{onopenchange}
		onselect={select}
		data-testid="menu"
		class="custom-menu"
	>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Account actions</button>
		{/snippet}
		{#snippet item(action, state)}
			{#if custom}<em data-testid="custom-{action.value}">
					{action.label}
					{action.shortcut ?? ''}{state.active ? '*' : ''}
				</em>{:else}{action.label}{/if}
		{/snippet}
	</Menu>
{/snippet}

{#if inDialog}
	<dialog bind:this={dialog} aria-label="Host" onclose={() => (dialogClosed = true)}>
		{@render menu()}
		<button type="button" data-testid="in-dialog-other">Other</button>
	</dialog>
	<output data-testid="dialog-state">{dialogClosed ? 'closed' : 'open'}</output>
{:else}
	{@render menu()}
{/if}

<output data-testid="menu-state">{open ? 'open' : 'closed'}</output>
<button type="button" data-testid="outside">Outside target</button>
<button type="button" onclick={() => (open = true)}>Open externally</button>
