<script lang="ts">
	import Disclosure from './Disclosure.svelte';
</script>

<Disclosure defaultOpen>
	{#snippet trigger({ props, toggle })}
		<button {...props} onclick={toggle}>Server details</button>
	{/snippet}
	<p>Server content</p>
</Disclosure>
