<script lang="ts">
	import ActionBar from './ActionBar.svelte';
	import type { ActionBarPlacement } from './types.js';

	/** What the test host forwards to ActionBar, plus the content around it. */
	type Props = {
		placement?: ActionBarPlacement;
		visible?: boolean;
		keepSpace?: boolean;
		show?: boolean;
		beside?: boolean;
		swapHost?: boolean;
		rows?: number;
		width?: string;
		text?: string;
	};

	let {
		placement,
		visible,
		keepSpace,
		show = true,
		beside = false,
		swapHost = false,
		rows = 20,
		width = '300px',
		text = 'Actions'
	}: Props = $props();

	let scroller = $state<HTMLElement | null>(null);
	let other = $state<HTMLElement | null>(null);
</script>

{#snippet bar()}
	{#if show}
		<ActionBar
			aria-label="Bulk actions"
			class="custom"
			data-testid="bar"
			{placement}
			{visible}
			{keepSpace}
			host={beside ? (swapHost ? other : scroller) : undefined}
		>
			<span>{text}</span>
		</ActionBar>
	{/if}
{/snippet}

<section data-testid="wrapper" style:inline-size={width} style:block-size="100px">
	<div bind:this={scroller} data-testid="scroller" style:overflow="auto" style:block-size="100px">
		{#each { length: rows }, row (row)}
			<p data-testid="row-{row}" style="margin: 0; block-size: 20px">Row {row}</p>
		{/each}
		{#if !beside}{@render bar()}{/if}
	</div>
	<div bind:this={other} data-testid="other"></div>
	{#if beside}{@render bar()}{/if}
</section>
