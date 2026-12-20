<script lang="ts">
	import Dialog from '../dialog/Dialog.svelte';
	import Toaster from './Toaster.svelte';
	import type { ToasterProps } from './types.js';

	type Props = ToasterProps & {
		/** Uses the host's `item` snippet. */
		withItem?: boolean;
		/** Uses the host's `icon` snippet. */
		withIcon?: boolean;
		/** Runs when the form around the Toaster is submitted. */
		onformsubmit?: () => void;
	};

	let { withItem = false, withIcon = false, onformsubmit, ...props }: Props = $props();
	let outer = $state(false);
	let inner = $state(false);

	function submit(event: SubmitEvent): void {
		event.preventDefault();
		onformsubmit?.();
	}
</script>

{#snippet hostItem({
	toast,
	dismiss
}: {
	toast: { title?: string; data?: unknown };
	dismiss: () => void;
})}
	<em>{toast.title} for {toast.data}</em>
	<button type="button" onclick={dismiss}>Got it</button>
{/snippet}
{#snippet hostIcon(toast: { variant?: string })}<i>icon {toast.variant}</i>{/snippet}

<button type="button" onclick={() => (outer = true)}>Open outer</button>
<input aria-label="Page field" />

<form onsubmit={submit}>
	<Toaster
		{...props}
		item={withItem ? hostItem : undefined}
		icon={withIcon ? hostIcon : undefined}
	/>
</form>

<Dialog bind:open={outer} title="Outer" closeOnOutside>
	{#snippet body()}
		<input aria-label="Outer field" />
		<button type="button" onclick={() => (inner = true)}>Open inner</button>
		<button type="button" onclick={() => (outer = false)}>Close outer</button>
	{/snippet}
</Dialog>

<Dialog bind:open={inner} title="Inner">
	{#snippet body()}
		<button type="button" onclick={() => (inner = false)}>Close inner</button>
	{/snippet}
</Dialog>
