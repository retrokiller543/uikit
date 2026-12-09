<script lang="ts">
	import ConfirmDialog from './ConfirmDialog.svelte';

	let open = $state(false);
</script>

<ConfirmDialog
	bind:open
	confirmLabel="Delete permanently"
	cancelLabel="Keep account"
	title="Delete Everyday account?"
	description="This permanently removes access to the account."
>
	{#snippet trigger({ attachment })}
		<button type="button" {@attach attachment}>Delete account</button>
	{/snippet}
</ConfirmDialog>
