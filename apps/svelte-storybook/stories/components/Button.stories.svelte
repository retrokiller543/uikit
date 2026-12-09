<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Button } from '@tosic/uikit-svelte/button';

	const { Story } = defineMeta({
		title: 'Components/Button',
		component: Button,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	let saving = $state(false);

	function save() {
		saving = true;
		setTimeout(() => (saving = false), 1500);
	}
</script>

{#snippet plus()}
	<svg
		viewBox="0 0 20 20"
		width="16"
		height="16"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
	>
		<path d="M10 4v12M4 10h12" />
	</svg>
{/snippet}

<Story name="Variants" asChild>
	<div class="row">
		<Button label="Primary" variant="primary" />
		<Button label="Secondary" variant="secondary" />
		<Button label="Tertiary" variant="tertiary" />
		<Button label="Danger" variant="danger" />
		<Button label="Ghost" variant="ghost" />
	</div>
</Story>

<Story name="Sizes and shapes" asChild>
	<div class="row">
		<Button label="Small" size="small" />
		<Button label="Medium" size="medium" />
		<Button label="Large" size="large" />
		<Button label="Square" shape="square" />
		<Button icon={plus} aria-label="Add" shape="circle" />
	</div>
</Story>

<Story name="Icons" asChild>
	<div class="row">
		<Button label="Add transaction" icon={plus} />
		<Button label="Add transaction" icon={plus} iconPlacement="end" />
		<Button icon={plus} aria-label="Add transaction" />
	</div>
</Story>

<Story name="Loading" asChild>
	<div class="row">
		<Button label={saving ? 'Saving' : 'Save changes'} loading={saving} onclick={save} />
		<Button label="Saving" loading />
		<Button label="Saving" loading iconPlacement="end" />
	</div>
</Story>

<Story name="Link" asChild>
	<div class="row">
		<Button label="View transactions" href="#transactions" variant="secondary" />
	</div>
</Story>

<Story name="Disabled and full width" asChild>
	<div class="column">
		<Button label="Unavailable" disabled />
		<Button label="Fills its container" fullWidth variant="secondary" />
	</div>
</Story>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
	}

	.column {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		width: 20rem;
	}
</style>
