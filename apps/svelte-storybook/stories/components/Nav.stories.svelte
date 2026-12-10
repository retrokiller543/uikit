<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Nav } from '@tosic/uikit-svelte/nav';

	const { Story } = defineMeta({
		title: 'Components/Nav',
		component: Nav,
		tags: ['autodocs'],
		argTypes: { orientation: { control: 'select', options: ['vertical', 'horizontal'] } }
	});
</script>

<script lang="ts">
	let imports = $state(0);

	const groups = $derived([
		{
			id: 'ledger',
			label: 'Ledger',
			items: [
				{ id: 'overview', label: 'Overview', href: '#overview', current: true },
				{
					id: 'accounts',
					label: 'Accounts',
					href: '#accounts',
					description: 'Checking and savings'
				},
				{
					id: 'import',
					label: `Import (${imports})`,
					onclick: () => (imports += 1)
				},
				{
					id: 'reports',
					label: 'Reports',
					href: '#reports',
					disabled: true,
					reason: 'Reports need an upgrade'
				}
			]
		},
		{
			id: 'tools',
			label: 'Tools',
			collapsible: true,
			items: [
				{ id: 'rules', label: 'Rules', href: '#rules' },
				{ id: 'tags', label: 'Tags', href: '#tags' }
			]
		},
		{
			id: 'archive',
			label: 'Archive',
			collapsible: true,
			defaultOpen: false,
			items: [{ id: 'old', label: 'Closed books', href: '#old' }]
		}
	]);
	const counted = [
		{
			id: 'inbox',
			label: 'Mailbox',
			items: [
				{ id: 'inbox', label: 'Inbox', href: '#inbox', current: true, icon: '✉', count: 12 },
				{ id: 'sent', label: 'Sent', href: '#sent', icon: '➤', count: 0 }
			]
		}
	];
	const sections = ['Accounts', 'Budgets', 'Reports'].map((label) => ({
		id: label.toLowerCase(),
		label,
		items: [{ id: 'overview', label: `${label} overview`, href: `#${label.toLowerCase()}` }]
	}));
</script>

<Story name="Default" args={{ orientation: 'vertical' }}>
	{#snippet template(args)}
		<Nav aria-label="Main" {groups} orientation={args.orientation} />
	{/snippet}
</Story>

<Story name="Icons and badges" asChild>
	<Nav aria-label="Mailbox" groups={counted}>
		{#snippet icon(entry)}{entry.icon}{/snippet}
		{#snippet badge(entry)}{entry.count}{/snippet}
	</Nav>
</Story>

<Story name="Horizontal" asChild>
	<Nav aria-label="Sections" groups={sections} orientation="horizontal" />
</Story>
