<script lang="ts">
	import { untrack } from 'svelte';
	import Dialog from './Dialog.svelte';
	import type { DialogCloseRequestEvent, DialogProps } from './types.js';

	type Props = Partial<DialogProps> & {
		/** Starts bound to `undefined` instead of `false`. */
		unset?: boolean;
		/** Prevents every close request. */
		preventClose?: boolean;
	};

	let { unset = false, preventClose = false, onrequestclose, ...props }: Props = $props();
	let open = $state<boolean | undefined>(untrack(() => unset) ? undefined : false);

	function request(event: DialogCloseRequestEvent): void {
		if (preventClose) event.preventDefault();
		onrequestclose?.(event);
	}
</script>

<button type="button" onclick={() => (open = true)}>Open externally</button>
<button type="button" onclick={() => (open = false)}>Close externally</button>

<input aria-label="Outside field" />

<Dialog bind:open data-testid="dialog" class="custom" {...props} onrequestclose={request}>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Edit account</button>
	{/snippet}
	{#snippet title()}Edit account{/snippet}
	{#snippet description()}Change the account display name.{/snippet}
	{#snippet body()}
		<label>Account name <input value="Everyday account" /></label>
		<div popover="auto" data-testid="inner-popover"><button type="button">In popover</button></div>
		<form method="dialog">
			<button value="native">Submit natively</button>
		</form>
	{/snippet}
	{#snippet footer({ close, requestClose })}
		<button type="button" onclick={() => requestClose('requested')}>Request close</button>
		<button type="button" onclick={() => close('cancel')}>Cancel</button>
		<button type="button" onclick={() => close('saved')}>Save</button>
	{/snippet}
</Dialog>

<output data-testid="state">{open === undefined ? 'unset' : open ? 'open' : 'closed'}</output>
