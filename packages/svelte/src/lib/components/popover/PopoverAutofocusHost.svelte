<script lang="ts">
	import Popover from './Popover.svelte';

	let { mode }: { mode: 'marked' | 'none' } = $props();
</script>

<Popover>
	{#snippet trigger({ attachment, toggle })}
		<button type="button" onclick={toggle} {@attach attachment}>Open</button>
	{/snippet}
	{#snippet content()}
		{#if mode === 'marked'}
			<button type="button">First</button>
			<!-- svelte-ignore a11y_autofocus -->
			<button type="button" autofocus>Preferred</button>
		{:else}
			<p>Nothing to focus</p>
		{/if}
	{/snippet}
</Popover>
