<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Accordion } from '@tosic/uikit-svelte/accordion';

	const { Story } = defineMeta({
		title: 'Components/Accordion',
		component: Accordion,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	const sections = [
		{ value: 'shipping', label: 'Shipping', content: 'Orders ship within two working days.' },
		{ value: 'returns', label: 'Returns', content: 'Return anything within 30 days.' },
		{ value: 'warranty', label: 'Warranty', content: 'Two years, parts and labour.' },
		{ value: 'gift', label: 'Gift cards', content: 'Not available yet.', disabled: true }
	];
	const articles = [
		{ value: 'a', label: 'Getting started', data: { minutes: 3 } },
		{ value: 'b', label: 'Theming', data: { minutes: 8 } }
	];

	let value = $state<string | undefined>('shipping');
	let several = $state<string[]>(['shipping', 'returns']);
	let events = $state<string[]>([]);
</script>

<Story name="Single" asChild>
	<Accordion items={sections} defaultValue="shipping" />
</Story>

<Story name="Collapsible" asChild>
	<div class="column">
		<Accordion items={sections} collapsible bind:value />
		<p>value: {value ?? 'none'}</p>
	</div>
</Story>

<Story name="Multiple" asChild>
	<div class="column">
		<Accordion items={sections} multiple bind:value={several} />
		<p>value: {several.join(', ') || 'none'}</p>
	</div>
</Story>

<Story name="Heading level" asChild>
	<Accordion items={sections} headingLevel={2} collapsible />
</Story>

<Story name="Templates" asChild>
	<Accordion items={articles} multiple>
		{#snippet header(article)}
			{article.label} <small>{article.data?.minutes} min read</small>
		{/snippet}
		{#snippet item(article)}
			<p>A {article.data?.minutes}-minute read about {article.label.toLowerCase()}.</p>
		{/snippet}
	</Accordion>
</Story>

<Story name="Change callback" asChild>
	<div class="column">
		<Accordion
			items={sections}
			collapsible
			onvaluechange={({ value: next, item, source }) =>
				(events = [`${source}: ${item.label} -> ${next ?? 'none'}`, ...events])}
		/>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Disabled" asChild>
	<Accordion items={sections} disabled defaultValue="returns" />
</Story>
