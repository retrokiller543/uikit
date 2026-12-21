import type { SplitPaneLimit } from './types.js';

/** A limit read from a {@link SplitPaneLimit}. */
export type ParsedLimit = { unit: 'percent' | 'px'; value: number };

/** The limits of one pane as given, read but not yet turned into percentages. */
export type PaneLimits = { min?: ParsedLimit; max?: ParsedLimit };

/** Limits of every pane as percentages of the shared room, by index. */
export type Bounds = { min: readonly number[]; max: readonly number[] };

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

	if (minimums > 100) fail(`the percentage minimums add up to ${minimums}, more than 100.`);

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

/** Scales sizes so that they add up to 100. Sizes that add up to 0 become equal shares. */
export function scaleTo100(sizes: readonly number[]): number[] {
	const total = sizes.reduce((sum, size) => sum + size, 0);

	if (total <= 0) return sizes.map(() => 100 / sizes.length);
	return sizes.map((size) => (size / total) * 100);
}

/**
 * The starting sizes: `stored` (by pane id) wins over a pane's own `size`; panes with neither share
 * what is left equally. The result adds up to 100. Entries of `stored` for unknown panes are ignored.
 */
export function initialSizes(
	panes: readonly { id: string; size?: number }[],
	stored?: Readonly<Record<string, number>>
): number[] {
	if (panes.length === 0) return [];

	const given = panes.map(({ id, size }) => {
		const own = stored !== undefined && Object.hasOwn(stored, id) ? stored[id] : size;
		return own !== undefined && Number.isFinite(own) && own >= 0 ? own : undefined;
	});
	const known = given.reduce<number>((sum, size) => sum + (size ?? 0), 0);
	const unsized = given.filter((size) => size === undefined).length;
	const rest = known < 100 ? 100 - known : 100 / panes.length;
	const share = unsized > 0 ? rest / unsized : 0;

	return scaleTo100(given.map((size) => size ?? share));
}

const EPSILON = 1e-9;

/**
 * The sizes the browser's flex algorithm shows for `sizes` within `bounds`: panes that break a limit
 * are frozen at it and the others share the rest in proportion. When limits cannot all hold, `min`
 * wins and the total goes above 100, as in CSS.
 */
export function distribute(sizes: readonly number[], bounds: Bounds): number[] {
	const result = [...sizes];
	const frozen = sizes.map(() => false);
	const clamp = (index: number, value: number) =>
		Math.max(bounds.min[index], Math.min(bounds.max[index], value));

	for (let round = 0; round <= sizes.length; round++) {
		const open = result.flatMap((_, index) => (frozen[index] ? [] : [index]));
		if (open.length === 0) break;

		const free = 100 - result.reduce((sum, size, i) => sum + (frozen[i] ? size : 0), 0);
		const grow = open.reduce((sum, index) => sum + sizes[index], 0);
		const tentative = open.map((index) =>
			grow > 0 ? (sizes[index] / grow) * Math.max(free, 0) : 0
		);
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

	const room = growing.reduce((sum, at) => sum + Math.max(0, bounds.max[at] - sizes[at]), 0);
	const give = shrinking.reduce((sum, at) => sum + Math.max(0, sizes[at] - bounds.min[at]), 0);
	const amount = Math.min(Math.abs(delta), room, give);

	let left = amount;
	for (const at of growing) {
		const step = Math.min(left, Math.max(0, bounds.max[at] - sizes[at]));
		result[at] += step;
		left -= step;
	}

	left = amount;
	for (const at of shrinking) {
		const step = Math.min(left, Math.max(0, sizes[at] - bounds.min[at]));
		result[at] -= step;
		left -= step;
	}

	return result;
}
