<script lang="ts">
	import Button from './Button.svelte';
	import type { ButtonIconPlacement, ButtonShape, ButtonSize, ButtonVariant } from './types.js';

	type Props = {
		label?: string;
		icon?: boolean;
		iconPlacement?: ButtonIconPlacement;
		variant?: ButtonVariant;
		size?: ButtonSize;
		shape?: ButtonShape;
		fullWidth?: boolean;
		loading?: boolean;
		disabled?: boolean;
		href?: string;
		type?: 'button' | 'submit';
		onclick?: (event: MouseEvent) => void;
		'aria-label'?: string;
	};

	let { icon = false, href, loading, disabled, label, type, ...rest }: Props = $props();

	// The host takes loose props; the typed union is covered by Button.types.svelte.test.ts.
	let name = $derived((label !== undefined ? { label } : {}) as { label: string });
</script>

{#snippet glyph()}<svg data-testid="glyph" viewBox="0 0 1 1"></svg>{/snippet}

{#if href !== undefined}
	<Button {...rest} {...name} {href} icon={icon ? glyph : undefined} class="custom-button" />
{:else}
	<form onsubmit={(event) => event.preventDefault()}>
		<Button
			{...rest}
			{type}
			{...name}
			{loading}
			{disabled}
			icon={icon ? glyph : undefined}
			class="custom-button"
			name="intent"
			value="save"
		/>
	</form>
{/if}
