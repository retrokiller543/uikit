<script lang="ts">
	import Dialog from './Dialog.svelte';
	import type { DialogOpenChangeEvent } from './types.js';

	let { onopenchange }: { onopenchange?: (event: DialogOpenChangeEvent) => void } = $props();
	let open = $state(false);
</script>

<svelte:boundary>
	<button type="button" onclick={() => (open = true)}>Open failing dialog</button>
	<Dialog bind:open {onopenchange} title="Unavailable" body={content} />

	{#snippet failed(error)}
		<output data-testid="error">{error instanceof Error ? error.message : String(error)}</output>
	{/snippet}
</svelte:boundary>

{#snippet content()}Modal content{/snippet}
