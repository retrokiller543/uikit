<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { ToggleGroup } from '@tosic/uikit-svelte/toggle-group';

	const { Story } = defineMeta({
		title: 'Components/ToggleGroup',
		component: ToggleGroup,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	const alignments = [
		{ value: 'start', label: 'Start' },
		{ value: 'center', label: 'Center' },
		{ value: 'end', label: 'End' }
	];
	const columns = [
		{ value: 'name', label: 'Name', data: { width: 160 } },
		{ value: 'email', label: 'Email', data: { width: 240 } },
		{ value: 'role', label: 'Role', data: { width: 120 } },
		{ value: 'notes', label: 'Notes', disabled: true, data: { width: 320 } }
	];

	let alignment = $state<string | undefined>('center');
	let visible = $state<string[]>(['name', 'email']);
	let events = $state<string[]>([]);
</script>

<Story name="Single" asChild>
	<div class="column">
		<ToggleGroup
			type="single"
			aria-label="Text alignment"
			options={alignments}
			bind:value={alignment}
		/>
		<p>value: {alignment ?? 'none'}</p>
	</div>
</Story>

<Story name="Required single" asChild>
	<ToggleGroup
		type="single"
		required
		aria-label="Text alignment"
		options={alignments}
		defaultValue="start"
	/>
</Story>

<Story name="Multiple" asChild>
	<div class="column">
		<ToggleGroup
			type="multiple"
			aria-label="Visible columns"
			options={columns}
			bind:value={visible}
		/>
		<p>value: {visible.join(', ') || 'none'}</p>
	</div>
</Story>

<Story name="Option snippet" asChild>
	<ToggleGroup
		type="multiple"
		aria-label="Visible columns"
		options={columns}
		defaultValue={['role']}
	>
		{#snippet option(column, state)}
			<span aria-hidden="true">{state.selected ? '✓' : '+'}</span>
			{column.label}
			<small>{column.data?.width}px</small>
		{/snippet}
	</ToggleGroup>
</Story>

<Story name="Change callback" asChild>
	<div class="column">
		<ToggleGroup
			type="single"
			aria-label="Text alignment"
			options={alignments}
			onvaluechange={({ value, option, source }) =>
				(events = [`${source}: ${option.label} -> ${value ?? 'none'}`, ...events])}
		/>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Segmented" asChild>
	<div class="column">
		<ToggleGroup
			type="single"
			segmented
			aria-label="Text alignment"
			options={alignments}
			defaultValue="start"
		/>
		<ToggleGroup
			type="single"
			segmented
			fullWidth
			size="large"
			aria-label="Text alignment, full width"
			options={alignments}
			defaultValue="end"
		/>
	</div>
</Story>

<Story name="Sizes" asChild>
	<div class="column">
		<ToggleGroup
			type="single"
			size="small"
			aria-label="Small"
			options={alignments}
			defaultValue="start"
		/>
		<ToggleGroup
			type="single"
			size="medium"
			aria-label="Medium"
			options={alignments}
			defaultValue="start"
		/>
		<ToggleGroup
			type="single"
			size="large"
			aria-label="Large"
			options={alignments}
			defaultValue="start"
		/>
	</div>
</Story>

<Story name="Disabled" asChild>
	<div class="column">
		<ToggleGroup
			disabled
			type="single"
			aria-label="Whole group disabled"
			options={alignments}
			defaultValue="start"
		/>
		<ToggleGroup
			type="single"
			aria-label="One option disabled"
			options={columns}
			defaultValue="name"
		/>
	</div>
</Story>

<style>
	.column {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-3);
	}

	p,
	ul {
		margin: 0;
	}
</style>
