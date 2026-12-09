<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Input } from '@tosic/uikit-svelte/field';

	const { Story } = defineMeta({
		title: 'Components/Input',
		component: Input,
		tags: ['autodocs']
	});
</script>

<Story name="Input types" asChild>
	<div class="width">
		<Input type="email" placeholder="name@example.com" aria-label="Email" />
		<Input type="number" value={42} aria-label="Amount" />
		<Input value="Read only" readonly aria-label="Read only" />
	</div>
</Story>

<style>
	.width {
		display: grid;
		gap: var(--space-3);
		width: 24rem;
	}
</style>
