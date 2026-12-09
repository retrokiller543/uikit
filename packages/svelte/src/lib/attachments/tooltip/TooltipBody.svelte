<!-- Renders a tooltip's snippet into the layer the attachment builds outside any template. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { content }: { content: Snippet } = $props();
</script>

{@render content()}
