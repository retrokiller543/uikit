<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Breadcrumbs } from '@tosic/uikit-svelte/breadcrumbs';

	const { Story } = defineMeta({
		title: 'Components/Breadcrumbs',
		component: Breadcrumbs,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	const trail = [
		{ id: 'home', label: 'Home', href: '#home' },
		{ id: 'accounts', label: 'Accounts', href: '#accounts' },
		{ id: 'checking', label: 'Checking account' }
	];
	const explicit = [
		{ id: 'home', label: 'Home', href: '#home' },
		{ id: 'accounts', label: 'Accounts', href: '#accounts', current: true },
		{ id: 'checking', label: 'Checking account', href: '#checking' }
	];
	const typed = [
		{ id: 'home', label: 'Home', href: '#home', icon: '⌂' },
		{ id: 'reports', label: 'Reports', href: '#reports', icon: '▤' },
		{ id: 'annual', label: 'Annual report', icon: '★' }
	];
</script>

<Story name="Default" asChild>
	<Breadcrumbs aria-label="Breadcrumb" items={trail} />
</Story>

<Story name="Explicit current item" asChild>
	<Breadcrumbs aria-label="Breadcrumb" items={explicit} />
</Story>

<Story name="Templates" asChild>
	<Breadcrumbs aria-label="Breadcrumb" items={typed}>
		{#snippet item(entry, { current })}
			<span aria-hidden="true">{entry.icon}</span>
			{entry.label}{current ? ' (you are here)' : ''}
		{/snippet}
		{#snippet separator()}›{/snippet}
	</Breadcrumbs>
</Story>
