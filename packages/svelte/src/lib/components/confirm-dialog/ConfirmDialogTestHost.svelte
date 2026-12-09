<script lang="ts">
	import ConfirmDialog from './ConfirmDialog.svelte';
	import type { ConfirmDialogProps } from './types.js';

	type Props = Partial<ConfirmDialogProps> & { onsubmit?: (event: SubmitEvent) => void };

	let { onsubmit, ...props }: Props = $props();
	let open = $state(false);
</script>

<form {onsubmit} data-testid="outer-form">
	<ConfirmDialog
		bind:open
		confirmLabel="Delete permanently"
		cancelLabel="Keep account"
		data-testid="dialog"
		class="custom"
		{...props}
	>
		{#snippet trigger({ attachment })}
			<button type="button" {@attach attachment}>Delete account</button>
		{/snippet}
		{#snippet title()}Delete Everyday account?{/snippet}
		{#snippet description()}This permanently removes access to the account.{/snippet}
		<p>Transactions remain in the audit log.</p>
	</ConfirmDialog>
</form>

<output data-testid="state">{open ? 'open' : 'closed'}</output>
