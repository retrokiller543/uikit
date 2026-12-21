import { createDraggable, distance, observeResize } from '@tosic/uikit-core/attachments';
import { untrack } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';
import { validateIds } from '../../utils/ids.js';
import {
	distribute,
	keepSizes,
	moveSeparator,
	readLimits,
	resolveBounds,
	sameSizes,
	validateStep,
	type ParsedLimit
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
	/** Runs for each change; the owner stores the sizes. */
	onresize: (event: SplitPaneResizeEvent<Pane>) => void;
	onresizeend: (event: SplitPaneResizeEndEvent<Pane>) => void;
};

/** One drag or key press. Every move is computed from the sizes at its start. */
type Gesture<Pane extends SplitPanePane> = {
	readonly panes: readonly Pane[];
	/** Index of the pane before the separator. */
	readonly index: number;
	readonly source: SplitPaneResizeSource;
	/** Pixels the panes share. */
	readonly room: number;
	readonly start: readonly number[];
	/** The stored sizes at the start, those of absent panes included. */
	readonly startSizes: SplitPaneSizes;
	sizes: readonly number[];
	changed: boolean;
	event: PointerEvent | KeyboardEvent;
	/** Lets go of the pointer. */
	readonly release?: () => void;
};

function byId(panes: readonly SplitPanePane[], sizes: readonly number[]): SplitPaneSizes {
	return Object.fromEntries(panes.map(({ id }, index) => [id, sizes[index]]));
}

/** What both resize events say about the separator that moved. */
function moved<Pane extends SplitPanePane>(
	{ panes, index, source }: Gesture<Pane>,
	event: PointerEvent | KeyboardEvent
) {
	return { before: panes[index], after: panes[index + 1], source, event };
}

