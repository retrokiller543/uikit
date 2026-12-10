<script lang="ts">
	import Breadcrumbs from '../breadcrumbs/Breadcrumbs.svelte';
	import PageHeader from './PageHeader.svelte';

	const pageTitle = 'A deliberately long account title that must wrap without pushing actions away';
</script>

<PageHeader id="header" class="custom-header" data-testid="root">
	{#snippet breadcrumbs()}
		<Breadcrumbs aria-label="Page location" items={[{ id: 'home', label: 'Home', href: '/' }]} />
	{/snippet}
	{#snippet eyebrow()}Banking{/snippet}
	{#snippet title()}<h1>{pageTitle}</h1>{/snippet}
	{#snippet description()}Everyday spending.{/snippet}
	{#snippet metadata()}Updated today{/snippet}
	{#snippet actions()}<button type="button">Export</button>{/snippet}
</PageHeader>
