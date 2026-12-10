<script lang="ts">
	import Nav from './Nav.svelte';
</script>

<Nav
	aria-label="SSR nav"
	groups={[
		{
			id: 'main',
			label: 'Main',
			items: [{ id: 'home', label: 'Home', href: '/', current: true }]
		},
		{
			id: 'more',
			label: 'More',
			collapsible: true,
			defaultOpen: false,
			items: [{ id: 'about', label: 'About', href: '/about' }]
		}
	]}
/>
