import { createDraggable, distance, observeResize } from '@tosic/uikit-core/attachments';
import { untrack } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';
import { validateIds } from '../../utils/ids.js';
import {
	backSizes,
	closeBounds,
	collapsedIds,
	drag as dragTo,
	openSizes,
	reach,
	remember,
	sameClosed,
	storedSizes,
	type Collapse,
	type Grip,
	type Layout
} from './collapsing.js';
import { moved, type Gesture } from './gesture.js';
import { keyChange } from './keys.js';
import { limitsCss } from './limits-css.js';
import { directionSign, measureRoom } from './measure.js';
import {
	distribute,
	keepSizes,
	readLimits,
	resolveBounds,
	sameSizes,
	validateStep,
	type Bounds
} from './sizing.js';
import type {
	SplitPaneOrientation,
	SplitPanePane,
	SplitPaneResizeEndEvent,
	SplitPaneResizeEvent,
	SplitPaneResizeSource,
	SplitPaneSizes
} from './types.js';

/** What a {@link SplitPaneModel} reads from its owner, and what it tells it. */
type SplitPaneModelOptions<Pane extends SplitPanePane> = {
	panes: () => readonly Pane[];
	sizes: () => SplitPaneSizes | undefined;
	orientation: () => SplitPaneOrientation;
	step: () => number;
	disabled: () => boolean;
	collapsed: () => readonly string[] | undefined;
	/** Runs before the events of a change, so that they find it stored. `collapsed` is only given when it changed. */
	store: (sizes: SplitPaneSizes, collapsed?: string[]) => void;
	oncollapsedchange: (collapsed: string[]) => void;
	/** Runs for each change, one that collapses or opens a pane included. */
	onresize: (event: SplitPaneResizeEvent<Pane>) => void;
	onresizeend: (event: SplitPaneResizeEndEvent<Pane>) => void;
};

function byId(panes: readonly SplitPanePane[], sizes: readonly number[]): SplitPaneSizes {
	return Object.fromEntries(panes.map(({ id }, index) => [id, sizes[index]]));
}

function collapsibles(panes: readonly SplitPanePane[]): boolean[] {
	return panes.map(({ collapsible }) => !!collapsible);
}

/**
 * The layout of a split pane and the gestures that resize it, over the panes it is given. The sizes
 * asked for are kept apart from the sizes shown, which are those within the limits, so that a limit
 * that holds a pane back does not change what was asked for.
 */
export class SplitPaneModel<Pane extends SplitPanePane> {
	/** The panes, once their ids and the step are checked: a bad step fails at once, not at a key press. */
	readonly panes: readonly Pane[];
	/** The ids in order and the props a drag depends on, as one value: a drag ends when it changes. */
	readonly setup: string;
	/** Whether each pane is collapsed, by index. Only a collapsible pane can be. */
	readonly closed: readonly boolean[];
	/** Sizes asked for, by index, with 0 for collapsed panes. The CSS gets these. */
	readonly sizes: readonly number[];
	/** Sizes within the limits, by index, as the browser shows them. */
	readonly shown: readonly number[];
	/** The root, while it is mounted. */
	root: HTMLElement | undefined;

	readonly #options: SplitPaneModelOptions<Pane>;
	readonly #separators = new SvelteSet<HTMLElement>();
	#gesture: Gesture<Pane> | undefined;
	/** Id of the pane before the separator being dragged. */
	#resizing = $state<string>();
	/** Pixels the panes share; only measured when a limit is in pixels. */
	#room = $state<number>();
	/** The last sizes asked for and the stored ones they came from. Only `#follow` uses them. */
	#last: { sizes: SplitPaneSizes; stored?: string } = { sizes: {} };
	/** The collapses a person made, so that opening one can give the room back. Not state: gestures read it. */
	#collapses: readonly Collapse[] = [];

