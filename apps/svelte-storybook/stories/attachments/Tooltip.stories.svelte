<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';
	import { tooltip, type TooltipPlacement } from '@tosic/uikit-svelte/attachments';

	const placements = [
		'top-left',
		'top',
		'top-right',
		'left',
		'right',
		'bottom-left',
		'bottom',
		'bottom-right'
	] satisfies TooltipPlacement[];

	const { Story } = defineMeta({
		title: 'Attachments/Tooltip',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'Attach supplemental, non-interactive information to any element with `{@attach tooltip(...)}`. Tooltips open on hover or focus, stay open while hovered, close on Escape, and flip or shift to stay inside the viewport. Rich snippets may render components, but links, buttons and form controls belong in a popover rather than `role="tooltip"`.'
				}
			}
		},
		args: {
			label: 'Account balance',
			content: 'The cleared total across all connected accounts.',
			placement: 'top' as TooltipPlacement,
			openDelay: 400,
			closeDelay: 80,
			disabled: false
		},
		argTypes: {
			label: { control: 'text', description: 'Visible label on the example trigger.' },
			content: { control: 'text', description: 'Plain text or a snippet for rich content.' },
			placement: {
				control: 'select',
				options: placements,
				description: 'Preferred side or corner. Collision handling may pick another.'
			},
			openDelay: { control: { type: 'number', min: 0, step: 50 } },
			closeDelay: { control: { type: 'number', min: 0, step: 20 } },
			disabled: { control: 'boolean' }
		}
	});
</script>

{#snippet balanceSummary()}
	<span class="summary">
		<span class="eyebrow">Available balance</span>
		<strong>$12,480.32</strong>
		<span class="meta">Updated 2 minutes ago</span>
	</span>
{/snippet}

<Story name="Playground">
	{#snippet template(args)}
		<button
			type="button"
			{@attach tooltip({
				content: args.content,
				placement: args.placement,
				openDelay: args.openDelay,
				closeDelay: args.closeDelay,
				disabled: args.disabled
			})}
		>
			{args.label}
		</button>
	{/snippet}
</Story>

<Story name="Rich content" asChild>
	<div class="example">
		<button
			type="button"
			{@attach tooltip({ content: balanceSummary, placement: 'right', openDelay: 150 })}
		>
			Available balance
		</button>
		<p>The tooltip renders a snippet, so it can hold any non-interactive markup.</p>
	</div>
</Story>

<Story name="Placements" asChild>
	<div class="placements">
		{#each placements as placement (placement)}
			<button
				type="button"
				style:grid-area={placement}
				{@attach tooltip(`Preferred placement: ${placement}`, { placement, openDelay: 0 })}
			>
				{placement}
			</button>
		{/each}
	</div>
</Story>

<Story name="Viewport collision" asChild parameters={{ layout: 'fullscreen' }}>
	<div class="collision">
		<button
			type="button"
			{@attach tooltip('There is no room above, so this tooltip flips below its trigger.', {
				placement: 'top',
				openDelay: 0
			})}
		>
			Preferred top, rendered where it fits
		</button>
	</div>
</Story>

<style>
	.example {
		display: grid;
		max-width: 28rem;
		gap: var(--space-3);
		justify-items: start;
	}

	.example p {
		margin: 0;
		color: var(--text-muted);
	}

	.summary {
		display: grid;
		gap: 2px;
		min-width: 12rem;
	}

	.eyebrow,
	.meta {
		opacity: 0.72;
	}

	.eyebrow {
		font-size: 11px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.summary strong {
		font-size: 18px;
		line-height: 24px;
	}

	.placements {
		display: grid;
		grid-template-areas:
			'top-left top top-right'
			'left . right'
			'bottom-left bottom bottom-right';
		gap: var(--space-8) var(--space-6);
		padding: var(--space-12);
	}

	.collision {
		padding: var(--space-1) var(--space-4);
	}
</style>
