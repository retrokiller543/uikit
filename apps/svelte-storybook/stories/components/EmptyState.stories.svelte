<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { EmptyState } from '@tosic/uikit-svelte/empty-state';

	const { Story } = defineMeta({
		title: 'Components/EmptyState',
		component: EmptyState,
		tags: ['autodocs']
	});
</script>

<Story name="Title only" asChild>
	<EmptyState>
		{#snippet title()}<h2>No transactions yet</h2>{/snippet}
	</EmptyState>
</Story>

<Story name="Full" asChild>
	<EmptyState>
		{#snippet illustration()}
			<svg aria-hidden="true" viewBox="0 0 48 48" width="48" height="48">
				<rect
					x="6"
					y="10"
					width="36"
					height="28"
					rx="4"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
				/>
				<path d="M6 20h36" stroke="currentColor" stroke-width="2" />
			</svg>
		{/snippet}
		{#snippet title()}<h2>No transactions yet</h2>{/snippet}
		{#snippet description()}<p>Import a statement or add your first transaction.</p>{/snippet}
		{#snippet actions()}
			<button type="button">Add transaction</button>
			<a href="#import">Import statement</a>
		{/snippet}
	</EmptyState>
</Story>
