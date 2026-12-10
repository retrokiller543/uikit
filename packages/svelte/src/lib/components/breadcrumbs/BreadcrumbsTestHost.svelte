<script lang="ts">
	import Breadcrumbs from './Breadcrumbs.svelte';

	const items = [
		{ id: 'home', label: 'Home', href: '/', kind: 'root' as const },
		{ id: 'accounts', label: 'Accounts', href: '/accounts', kind: 'collection' as const },
		{ id: 'checking', label: 'Checking account', kind: 'detail' as const }
	] as const;
</script>

<Breadcrumbs {items} aria-label="Templated breadcrumb" data-testid="root">
	{#snippet item(entry, { id, index, count, current })}
		<strong
			data-template-item={id}
			data-kind={entry.kind}
			data-index={index}
			data-count={count}
			data-is-current={current}
		>
			{entry.label}
		</strong>
	{/snippet}

	{#snippet separator({ index, previousItem, nextItem })}
		<span data-template-separator={index} data-previous={previousItem.id} data-next={nextItem.id}>
			→
		</span>
	{/snippet}
</Breadcrumbs>
