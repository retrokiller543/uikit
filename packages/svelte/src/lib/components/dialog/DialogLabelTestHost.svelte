<script lang="ts">
	import Dialog from './Dialog.svelte';
</script>

<Dialog
	id="reconciliation"
	open
	title="Reconcile account"
	description="Match the statement."
	body={content}
/>

{#snippet content()}Dialog content{/snippet}