	readonly #limits = $derived.by(() => readLimits(this.panes));
	readonly #inPixels = $derived(
		this.#limits.some(({ min, max }) => min?.unit === 'px' || max?.unit === 'px')
	);
	readonly #bounds = $derived.by(() => resolveBounds(this.#limits, this.#room));
	/** Sizes asked for by index, with the size a collapsed pane had. */
	readonly #asked: readonly number[];

	constructor(options: SplitPaneModelOptions<Pane>) {
		this.#options = options;
		this.panes = $derived.by(() => {
			validateStep(options.step());

			return validateIds(options.panes(), 'SplitPane pane');
		});

		this.setup = $derived(
			JSON.stringify([options.orientation(), options.disabled(), this.panes.map(({ id }) => id)])
		);
		this.closed = $derived(
			this.panes.map(({ id, collapsible }) => !!collapsible && !!options.collapsed()?.includes(id))
		);
		this.#asked = $derived(this.#follow(this.panes, options.sizes()));
		this.sizes = $derived(openSizes(this.#asked, this.closed));
		this.shown = $derived(distribute(this.sizes, closeBounds(this.#bounds, this.closed)));
	}

	/** Id of the pane before the separator being dragged, if any. */
	get resizing(): string | undefined {
		return this.#resizing;
	}

	/**
	 * The sizes asked for. While the stored sizes stay the same, a changed list of panes keeps the
	 * relative sizes of the panes that were there; new stored sizes start over from them.
	 */
	#follow(panes: readonly Pane[], stored: SplitPaneSizes | undefined): number[] {
		const key = JSON.stringify(stored);
		const sizes = keepSizes(panes, key === this.#last.stored ? this.#last.sizes : {}, stored);

		this.#last = { sizes: byId(panes, sizes), stored: key };

		return sizes;
	}

	/** The limits of a pane as CSS lengths. */
	limits(index: number): { min: string; max: string } {
		return limitsCss(this.#limits, this.closed, index);
	}

	/** The smallest and largest size of a pane that the separator after it can reach now. */
	reach(index: number): { min: number; max: number } {
		return reach(this.#grip(this.panes, index, this.#layout(this.shown), this.#bounds));
	}

	#layout(sizes: readonly number[]): Layout {
		const { closed } = this;
		const ids = this.panes.map(({ id }) => id);

		return { sizes, closed, back: backSizes(ids, this.#asked, closed, this.#options.sizes()) };
	}

	#grip(
		panes: readonly Pane[],
		index: number,
		start: Layout,
		bounds: Bounds,
		collapses: readonly Collapse[] = []
	): Grip {
		const ids = panes.map(({ id }) => id);

		return { start, bounds, index, collapsible: collapsibles(panes), memory: { ids, collapses } };
	}

	/**
	 * Registers the root, and follows the size of the root and of the separators while a limit is in
	 * pixels: a separator may change its thickness alone. Returns the cleanup.
	 */
	observe(root: HTMLElement): () => void {
		void this.setup;
		this.root = root;
		const follow = observeResize(() => (this.#room = this.#measure()));
		const stops = this.#inPixels ? [root, ...this.#separators].map((each) => follow(each)) : [];

		return () => {
			for (const stop of stops) stop?.();

			this.root = undefined;
		};
	}

	/** The pixels the panes share, or 0 without a root. */
	#measure(): number {
		return this.root
			? measureRoom(this.root, [...this.#separators], this.#options.orientation())
			: 0;
	}

	/**
	 * Lets the pointer drag the separator after the pane with this id. The id is read when a drag
	 * starts, so a new object for the same pane does not end a drag. Returns the cleanup.
	 */
	drag(separator: HTMLElement, id: () => string): () => void {
		let sign = 1;
		let gesture: Gesture<Pane> | undefined;
		const owns = () => gesture !== undefined && gesture === this.#gesture;
		const finish = ({ originalEvent }: { originalEvent: PointerEvent }) => {
			if (owns()) this.#end(originalEvent);
		};

		const drag = createDraggable({
			activation: distance(0),
			disabled: this.#options.disabled,
			onStart: ({ originalEvent }) => {
				sign = directionSign(separator, this.#options.orientation());
				gesture = this.#begin(id(), 'pointer', originalEvent, () => drag.cancel());
				if (gesture) this.#resizing = id();
			},
			onMove: ({ movement, originalEvent }) => {
				if (!gesture || !owns()) return;

				const pixels = this.#options.orientation() === 'horizontal' ? movement.x : movement.y;
				const delta = ((pixels * sign) / gesture.room) * 100;

				this.#move((grip) => dragTo(grip, delta), originalEvent);
			},
			onEnd: finish,
			onCancel: finish
		});

		const detach = drag.target(separator);

		this.#separators.add(separator);

		return () => {
			this.#separators.delete(separator);
			detach?.();
			drag.destroy();
		};
	}

	/**
	 * Handles a key on the separator after the pane with this id. Holding Enter toggles once. The key
	 * press ends with `onresizeend` unless a callback interrupted the gesture first.
	 */
	keydown(id: string, event: KeyboardEvent & { currentTarget: HTMLElement }): void {
		if (event.altKey || event.ctrlKey || event.metaKey || this.#options.disabled()) return;

		const orientation = this.#options.orientation();
		const index = this.panes.findIndex((pane) => pane.id === id);
		const change = keyChange(
			event.key,
			orientation,
			this.#options.step() * directionSign(event.currentTarget, orientation),
			collapsibles(this.panes),
			index
		);

		if (!change) return;

		event.preventDefault();

		if (event.key === 'Enter' && event.repeat) return;

		const gesture = this.#begin(id, 'keyboard', event);

		if (gesture) {
			this.#move(change, event);

			if (this.#gesture === gesture) this.#end(event);
		}
	}

	/** Ends a drag when `collapsed` was changed by anything but the drag itself. */
	checkCollapsed(): void {
		const closed = this.#gesture?.layout.closed;

		if (closed && !sameClosed(closed, this.closed)) this.interrupt();
	}

	/** Ends a drag that cannot go on, at the sizes it reached. */
	interrupt(): void {
		const gesture = this.#gesture;

		if (!gesture) return;

		gesture.release?.();
		this.#end(gesture.event);
	}

	/** Starts a gesture, unless another one is going on or there is nothing to resize. */
	#begin(
		id: string,
		source: SplitPaneResizeSource,
		event: PointerEvent | KeyboardEvent,
		release?: () => void
	): Gesture<Pane> | undefined {
		const panes = [...this.panes];
		const index = panes.findIndex((pane) => pane.id === id);
		const room = this.#measure();

		if (this.#gesture || this.#options.disabled() || !panes[index + 1] || room <= 0) return;

		const bounds = closeBounds(resolveBounds(this.#limits, room), this.closed);
		const start = this.#layout(distribute(this.sizes, bounds));

		return (this.#gesture = {
			panes,
			index,
			source,
			room,
			start,
			startSizes: this.#withAbsent(panes, start),
			layout: start,
			changed: false,
			event,
			release
		});
	}

	/**
	 * Shows and stores what `change` makes of the layout the gesture started with. `onresize` does not
	 * run when `oncollapsedchange` interrupted the gesture: `onresizeend` has then told the result.
	 * When either throws, the gesture still ends with `onresizeend`, unless it was interrupted, and the
	 * error goes on; one from `onresizeend` is reported.
	 */
	#move(change: (grip: Grip) => Layout, event: PointerEvent | KeyboardEvent): void {
		const gesture = this.#gesture!;
		const { panes, index, start, layout: previous } = gesture;
		const bounds = resolveBounds(this.#limits, gesture.room);
		const layout = change(this.#grip(panes, index, start, bounds, this.#collapses));
		const toggles = !sameClosed(layout.closed, previous.closed);

		gesture.event = event;

		if (!toggles && sameSizes(layout.sizes, previous.sizes)) return;

		const sizes = this.#withAbsent(panes, layout);
		const previousSizes = this.#withAbsent(panes, previous);
		const collapsed = toggles
			? collapsedIds(panes, layout, untrack(this.#options.collapsed) ?? [])
			: undefined;

		gesture.layout = layout;
		gesture.changed = true;

		try {
			this.#options.store(sizes, collapsed);

			if (collapsed) this.#options.oncollapsedchange(collapsed);

			if (this.#gesture === gesture) {
				this.#options.onresize({ ...moved(gesture, event), sizes, previousSizes });
			}
		} catch (error) {
			if (this.#gesture === gesture) {
				try {
					this.#end(event);
				} catch (endError) {
					reportError(endError);
				}
			}

			throw error;
		}
	}

	/** The sizes of these panes over the stored ones, so that a pane that is gone keeps its size. */
	#withAbsent(panes: readonly Pane[], layout: Layout): SplitPaneSizes {
		return { ...untrack(this.#options.sizes), ...byId(panes, storedSizes(layout)) };
	}

	#clear(): void {
		this.#gesture = undefined;
		this.#resizing = undefined;
	}

	#end(event: PointerEvent | KeyboardEvent): void {
		const gesture = this.#gesture!;
		const { panes, start, startSizes, layout, changed } = gesture;

		this.#clear();

		if (!changed) return;

		this.#collapses = remember(
			{ ids: panes.map(({ id }) => id), collapses: this.#collapses },
			start,
			layout
		);

		untrack(() =>
			this.#options.onresizeend({
				...moved(gesture, event),
				sizes: this.#withAbsent(panes, layout),
				startSizes
			})
		);
	}
}
