<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Badge } from '@tosic/uikit-svelte/badge';
	import { Breadcrumbs } from '@tosic/uikit-svelte/breadcrumbs';
	import { Button } from '@tosic/uikit-svelte/button';
	import { PageHeader } from '@tosic/uikit-svelte/page-header';

	const { Story } = defineMeta({
		title: 'Components/PageHeader',
		component: PageHeader,
		tags: ['autodocs']
	});
</script>

<Story name="Title only" asChild>
	<PageHeader>
		{#snippet title()}<h1>Accounts</h1>{/snippet}
	</PageHeader>
</Story>

<Story name="Complete" asChild>
	<PageHeader>
		{#snippet breadcrumbs()}
			<Breadcrumbs
				aria-label="Breadcrumb"
				items={[
					{ id: 'home', label: 'Home', href: '#home' },
					{ id: 'accounts', label: 'Accounts', href: '#accounts' },
					{ id: 'checking', label: 'Checking account' }
				]}
			/>
		{/snippet}
		{#snippet eyebrow()}Banking{/snippet}
		{#snippet title()}<h1>Checking account</h1>{/snippet}
		{#snippet description()}Everyday spending, paid out of your salary.{/snippet}
		{#snippet metadata()}<Badge variant="success">Reconciled</Badge> Updated today{/snippet}
		{#snippet actions()}
			<Button variant="secondary" label="Export" />
			<Button label="New transfer" />
		{/snippet}
	</PageHeader>
</Story>

<Story name="Long title" asChild>
	<div style="max-width: 28rem">
		<PageHeader>
			{#snippet title()}
				<h1>A deliberately long account title that wraps instead of pushing the actions away</h1>
			{/snippet}
			{#snippet actions()}<Button label="Export" />{/snippet}
		</PageHeader>
	</div>
</Story>
