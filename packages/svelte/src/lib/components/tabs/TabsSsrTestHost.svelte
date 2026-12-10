<script lang="ts">
	import Tabs from './Tabs.svelte';

	const items = [
		{ id: 'disabled', label: 'Disabled', disabled: true },
		{ id: 'overview', label: 'Overview' },
		{ id: 'activity', label: 'Activity' }
	] as const;
	let bound = $state<'overview' | 'activity' | 'disabled' | undefined>('disabled');
</script>

<Tabs
	{items}
	listProps={{ 'aria-label': 'Default' }}
	panelMount="active"
	defaultValue="activity"
	indicator
>
	{#snippet panel(item)}<span>{item.label} default panel</span>{/snippet}
</Tabs>

<Tabs {items} listProps={{ 'aria-label': 'Controlled' }} value="overview">
	{#snippet panel(item)}<span>{item.label} controlled panel</span>{/snippet}
</Tabs>

<Tabs {items} listProps={{ 'aria-label': 'Fallback' }} panelMount="lazy" bind:value={bound}>
	{#snippet panel(item)}<span>{item.label} fallback panel</span>{/snippet}
</Tabs>
