<script lang="ts">
	import { untrack } from 'svelte';
	import Popover from './Popover.svelte';
	import type { PopoverOpenChangeEvent } from './types.js';
	import type { FloatingPlacement } from '../../floating/index.js';

	type Props = {
		initialOpen?: boolean | 'undefined';
		disabled?: boolean;
		activation?: 'click' | 'hover' | 'none';
		placement?: FloatingPlacement;
		autoFocus?: boolean;
		closeOnEscape?: boolean;
		closeOnOutside?: boolean;
		inDialog?: boolean;
		nested?: boolean;
		hiddenFirst?: boolean;
		labelling?: 'label' | 'labelledby';
		onhostdialogclose?: () => void;
		onopenchange?: (event: PopoverOpenChangeEvent) => void;
	};

	let {
		initialOpen = false,
		disabled = false,
		activation = 'click',
		placement = 'bottom',
		autoFocus = true,
		closeOnEscape = true,
		closeOnOutside = true,
		inDialog = false,
		nested = false,
		hiddenFirst = false,
		labelling,
		onhostdialogclose,
		onopenchange
	}: Props = $props();
	let open = $state<boolean | undefined>(
		untrack(() => (initialOpen === 'undefined' ? undefined : initialOpen))
	);
	let dialog = $state.raw<HTMLDialogElement>();
	let pressedOpen: boolean | undefined;

	$effect(() => {
		if (inDialog) dialog?.showModal();
	});
</script>

{#snippet popover()}
	<Popover
		bind:open
		{disabled}
		{autoFocus}
		{closeOnEscape}
		{closeOnOutside}
		{placement}
		{onopenchange}
		class="custom-panel"
		data-testid="panel"
		aria-label={labelling === 'label' ? 'Custom name' : undefined}
		aria-labelledby={labelling === 'labelledby' ? 'outside-name' : undefined}
	>
		{#snippet trigger({ attachment, show, close, toggle })}
			<button
				type="button"
				style="margin: 200px"
				onclick={activation === 'click' ? toggle : undefined}
				onpointerenter={activation === 'hover' ? show : undefined}
				onpointerleave={activation === 'hover' ? close : undefined}
				{@attach attachment}
			>
				Account actions
			</button>
		{/snippet}
		{#snippet content({ close })}
			<p>Manage this account</p>
			{#if hiddenFirst}<input type="hidden" name="token" value="x" />{/if}
			<input aria-label="Note" />
			<button type="button" onclick={close}>Close panel</button>
			{#if nested}
				<Popover>
					{#snippet trigger({ attachment, toggle })}
						<button type="button" onclick={toggle} {@attach attachment}>More options</button>
					{/snippet}
					{#snippet content()}
						<button type="button">Inner action</button>
					{/snippet}
				</Popover>
			{/if}
		{/snippet}
	</Popover>
{/snippet}

{#if inDialog}
	<dialog
		bind:this={dialog}
		aria-label="Host dialog"
		onkeydown={(event) => {
			// As the kit's Dialog: a handled Escape is not the dialog's.
			if (event.key === 'Escape' && !event.defaultPrevented) onhostdialogclose?.();
		}}
	>
		{@render popover()}
	</dialog>
{:else}
	{@render popover()}
{/if}

<span id="outside-name">Outside name</span>
<output data-testid="state">{String(open)}</output>
<button type="button" onclick={() => (open = true)}>External open</button>
<button type="button" onclick={() => (open = false)}>External close</button>
<!-- The outside press already light-dismissed the panel when this click lands, so the toggle reads
	the state from the start of the press. -->
<button
	type="button"
	onpointerdown={() => (pressedOpen = Boolean(open))}
	onclick={() => {
		open = !(pressedOpen ?? open);
		pressedOpen = undefined;
	}}
>
	External toggle
</button>
<button type="button" data-testid="outside">Outside target</button>
