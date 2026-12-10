<script lang="ts">
	import PageHeader from './PageHeader.svelte';
</script>

<PageHeader>
	{#snippet title()}<h1>Accounts</h1>{/snippet}
	{#snippet actions()}<button type="button">Export</button>{/snippet}
</PageHeader>
