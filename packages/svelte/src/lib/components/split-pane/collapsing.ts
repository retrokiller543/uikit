import {
	distribute,
	EPSILON,
	moveSeparator,
	sameSizes,
	scaleTo100,
	total,
	type Bounds
} from './sizing.js';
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
	/** The collapses a person made, so that opening one gives the room back. */
	memory?: Memory;
};

/** What the panes show and which are collapsed. */
type Shown = { sizes: readonly number[]; closed: readonly boolean[] };

/** One collapse by a person: the pane ids it was made over, and what was shown before and after. */
export type Collapse = { ids: readonly string[]; before: Shown; after: Shown };

/** The panes' ids and the collapses made over them, oldest first. */
export type Memory = { ids: readonly string[]; collapses: readonly Collapse[] };

/** Whether two lists of collapsed flags are the same. */
export function sameClosed(a: readonly boolean[], b: readonly boolean[]): boolean {
	return a.every((shut, at) => shut === b[at]);
}

const sameShown = (a: Shown, b: Shown) =>
	sameClosed(a.closed, b.closed) && sameSizes(a.sizes, b.sizes);

const sameIds = (made: Collapse, ids: readonly string[]) => made.ids.join() === ids.join();

const lastAt = (collapses: readonly Collapse[], test: (made: Collapse) => boolean) =>
	collapses.map(test).lastIndexOf(true);

/**
 * The collapses to remember after a gesture moved `start` to `layout`. A collapse is added to those
 * that lead to `start`; an open that undoes one drops it and the ones after it; anything else, such
 * as a resize, drops all, since opening could no longer give back what was there.
 */
export function remember({ ids, collapses }: Memory, start: Layout, layout: Layout): Collapse[] {
	const mine = collapses.filter((made) => sameIds(made, ids));
	const shut = layout.closed.some((now, at) => now && !start.closed[at]);
	const opened = start.closed.some((was, at) => was && !layout.closed[at]);

	if (shut && !opened) {
		const last = lastAt(mine, (made) => sameShown(made.after, start));

		return [...mine.slice(0, last + 1), { ids, before: start, after: layout }];
	}

	if (opened && !shut)
		return mine.slice(
			0,
			Math.max(
				0,
				lastAt(mine, (made) => sameShown(made.before, layout))
			)
		);

	return shut || opened || !sameSizes(layout.sizes, start.sizes) ? [] : mine;
}

/**
 * The limits while some panes are collapsed: those panes are held at 0. When the open panes cannot
 * fill the room at their largest, each may also take what the others leave, so that no gap stays.
 * Without a collapsed pane the limits are as given.
 */
export function closeBounds({ min, max }: Bounds, closed: readonly boolean[]): Bounds {
	if (!closed.includes(true)) return { min, max };

	const room = total(max.filter((_, at) => !closed[at]));

	return {
		min: min.map((value, at) => (closed[at] ? 0 : value)),
		max: max.map((value, at) => (closed[at] ? 0 : Math.max(value, 100 - room + value)))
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

/** What the open panes of stored sizes add up to: what the collapsed ones leave, or an equal share each when that is under 1. */
function openTotal(collapsed: number, open: number, count: number): number {
	const left = 100 - collapsed;

	return left >= 1 ? left : (100 * open) / count;
}

/**
 * The size each pane comes back to when it is opened, from the sizes asked for. Sizes written by
 * {@link storedSizes} are taken as they are, since every collapsed pane keeps the size it had and
 * they can add up to more than 100. Others, such as sizes of the app, are scaled. With every pane
 * collapsed, stored sizes add up to at least 100 and none is above it.
 */
export function backSizes(
	ids: readonly string[],
	asked: readonly number[],
	closed: readonly boolean[],
	stored: Readonly<SplitPaneSizes> = {}
): number[] {
	const entries = ids.map((id) => (Object.hasOwn(stored, id) ? stored[id] : NaN));
	const open = entries.filter((_, at) => !closed[at]);
	const shut = total(entries.filter((_, at) => closed[at]));
	const written =
		open.length === 0
			? total(entries) >= 100 - EPSILON && entries.every((size) => size <= 100)
			: Math.abs(total(open) - openTotal(shut, open.length, ids.length)) < EPSILON;

	return (written ? entries : asked).map((size) => backSize(size, ids.length));
}

/**
 * The sizes to store for a layout. A collapsed pane keeps the size it comes back to, and the open
 * panes share what that leaves of 100, or an equal share each when it leaves less than 1.
 */
export function storedSizes({ sizes, closed, back }: Layout): readonly number[] {
	const shut = total(back.filter((_, at) => closed[at]));
	const open = closed.filter((each) => !each).length;
	const shares = openSizes(sizes, closed, openTotal(shut, open, closed.length));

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

	if (sameClosed(closed, start.closed)) return { ...start, sizes: moved };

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
 * pane across the separator gives the room, and the others give what that one cannot. When the
 * layout and the size it comes back to are still those that collapsing it left, the sizes from
 * before come back instead.
 */
function open(grip: Grip, pane: number): Layout {
	const { start, bounds, index } = grip;
	const closed = start.closed.map((shut, at) => shut && at !== pane);
	const held = closeBounds(bounds, closed);
	const { ids = [], collapses = [] } = grip.memory ?? {};
	const at = lastAt(
		collapses,
		(made) =>
			sameIds(made, ids) &&
			sameShown(made.after, start) &&
			sameClosed(made.before.closed, closed) &&
			Math.abs(backSize(made.before.sizes[pane], closed.length) - start.back[pane]) < EPSILON
	);
	const undone = collapses[at];

	if (undone) return { ...start, sizes: distribute(undone.before.sizes, held), closed };

	const size = Math.max(held.min[pane], Math.min(held.max[pane], start.back[pane]));
	const layout = shift(grip, closed, size * (pane === index ? 1 : -1));
	const fix = (limits: readonly number[]) =>
		limits.map((limit, at) => (at === pane ? size : limit));
	const sizes = distribute(fix(layout.sizes), { min: fix(held.min), max: fix(held.max) });

	return { ...layout, sizes: distribute(sizes, held) };
}

/**
 * Moves the separator by an arrow key: opens the neighbour that would grow if it is collapsed,
 * collapses the one that would shrink if it can and is at its smallest or the move would change
 * nothing, as when the pane that grows is at its largest, and else moves by `delta`.
 */
export function nudge(grip: Grip, delta: number): Layout {
	const { start, bounds, collapsible, index } = grip;
	const [grows, shrinks] = sides(index, delta);

	if (start.closed[grows]) return open(grip, grows);

	const moved = shift(grip, start.closed, delta);
	const stuck =
		start.sizes[shrinks] <= bounds.min[shrinks] + EPSILON || sameSizes(moved.sizes, start.sizes);

	return collapsible[shrinks] && !start.closed[shrinks] && stuck ? close(grip, shrinks) : moved;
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
