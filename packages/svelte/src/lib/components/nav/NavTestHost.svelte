<script lang="ts">
	import Nav from './Nav.svelte';
	import type { NavGroup } from './types.js';

	type Item = NavGroup['items'][number] & { count?: number };
	type Group = Omit<NavGroup, 'items'> & { items: Item[] };

	type Props = {
		/** Render the `item`, `icon` and `badge` snippets. */
		custom?: boolean;
		orientation?: 'vertical' | 'horizontal';
		onaction?: (event: MouseEvent) => void;
	};

	let { custom = false, orientation, onaction }: Props = $props();

	const groups: Group[] = [
		{
			id: 'ledger',
			label: 'Ledger',
			items: [
				{
					id: 'overview',
					label: 'Overview',
					href: '/',
					current: true,
					description: 'Everything',
					count: 4
				},
				{ id: 'accounts', label: 'Accounts', href: '/accounts', count: 0 },
				{ id: 'import', label: 'Import', href: '/import', onclick: (event) => onaction?.(event) },
				{ id: 'export', label: 'Export' },
				{
					id: 'locked',
					label: 'Locked',
					href: '/locked',
					disabled: true,
					reason: 'Requires an upgrade'
				}
			]
		},
		{
			id: 'tools',
			label: 'Tools',
			collapsible: true,
			items: [{ id: 'rules', label: 'Rules', href: '/rules' }]
		},
		{
			id: 'closed',
			label: 'Archive',
			collapsible: true,
			defaultOpen: false,
			items: [{ id: 'old', label: 'Old books', href: '/old' }]
		}
	];
</script>

{#if custom}
	<Nav {groups} {orientation} aria-label="Main navigation" data-testid="root" class="custom-nav">
		{#snippet item(entry, state)}
			<em data-template-item={entry.id} data-is-current={state.current}>{entry.label}</em>
		{/snippet}
		{#snippet icon(entry)}<i data-template-icon={entry.id}></i>{/snippet}
		{#snippet badge(entry)}<b data-template-badge={entry.id}>{entry.count}</b>{/snippet}
	</Nav>
{:else}
	<Nav {groups} {orientation} aria-label="Main navigation" data-testid="root" class="custom-nav" />
{/if}
