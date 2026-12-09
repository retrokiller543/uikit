<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Switch } from '@tosic/uikit-svelte/switch';

	const { Story } = defineMeta({
		title: 'Components/Switch',
		component: Switch,
		tags: ['autodocs'],
		argTypes: {
			size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
			disabled: { control: 'boolean' }
		}
	});
</script>

<Story name="Default" asChild>
	<Switch name="notifications" value="enabled">
		{#snippet label()}Email notifications{/snippet}
		{#snippet description()}Included in your account preferences.{/snippet}
	</Switch>
</Story>

<Story name="Sizes" asChild>
	<div class="stack">
		<Switch size="small" defaultChecked>
			{#snippet label()}Small{/snippet}
		</Switch>
		<Switch size="medium" defaultChecked>
			{#snippet label()}Medium{/snippet}
		</Switch>
		<Switch size="large" defaultChecked>
			{#snippet label()}Large{/snippet}
		</Switch>
	</div>
</Story>

<Story name="Disabled" asChild>
	<Switch disabled defaultChecked>
		{#snippet label()}Managed by your administrator{/snippet}
	</Switch>
</Story>

<style>
	.stack {
		display: grid;
		gap: var(--space-3);
	}
</style>
