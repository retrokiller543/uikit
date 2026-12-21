import type { SplitPaneLimit, SplitPaneSizes } from './types.js';

/** A limit read from a {@link SplitPaneLimit}. */
export type ParsedLimit = { unit: 'percent' | 'px'; value: number };

/** The limits of one pane as given, read but not yet turned into percentages. */
export type PaneLimits = { min?: ParsedLimit; max?: ParsedLimit };

/** Limits of every pane as percentages of the shared room, by index. */
export type Bounds = { min: readonly number[]; max: readonly number[] };

/** Differences up to this are rounding noise. */
export const EPSILON = 1e-9;

/** The least a pane weighs when the free space is shared out: the CSS grow factor is at least 1 for a size times 10000. */
const MIN_WEIGHT = 1e-4;

const PIXELS = /^(\d+\.?\d*|\.\d+)px$/;

function fail(message: string): never {
	throw new RangeError(`SplitPane: ${message}`);
}

/** Reads a limit: a percentage from 0 to 100, or pixels such as `'200px'`. Throws a `RangeError` otherwise. */
export function parseLimit(
	value: SplitPaneLimit | undefined,
	name: string,
	paneId: string
): ParsedLimit | undefined {
	if (value === undefined) return undefined;

	if (typeof value === 'number') {
		if (!Number.isFinite(value) || value < 0 || value > 100) {
			fail(`${name} of pane "${paneId}" must be a percentage from 0 to 100, got ${value}.`);
		}

		return { unit: 'percent', value };
	}

	const match = PIXELS.exec(value);

	if (match === null) fail(`${name} of pane "${paneId}" must look like "200px", got "${value}".`);

	return { unit: 'px', value: Number(match[1]) };
}

/** Throws a `RangeError` unless `step` is a finite number above 0. */
export function validateStep(step: number): number {
	if (!Number.isFinite(step) || step <= 0) fail(`step must be a number above 0, got ${step}.`);

	return step;
}

/** Throws a `RangeError` unless `size` is undefined or a finite number of 0 or more. */
export function validateSize(size: number | undefined, paneId: string): number | undefined {
	if (size !== undefined && (!Number.isFinite(size) || size < 0)) {
		fail(`size of pane "${paneId}" must be a finite number of 0 or more, got ${size}.`);
	}

	return size;
}

/**
 * Reads and checks the limits of every pane: each `min` and `max`, `min` above `max` in the same
 * unit, and percentage minimums that add up to more than 100. Throws a `RangeError` otherwise.
 */
export function readLimits(
	panes: readonly { id: string; min?: SplitPaneLimit; max?: SplitPaneLimit }[]
): PaneLimits[] {
	let minimums = 0;

	const limits = panes.map(({ id, min, max }) => {
		const parsed: PaneLimits = {
			min: parseLimit(min, 'min', id),
			max: parseLimit(max, 'max', id)
		};

		if (parsed.min && parsed.max && parsed.min.unit === parsed.max.unit) {
			if (parsed.min.value > parsed.max.value) {
				fail(`min (${min}) of pane "${id}" must not be above its max (${max}).`);
			}
		}

		if (parsed.min?.unit === 'percent') minimums += parsed.min.value;

		return parsed;
	});

	if (minimums > 100 + EPSILON)
		fail(`the percentage minimums add up to ${minimums}, more than 100.`);

	return limits;
}

/**
 * Turns limits into percentages of `room`, the shared room in pixels. Without a measured room
 * (`undefined` or 0) a pixel `min` counts as 0 and a pixel `max` as 100.
 */
export function resolveBounds(limits: readonly PaneLimits[], room: number | undefined): Bounds {
	const measured = room !== undefined && room > 0;
	const toPercent = (limit: ParsedLimit | undefined, fallback: number) => {
		if (limit === undefined) return fallback;

		if (limit.unit === 'percent') return limit.value;

		return measured ? (limit.value / room) * 100 : fallback;
	};

	return {
		min: limits.map((limit) => toPercent(limit.min, 0)),
		max: limits.map((limit) => toPercent(limit.max, 100))
	};
}

/** The sum of sizes. */
export function total(sizes: readonly number[]): number {
	return sizes.reduce((sum, size) => sum + size, 0);
}

/** Scales sizes so that they add up to 100. Sizes that add up to 0 become equal shares. */
export function scaleTo100(sizes: readonly number[]): number[] {
	const sum = total(sizes);

	if (sum <= 0) return sizes.map(() => 100 / sizes.length);

	return sizes.map((size) => (size / sum) * 100);
}

/** What the size functions read of a pane. */
type SizedPane = { id: string; size?: number };

/** Whether `stored` has an entry of its own for the pane with this id. */
function hasEntry(stored: Readonly<SplitPaneSizes> | undefined, id: string): boolean {
	return stored !== undefined && Object.hasOwn(stored, id);
}

/** The size given for a pane: the one in `stored`, else its own. Throws a `RangeError` for a bad one. */
function givenSize({ id, size }: SizedPane, stored?: Readonly<SplitPaneSizes>): number | undefined {
	return validateSize(hasEntry(stored, id) ? stored![id] : size, id);
}

/**
 * The starting sizes: `stored` (by pane id) wins over a pane's own `size`; panes with neither share
 * what is left equally, or get an equal share when nothing is left. When all the entries of `stored`,
 * those of panes that are not there included, add up to 100 and some but not all of these panes have
 * one, those are the kept sizes of {@link keepSizes} and the others get their own size or an equal
 * share, so that a fresh render shows what a live one does. The result adds up to 100. Entries of
 * `stored` for panes that are not there are otherwise ignored.
 */
