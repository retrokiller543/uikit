<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { Popover, type PopoverOpenChangeEvent } from '@tosic/uikit-svelte/popover';

	const { Story } = defineMeta({
		title: 'Components/Popover',
		component: Popover,
		tags: ['autodocs']
	});
</script>

<script lang="ts">
	const placements = ['top', 'right', 'bottom', 'left', 'bottom-right'] as const;

	let open = $state(false);
	let pressedOpen: boolean | undefined;
	let events = $state<string[]>([]);

	function record(event: PopoverOpenChangeEvent) {
		events = [`${event.open ? 'opened' : 'closed'} by ${event.source}`, ...events];
	}
</script>

<Story name="Default" asChild>
	<div class="stage">
		<Popover>
			{#snippet trigger({ attachment, toggle })}
				<button type="button" onclick={toggle} {@attach attachment}>Account details</button>
			{/snippet}
			{#snippet content({ close })}
				<div class="panel">
					<p>Available balance: $1,240</p>
					<button type="button" onclick={close}>Done</button>
				</div>
			{/snippet}
		</Popover>
	</div>
</Story>

<Story name="Bound open" asChild>
	<div class="stage">
		<div class="row">
			<Popover bind:open>
				{#snippet trigger({ attachment, toggle })}
					<button type="button" onclick={toggle} {@attach attachment}>Filters</button>
				{/snippet}
				{#snippet content({ close })}
					<div class="panel">
						<label><input type="checkbox" /> Only unread</label>
						<button type="button" onclick={close}>Apply</button>
					</div>
				{/snippet}
			</Popover>
			<!-- A press outside closes an open panel before this click lands, so the toggle reads
				the state from when the press started. -->
			<button
				type="button"
				onpointerdown={() => (pressedOpen = open)}
				onclick={() => {
					open = !(pressedOpen ?? open);
					pressedOpen = undefined;
				}}
			>
				{open ? 'Close from outside' : 'Open from outside'}
			</button>
		</div>
		<p>open: {open}</p>
	</div>
</Story>

<Story name="Placements" asChild>
	<div class="stage">
		<div class="row">
			{#each placements as placement (placement)}
				<Popover {placement}>
					{#snippet trigger({ attachment, toggle })}
						<button type="button" onclick={toggle} {@attach attachment}>{placement}</button>
					{/snippet}
					{#snippet content()}
						<p class="panel">Opens {placement}</p>
					{/snippet}
				</Popover>
			{/each}
		</div>
	</div>
</Story>

<Story name="Change callback" asChild>
	<div class="stage">
		<Popover onopenchange={record}>
			{#snippet trigger({ attachment, toggle })}
				<button type="button" onclick={toggle} {@attach attachment}>Account details</button>
			{/snippet}
			{#snippet content({ close })}
				<div class="panel">
					<p>Press Escape, click outside, or:</p>
					<button type="button" onclick={close}>Close</button>
				</div>
			{/snippet}
		</Popover>
		<ul>
			{#each events as event, index (index)}<li>{event}</li>{/each}
		</ul>
	</div>
</Story>

<Story name="Without automatic dismissal" asChild>
	<div class="stage">
		<Popover closeOnEscape={false} closeOnOutside={false}>
			{#snippet trigger({ attachment, toggle })}
				<button type="button" onclick={toggle} {@attach attachment}>Pinned note</button>
			{/snippet}
			{#snippet content({ close })}
				<div class="panel">
					<p>Only the button closes this.</p>
					<button type="button" onclick={close}>Dismiss</button>
				</div>
			{/snippet}
		</Popover>
	</div>
</Story>

<style>
	.stage {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-3);
		min-height: 14rem;
		padding-block-start: 5rem;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.panel {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
		margin: 0;
	}

	p,
	ul {
		margin: 0;
	}
</style>
