import { distribute, EPSILON, moveSeparator, scaleTo100, type Bounds } from './sizing.js';
import type { SplitPaneSizes } from './types.js';

/** What the panes show, by index. */
export type Layout = {
	/** Sizes shown; a collapsed pane has 0. */
	sizes: readonly number[];
	/** Whether each pane is collapsed. */
	closed: readonly boolean[];
	/** The size each collapsed pane comes back to. Those of open panes are not used. */
	back: readonly number[];
};

/** A separator and the layout it is moved from. */
export type Grip = {
	start: Layout;
	/** The panes' own limits, as if all of them were open. */
	bounds: Bounds;
	/** Whether each pane may collapse. */
	collapsible: readonly boolean[];
	/** Index of the pane before the separator. */
	index: number;
};

/**
 * The limits while some panes are collapsed: those panes are held at 0. When the open panes cannot
 * fill the room at their largest, each may also take what the others leave, so that no gap stays.
 * Without a collapsed pane the limits are as given.
 */
export function closeBounds({ min, max }: Bounds, closed: readonly boolean[]): Bounds {
	if (!closed.includes(true)) return { min, max };

	const total = max.reduce((sum, value, at) => sum + (closed[at] ? 0 : value), 0);

	return {
		min: min.map((value, at) => (closed[at] ? 0 : value)),
		max: max.map((value, at) => (closed[at] ? 0 : Math.max(value, 100 - total + value)))
	};
}

/** Gives collapsed panes 0 and scales the open ones to `total`. */
export function openSizes(
	sizes: readonly number[],
	closed: readonly boolean[],
	total = 100
): readonly number[] {
	if (!closed.includes(true)) return sizes;

	const open = scaleTo100(sizes.filter((_, at) => !closed[at]));
	let next = 0;

	return closed.map((shut) => (shut ? 0 : (open[next++] * total) / 100));
}

/** The size a pane comes back to: `size`, or an equal share for one that had none. */
function backSize(size: number, count: number): number {
	return size > 0 ? size : 100 / count;
}

/**
 * The size each pane comes back to when it is opened, from the sizes asked for. Sizes written by
 * {@link storedSizes} can add up to more than 100, because every collapsed pane keeps the size it
 * had; those are taken as they are, not scaled.
 */
export function backSizes(
	ids: readonly string[],
	asked: readonly number[],
	closed: readonly boolean[],
	stored: Readonly<SplitPaneSizes> = {}
): number[] {
	const entries = ids.map((id) => (Object.hasOwn(stored, id) ? stored[id] : NaN));
	const total = (sizes: readonly number[]) => sizes.reduce((sum, size) => sum + size, 0);
	const literal =
		total(entries) > 100 &&
		total(entries.filter((_, at) => !closed[at])) <= 100 + EPSILON &&
		Math.max(...entries) <= 100;

	return (literal ? entries : asked).map((size) => backSize(size, ids.length));
}

/**
 * The sizes to store for a layout. A collapsed pane keeps the size it comes back to, and the open
 * panes share what that leaves of 100, or an equal share each when it leaves less than 1.
 */
export function storedSizes({ sizes, closed, back }: Layout): readonly number[] {
	const left = back.reduce((rest, size, at) => rest - (closed[at] ? size : 0), 100);
	const open = closed.filter((shut) => !shut).length;
	const shares = openSizes(sizes, closed, left >= 1 ? left : (100 * open) / closed.length);

	return shares.map((size, at) => (closed[at] ? back[at] : size));
}

/** The indexes of the panes beside the separator that grow and shrink when it moves by `delta`. */
function sides(index: number, delta: number): [grows: number, shrinks: number] {
	return delta > 0 ? [index, index + 1] : [index + 1, index];
}

/** Moves the separator by `delta`, with these panes collapsed from now on. */
function shift({ start, bounds, index }: Grip, closed: readonly boolean[], delta: number): Layout {
	const held = closeBounds(bounds, closed);
	const moved = moveSeparator(start.sizes, held, index, delta);

	if (closed.every((shut, at) => shut === start.closed[at])) return { ...start, sizes: moved };

	return {
		sizes: distribute(
			moved.map((size, at) => (closed[at] ? 0 : size)),
			held
		),
		closed,
		back: start.back.map((size, at) =>
			closed[at] && !start.closed[at] ? backSize(start.sizes[at], closed.length) : size
		)
	};
}

/**
 * Drags the separator `delta` percentage points from where it started. A collapsible neighbour that
 * would be under half its smallest size collapses, and a collapsed one opens once it would be at
 * least that; until then nothing moves. Without `collapses` no pane collapses.
 */
