<script lang="ts">
	import { tick } from 'svelte';
	import { floatingLayer } from './floatingLayer.svelte.js';
	import type { FloatingDismissSource, FloatingLayerMode, FloatingPlacement } from './types.js';

	type Props = {
		open?: boolean;
		placement?: FloatingPlacement;
		mode?: FloatingLayerMode;
		/** Renders the parent layer only while open instead of keeping it hidden. */
		conditional?: boolean;
		inDialog?: boolean;
		ondismiss?: (layer: 'parent' | 'child', source: FloatingDismissSource) => void;
	};

	let {
		open = false,
		placement = 'bottom',
		mode = 'auto',
		conditional = false,
		inDialog = false,
		ondismiss
	}: Props = $props();
	let childOpen = $state(false);
	let dialog = $state.raw<HTMLDialogElement>();
	let trigger = $state.raw<HTMLButtonElement>();
	let childTrigger = $state.raw<HTMLButtonElement>();
	let childItem = $state.raw<HTMLButtonElement>();

	async function toggleChild(): Promise<void> {
		childOpen = !childOpen;
		await tick();
		if (childOpen) childItem?.focus();
	}
</script>

{#snippet layers()}
	<button
		type="button"
		style="margin: 160px"
		aria-expanded={open}
		bind:this={trigger}
		onclick={() => (open = !open)}
	>
		Parent trigger
	</button>
	{#if !conditional || open}
		<div
			role="dialog"
			aria-label="Parent"
			popover={mode}
			data-testid="parent"
			data-ui-floating-layer
			data-kind="popover"
			{@attach floatingLayer(() => ({
				anchor: trigger,
				open,
				mode,
				placement,
				onDismiss: (source) => {
					open = false;
					ondismiss?.('parent', source);
				}
			}))}
		>
			<div data-ui-floating-content>
				<button type="button">Inside parent</button>
				<button
					type="button"
					aria-expanded={childOpen}
					bind:this={childTrigger}
					onclick={toggleChild}
				>
					Child trigger
				</button>
				<div
					role="menu"
					popover="auto"
					data-testid="child"
					data-ui-floating-layer
					data-kind="menu"
					{@attach floatingLayer(() => ({
						anchor: childTrigger,
						open: childOpen,
						placement: 'right',
						onDismiss: (source) => {
							childOpen = false;
							ondismiss?.('child', source);
						}
					}))}
				>
					<button type="button" role="menuitem" bind:this={childItem}>Child item</button>
				</div>
			</div>
			<span data-ui-floating-arrow aria-hidden="true"></span>
		</div>
	{/if}
{/snippet}

{#if inDialog}
	<button type="button" onclick={() => dialog?.showModal()}>Open dialog</button>
	<dialog aria-label="Host dialog" bind:this={dialog}>
		{@render layers()}
	</dialog>
{:else}
	{@render layers()}
{/if}
<button type="button">Outside</button>
<p>Outside text</p>
