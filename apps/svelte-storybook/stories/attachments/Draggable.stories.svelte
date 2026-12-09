<script module lang="ts">
	import { defineMeta } from '@storybook/svelte-vite';

	const { Story } = defineMeta({
		title: 'Attachments/Draggable',
		tags: ['autodocs'],
		parameters: {
			docs: {
				description: {
					component:
						'`createDraggable` reports pointer movement for `drag.target` (or a separate `drag.handle`) and leaves positioning to the application. Modifiers shape the movement: `distance(px)` delays activation, `restrictToAxis`, `snapToGrid` and `restrictToParent` constrain it. To snap inside the parent, use `snapToGridInParent(size)` rather than chaining the two.'
				}
			}
		}
	});
</script>

<script lang="ts">
	import {
		createDraggable,
		distance,
		restrictToAxis,
		restrictToParent,
		snapToGrid,
		snapToGridInParent,
		type DraggableOptions
	} from '@tosic/uikit-svelte/attachments';

	let started = $state(0);

	// Each story moves its own card: the attachment reports movement, the story applies it.
	function movable(options: DraggableOptions = {}) {
		let origin = { x: 0, y: 0 };
		const card = $state({ x: 0, y: 0 });
		const drag = createDraggable({
			...options,
			onStart: (event) => {
				origin = { x: card.x, y: card.y };
				options.onStart?.(event);
			},
			onMove: ({ movement }) => {
				card.x = origin.x + movement.x;
				card.y = origin.y + movement.y;
			}
		});
		return { card, drag };
	}

	const free = movable();
	const delayed = movable({ activation: distance(24), onStart: () => (started += 1) });
	const axis = movable({ modifiers: [restrictToAxis('horizontal'), restrictToParent()] });
	const grid = movable({ modifiers: [snapToGrid(24)] });
	const bounded = movable({ modifiers: [restrictToParent()] });
	const boundedGrid = movable({ modifiers: [snapToGridInParent(24)] });
</script>

<Story name="Free" asChild>
	<div class="surface">
		<div class="card" style:translate="{free.card.x}px {free.card.y}px" {@attach free.drag.target}>
			Drag me
		</div>
	</div>
</Story>

<Story name="Activation distance" asChild>
	<div class="surface">
		<button
			type="button"
			class="card"
			style:translate="{delayed.card.x}px {delayed.card.y}px"
			{@attach delayed.drag.target}
		>
			Click or drag 24px
		</button>
		<output>Drags started: {started}</output>
	</div>
</Story>

<Story name="Axis lock" asChild>
	<div class="surface">
		<div class="card" style:translate="{axis.card.x}px {axis.card.y}px" {@attach axis.drag.target}>
			Horizontal only
		</div>
	</div>
</Story>

<Story name="Snap to grid" asChild>
	<div class="surface grid">
		<div class="card" style:translate="{grid.card.x}px {grid.card.y}px" {@attach grid.drag.target}>
			{grid.card.x}, {grid.card.y}
		</div>
	</div>
</Story>

<Story name="Bounded by parent" asChild>
	<div class="surface">
		<div
			class="card"
			style:translate="{bounded.card.x}px {bounded.card.y}px"
			{@attach bounded.drag.target}
		>
			Cannot leave
		</div>
	</div>
</Story>

<Story name="Snap within parent" asChild>
	<div class="surface grid">
		<div
			class="card"
			style:translate="{boundedGrid.card.x}px {boundedGrid.card.y}px"
			{@attach boundedGrid.drag.target}
		>
			{boundedGrid.card.x}, {boundedGrid.card.y}
		</div>
	</div>
</Story>

<style>
	.surface {
		position: relative;
		width: min(32rem, calc(100vw - 3rem));
		height: 16rem;
		border: 1px dashed var(--border-strong);
		border-radius: var(--radius-lg);
		background: var(--surface-sunken);
	}

	.grid {
		background-image:
			linear-gradient(var(--border) 1px, transparent 1px),
			linear-gradient(90deg, var(--border) 1px, transparent 1px);
		background-size: 24px 24px;
	}

	.card {
		position: absolute;
		display: grid;
		place-items: center;
		width: 9rem;
		height: 4.5rem;
		border: 1px solid var(--accent);
		border-radius: var(--radius-md);
		background: var(--surface);
		cursor: grab;
		user-select: none;
		/* createDraggable doesn't set this yet; without it touch drags scroll the page. */
		touch-action: none;
	}

	output {
		position: absolute;
		right: var(--space-3);
		bottom: var(--space-2);
		color: var(--text-muted);
	}
</style>