function toCss(limit: ParsedLimit | undefined, none: string): string {
	if (!limit) return none;

	if (limit.unit === 'px') return `${limit.value}px`;

	return `calc(var(--ui-split-pane-room) * ${limit.value} / 100)`;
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
	/** Sizes asked for, by index. The CSS gets these. */
	readonly sizes: readonly number[];
	/** Sizes within the limits, by index, as the browser shows them. */
	readonly shown: readonly number[];

	readonly #options: SplitPaneModelOptions<Pane>;
	readonly #separators = new SvelteSet<HTMLElement>();
	#root: HTMLElement | undefined;
	#gesture: Gesture<Pane> | undefined;
	/** Id of the pane before the separator being dragged. */
	#resizing = $state<string>();
	/** Pixels the panes share; only measured when a limit is in pixels. */
	#room = $state<number>();
	/** The last sizes asked for and the stored ones they came from. Only `#follow` uses them. */
	#last: { sizes: SplitPaneSizes; stored?: string } = { sizes: {} };

	readonly #limits = $derived.by(() => readLimits(this.panes));
	readonly #inPixels = $derived(
		this.#limits.some(({ min, max }) => min?.unit === 'px' || max?.unit === 'px')
	);
	readonly #bounds = $derived.by(() => resolveBounds(this.#limits, this.#room));

	constructor(options: SplitPaneModelOptions<Pane>) {
		this.#options = options;
		this.panes = $derived.by(() => {
			validateStep(options.step());

			return validateIds(options.panes(), 'SplitPane pane');
		});

		this.setup = $derived(
			JSON.stringify([options.orientation(), options.disabled(), this.panes.map(({ id }) => id)])
		);
		this.sizes = $derived(this.#follow(this.panes, options.sizes()));
		this.shown = $derived(distribute(this.sizes, this.#bounds));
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
		const { min, max } = this.#limits[index];

		return { min: toCss(min, '0px'), max: toCss(max, 'none') };
	}

	/** The smallest and largest size of a pane that the separator after it can reach now. */
	reach(index: number): { min: number; max: number } {
		const [min, max] = [-Infinity, Infinity].map(
			(delta) => moveSeparator(this.shown, this.#bounds, index, delta)[index]
		);

		return { min, max };
	}

	/**
	 * Registers the root, and follows the size of the root and of the separators while a limit is in
	 * pixels: a separator may change its thickness alone. Returns the cleanup.
	 */
	observe(root: HTMLElement): () => void {
		void this.setup;
		this.#root = root;
		const follow = observeResize(() => (this.#room = this.#measure()));
		const stops = this.#inPixels ? [root, ...this.#separators].map((each) => follow(each)) : [];

		return () => {
			for (const stop of stops) stop?.();
			this.#root = undefined;
		};
	}

	/** The pixels the panes share: the root's content box without the separators. */
	#measure(): number {
		const root = this.#root;

		if (!root) return 0;

		const { paddingLeft, paddingRight, paddingTop, paddingBottom } = getComputedStyle(root);
		const separators = [...this.#separators];
		const across = this.#options.orientation() === 'horizontal';
		const [size, paddings, taken] = across
			? [root.clientWidth, [paddingLeft, paddingRight], separators.map((each) => each.offsetWidth)]
			: [
					root.clientHeight,
					[paddingTop, paddingBottom],
					separators.map((each) => each.offsetHeight)
				];

		return [...paddings.map(parseFloat), ...taken].reduce((left, each) => left - each, size);
	}

	/** 1, or -1 where the panes run from right to left. */
	#sign(separator: Element): number {
		const reversed =
			this.#options.orientation() === 'horizontal' &&
			getComputedStyle(separator).direction === 'rtl';

		return reversed ? -1 : 1;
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
				sign = this.#sign(separator);
				gesture = this.#begin(id(), 'pointer', originalEvent, () => drag.cancel());
				if (gesture) this.#resizing = id();
			},
			onMove: ({ movement, originalEvent }) => {
				if (!gesture || !owns()) return;

				const pixels = this.#options.orientation() === 'horizontal' ? movement.x : movement.y;

				this.#move(((pixels * sign) / gesture.room) * 100, originalEvent);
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
	 * Handles a key on the separator after the pane with this id: arrow keys, Home and End. The key
	 * press ends with `onresizeend` unless `onresize` interrupted the gesture first.
	 */
	keydown(id: string, event: KeyboardEvent & { currentTarget: HTMLElement }): void {
		if (event.altKey || event.ctrlKey || event.metaKey || this.#options.disabled()) return;

		const horizontal = this.#options.orientation() === 'horizontal';
		const step = this.#options.step() * this.#sign(event.currentTarget);
		const deltas: Record<string, number> = {
			Home: -Infinity,
			End: Infinity,
			[horizontal ? 'ArrowLeft' : 'ArrowUp']: -step,
			[horizontal ? 'ArrowRight' : 'ArrowDown']: step
		};

		if (!Object.hasOwn(deltas, event.key)) return;

		event.preventDefault();

		const gesture = this.#begin(id, 'keyboard', event);

		if (gesture) {
			this.#move(deltas[event.key], event);

			if (this.#gesture === gesture) this.#end(event);
		}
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

		const start = distribute(this.sizes, resolveBounds(this.#limits, room));

		return (this.#gesture = {
			panes,
			index,
			source,
			room,
			start,
			startSizes: this.#withAbsent(panes, start),
			sizes: start,
			changed: false,
			event,
			release
		});
	}

	/**
	 * Moves the separator to `delta` percentage points from where the gesture started. When
	 * `onresize` throws, the gesture still ends with `onresizeend` (unless `onresize` interrupted it,
	 * which ended it already) and the error of `onresize` goes on; one from `onresizeend` is reported.
	 */
	#move(delta: number, event: PointerEvent | KeyboardEvent): void {
		const gesture = this.#gesture!;
		const { panes, index, start, sizes: previous } = gesture;
		const bounds = resolveBounds(this.#limits, gesture.room);
		const sizes = moveSeparator(start, bounds, index, delta);

		gesture.event = event;

		if (sameSizes(sizes, previous)) return;

		gesture.sizes = sizes;
		gesture.changed = true;

		try {
			this.#options.onresize({
				...moved(gesture, event),
				sizes: this.#withAbsent(panes, sizes),
				previousSizes: this.#withAbsent(panes, previous)
			});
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
	#withAbsent(panes: readonly Pane[], sizes: readonly number[]): SplitPaneSizes {
		return { ...untrack(this.#options.sizes), ...byId(panes, sizes) };
	}

	#clear(): void {
		this.#gesture = undefined;
		this.#resizing = undefined;
	}

	#end(event: PointerEvent | KeyboardEvent): void {
		const gesture = this.#gesture!;
		const { panes, startSizes, sizes, changed } = gesture;

		this.#clear();

		if (!changed) return;

		untrack(() =>
			this.#options.onresizeend({
				...moved(gesture, event),
				sizes: this.#withAbsent(panes, sizes),
				startSizes
			})
		);
	}
}