export function initialSizes(
	panes: readonly SizedPane[],
	stored?: Readonly<SplitPaneSizes>
): number[] {
	const given = panes.map((pane) => givenSize(pane, stored));
	const kept = panes.flatMap(({ id }, at) =>
		hasEntry(stored, id) ? [[id, given[at]!] as const] : []
	);
	const filled = total(Object.values(stored ?? {})) >= 100 - EPSILON;

	if (filled && kept.length > 0 && kept.length < panes.length) {
		return keepSizes(panes, Object.fromEntries(kept), stored);
	}

	const known = total(given.map((size) => size ?? 0));
	const unsized = given.filter((size) => size === undefined).length;
	const share = known < 100 ? (100 - known) / unsized : known / (panes.length - unsized);

	return scaleTo100(given.map((size) => size ?? share));
}

/**
 * The sizes after the list of panes changed. Panes in `previous` keep their sizes relative to each
 * other; a new pane gets the size given for it, else an equal share. When `stored` has an entry for a
 * new pane and for every pane that stays, the sizes start over from it, as {@link initialSizes} does. The result adds up to 100.
 */
export function keepSizes(
	panes: readonly SizedPane[],
	previous: Readonly<SplitPaneSizes>,
	stored?: Readonly<SplitPaneSizes>
): number[] {
	const isKept = ({ id }: SizedPane) => Object.hasOwn(previous, id);
	const kept = scaleTo100(panes.filter(isKept).map(({ id }) => previous[id]));
	const isStored = ({ id }: SizedPane) => hasEntry(stored, id);
	const returning =
		panes.some((pane) => !isKept(pane) && isStored(pane)) && panes.filter(isKept).every(isStored);

	if (kept.length === 0 || returning) return initialSizes(panes, stored);

	const added = panes.map((pane) =>
		isKept(pane) ? undefined : (givenSize(pane, stored) ?? 100 / panes.length)
	);
	const taken = total(added.map((size) => size ?? 0));
	const room = taken < 100 ? 100 - taken : 100;
	let next = 0;

	return scaleTo100(added.map((size) => size ?? (kept[next++] * room) / 100));
}

/** Whether two lists of sizes are the same but for rounding noise. */
export function sameSizes(a: readonly number[], b: readonly number[]): boolean {
	return a.every((size, index) => Math.abs(size - b[index]) < EPSILON);
}

/**
 * The sizes the browser's flex algorithm shows for `sizes` within `bounds`: panes that break a limit
 * are frozen at it and the others keep their size and share what is left over (or give up what is
 * missing) as flexbox does: by weight, which is at least `MIN_WEIGHT` so that panes of size 0 still
 * share equally, or by size when shrinking. When limits cannot all hold, `min` wins and the total
 * goes above 100, as in CSS.
 */
export function distribute(sizes: readonly number[], bounds: Bounds): number[] {
	const result = [...sizes];
	const frozen = sizes.map(() => false);
	const clamp = (index: number, value: number) =>
		Math.max(bounds.min[index], Math.min(bounds.max[index], value));

	for (let round = 0; round <= sizes.length; round++) {
		const open = result.flatMap((_, index) => (frozen[index] ? [] : [index]));

		if (open.length === 0) break;

		const held = total(result.filter((_, index) => frozen[index]));
		const spare = Math.max(100 - held, 0) - total(open.map((index) => sizes[index]));
		const weigh = (index: number) =>
			spare < 0 ? sizes[index] : Math.max(sizes[index], MIN_WEIGHT);
		const weights = open.reduce((sum, index) => sum + weigh(index), 0);
		const tentative = open.map((index) => sizes[index] + (spare * weigh(index)) / weights);
		const clamped = open.map((index, at) => clamp(index, tentative[at]));
		const violation = clamped.reduce((sum, value, at) => sum + value - tentative[at], 0);

		const freeze = open.filter((_, at) => {
			if (violation > EPSILON) return clamped[at] - tentative[at] > EPSILON;

			if (violation < -EPSILON) return tentative[at] - clamped[at] > EPSILON;

			return true;
		});

		open.forEach((index, at) => (result[index] = clamped[at]));
		for (const index of freeze) frozen[index] = true;
	}

	return result;
}

/**
 * Moves the separator after pane `index` by `delta` percentage points (positive grows the panes
 * before it). The side that grows takes room pane by pane from the nearest outward, up to each
 * `max`; the other side gives it up the same way, down to each `min`. Moves less when either side
 * runs out. `delta` may be `Infinity` to go as far as the limits allow. Returns new sizes.
 * Both sides move by the same amount: the least of `delta`, the room to grow and the give.
 */
export function moveSeparator(
	sizes: readonly number[],
	bounds: Bounds,
	index: number,
	delta: number
): number[] {
	const result = [...sizes];

	if (delta === 0 || Number.isNaN(delta) || index < 0 || index >= sizes.length - 1) return result;

	const before = Array.from({ length: index + 1 }, (_, at) => index - at);
	const after = Array.from({ length: sizes.length - index - 1 }, (_, at) => index + 1 + at);
	const [growing, shrinking] = delta > 0 ? [before, after] : [after, before];
	const room = (at: number) => Math.max(0, bounds.max[at] - sizes[at]);
	const give = (at: number) => Math.max(0, sizes[at] - bounds.min[at]);
	const available = (order: readonly number[], capacity: (at: number) => number) =>
		order.reduce((sum, at) => sum + capacity(at), 0);
	const amount = Math.min(Math.abs(delta), available(growing, room), available(shrinking, give));

	const spread = (order: readonly number[], capacity: (at: number) => number, sign: number) => {
		let left = amount;

		for (const at of order) {
			const step = Math.min(left, capacity(at));

			result[at] += sign * step;
			left -= step;
		}
	};

	spread(growing, room, 1);
	spread(shrinking, give, -1);

	return result;
}
