<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Disclosure } from '@tosic/uikit-svelte/disclosure';

	const { Story } = defineMeta({
		title: 'Components/Disclosure',
		component: Disclosure,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	let open = $state(false);
	let events = $state<string[]>([]);
</script>

<Story name="Default" asChild>
	<Disclosure>
		{#snippet trigger({ props, toggle })}
			<button {...props} onclick={toggle}>Transaction details</button>
		{/snippet}
		<p>Booked on 29 August 2026.</p>
	</Disclosure>
</Story>

<Story name="Open by default" asChild>
	<Disclosure defaultOpen>
		{#snippet trigger({ props, toggle })}
			<button {...props} onclick={toggle}>Transaction details</button>
		{/snippet}
		<p>Booked on 29 August 2026.</p>
	</Disclosure>
</Story>

<Story name="Bound" asChild>
	<div class="column">
		<Disclosure bind:open>
			{#snippet trigger({ props, toggle })}
				<button {...props} onclick={toggle}>Transaction details</button>
			{/snippet}
			<p>Booked on 29 August 2026.</p>
		</Disclosure>
		<button type="button" onclick={() => (open = !open)}>Toggle from outside</button>
		<p>open: {open}</p>
	</div>
</Story>

<Story name="Lazy content" asChild>
	<Disclosure mount="open">
		{#snippet trigger({ props, toggle })}
			<button {...props} onclick={toggle}>Nickname</button>
		{/snippet}
		<label>Nickname <input value="Everyday" /></label>
	</Disclosure>
</Story>

<Story name="Disabled" asChild>
	<Disclosure disabled>
		{#snippet trigger({ props, toggle })}
			<button {...props} onclick={toggle}>Transaction details</button>
		{/snippet}
		<p>Booked on 29 August 2026.</p>
	</Disclosure>
</Story>

<Story name="Cancelled toggle" asChild>
	<div class="column">
		<Disclosure onopenchange={({ open: next }) => (events = [`open: ${next}`, ...events])}>
			{#snippet trigger({ props, toggle })}
				<button
					{...props}
					onclick={(event) => {
						if (!event.shiftKey) event.preventDefault();
						toggle(event);
					}}
				>
					Shift-click to open
				</button>
			{/snippet}
			<p>Opened with Shift held.</p>
		</Disclosure>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>