export function drag(grip: Grip, delta: number, collapses = true): Layout {
	const { start, bounds, collapsible, index } = grip;
	const [grows, shrinks] = sides(index, delta);
	const distance = Math.abs(delta);
	const opens = start.closed[grows];

	if (!distance || (opens && distance < bounds.min[grows] / 2)) return start;

	const closes =
		collapses &&
		collapsible[shrinks] &&
		!start.closed[shrinks] &&
		start.sizes[shrinks] - distance < bounds.min[shrinks] / 2;
	const closed = start.closed.map((shut, at) =>
		at === grows ? false : shut || (at === shrinks && closes)
	);
	const reach = Math.max(
		distance,
		opens ? bounds.min[grows] : 0,
		closes ? start.sizes[shrinks] : 0
	);

	return shift(grip, closed, Math.sign(delta) * reach);
}

/** Collapses a pane beside the separator; the pane across it takes the room. */
function close(grip: Grip, pane: number): Layout {
	const { start, index } = grip;
	const closed = start.closed.map((shut, at) => shut || at === pane);

	return shift(grip, closed, start.sizes[pane] * (pane === index ? -1 : 1));
}

/**
 * Opens a collapsed pane beside the separator at the size it comes back to, within its limits. The
 * pane across the separator gives the room, and the others give what that one cannot.
 */
function open(grip: Grip, pane: number): Layout {
	const { start, bounds, index } = grip;
	const closed = start.closed.map((shut, at) => shut && at !== pane);
	const held = closeBounds(bounds, closed);
	const size = Math.max(held.min[pane], Math.min(held.max[pane], start.back[pane]));
	const layout = shift(grip, closed, size * (pane === index ? 1 : -1));
	const fix = (limits: readonly number[]) =>
		limits.map((limit, at) => (at === pane ? size : limit));
	const sizes = distribute(fix(layout.sizes), { min: fix(held.min), max: fix(held.max) });

	return { ...layout, sizes: distribute(sizes, held) };
}

/**
 * Moves the separator by an arrow key: opens the neighbour that would grow if it is collapsed,
 * collapses the one that would shrink if it can and is at its smallest, and else moves by `delta`.
 */
export function nudge(grip: Grip, delta: number): Layout {
	const { start, bounds, collapsible, index } = grip;
	const [grows, shrinks] = sides(index, delta);

	if (start.closed[grows]) return open(grip, grows);

	const smallest = start.sizes[shrinks] <= bounds.min[shrinks] + EPSILON;

	if (collapsible[shrinks] && !start.closed[shrinks] && smallest) return close(grip, shrinks);

	return shift(grip, start.closed, delta);
}

/** Index of the pane that Enter collapses or opens: the one before the separator if it can, else the one after. */
export function toggled(collapsible: readonly boolean[], index: number): number | undefined {
	return [index, index + 1].find((at) => collapsible[at]);
}

/** Collapses or opens a pane beside the separator. The last open pane stays open. */
export function toggle(grip: Grip, pane: number): Layout {
	const { closed } = grip.start;

	if (closed[pane]) return open(grip, pane);

	return closed.every((shut, at) => shut || at === pane) ? grip.start : close(grip, pane);
}

/** The smallest and largest size the separator can give the pane before it, collapsing included. */
export function reach({ start, bounds, collapsible, index }: Grip): { min: number; max: number } {
	const beside = (at: number) => at === index || at === index + 1;
	const { min, max } = closeBounds(
		bounds,
		start.closed.map((shut, at) => shut && !beside(at))
	);
	const lowest = min.map((value, at) => (beside(at) && collapsible[at] ? 0 : value));
	const [least, most] = [-Infinity, Infinity].map(
		(delta) => moveSeparator(start.sizes, { min: lowest, max }, index, delta)[index]
	);

	return { min: collapsible[index] ? 0 : least, max: most };
}

/** The stored list of collapsed panes after a gesture. Entries that have no effect stay in it. */
export function collapsedIds(
	panes: readonly { id: string; collapsible?: boolean }[],
	{ closed }: Layout,
	stored: readonly string[]
): string[] {
	const wasStored = (id: string) => stored.includes(id);
	const isOpen = (id: string) =>
		panes.some((pane, at) => pane.id === id && pane.collapsible && !closed[at]);
	const added = panes.filter(({ id }, at) => closed[at] && !wasStored(id)).map(({ id }) => id);

	return [...stored.filter((id) => !isOpen(id)), ...added];
}
