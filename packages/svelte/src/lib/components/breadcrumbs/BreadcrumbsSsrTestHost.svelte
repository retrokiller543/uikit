<script lang="ts">
	import Breadcrumbs from './Breadcrumbs.svelte';

	const items = [
		{ id: 'home', label: 'Home', href: '/' },
		{ id: 'reports', label: 'Reports', href: '/reports', current: true },
		{ id: 'annual', label: 'Annual report', href: '/reports/annual' }
	] as const;
</script>

<Breadcrumbs {items} aria-label="Server breadcrumb" />
