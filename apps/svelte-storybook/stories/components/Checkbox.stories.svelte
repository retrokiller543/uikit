<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Checkbox } from '@tosic/uikit-svelte/checkbox';

	const { Story } = defineMeta({
		title: 'Components/Checkbox',
		component: Checkbox,
		tags: ['autodocs'],
		argTypes: {
			disabled: { control: 'boolean' },
			required: { control: 'boolean' },
			indeterminate: { control: 'boolean' }
		}
	});
</script>

<script lang="ts">
	let updates = $state(true);
</script>

<Story name="Default" asChild>
	<Checkbox name="terms" value="accepted">
		{#snippet label()}Accept the terms{/snippet}
		{#snippet description()}Required before the account can be created.{/snippet}
	</Checkbox>
</Story>

<Story name="Bound" asChild>
	<Checkbox name="updates" bind:checked={updates}>
		{#snippet label()}Send me updates{/snippet}
	</Checkbox>
</Story>

<Story name="Indeterminate" asChild>
	<Checkbox indeterminate aria-label="Select all rows" />
</Story>

<Story name="Disabled" asChild>
	<Checkbox disabled defaultChecked>
		{#snippet label()}Managed by your administrator{/snippet}
	</Checkbox>
</Story>
