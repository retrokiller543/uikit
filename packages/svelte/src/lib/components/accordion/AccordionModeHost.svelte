<script lang="ts">
	import Accordion from './Accordion.svelte';

	const items = [
		{ value: 'a', label: 'Alpha', content: 'Alpha panel' },
		{ value: 'b', label: 'Beta', content: 'Beta panel' }
	];

	let { multiple = false }: { multiple?: boolean } = $props();
</script>

<!-- Uncontrolled and spread-free, so only the mode changes between renders. -->
<Accordion {items} multiple={multiple as false} defaultValue="a" />
