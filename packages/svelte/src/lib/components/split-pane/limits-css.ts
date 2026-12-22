import type { PaneLimits, ParsedLimit } from './sizing.js';

const ROOM = 'var(--ui-split-pane-room)';

function toCss({ unit, value }: ParsedLimit): string {
	return unit === 'px' ? `${value}px` : `calc(${ROOM} * ${value} / 100)`;
}

/**
 * The limits of a pane as CSS lengths. While a pane is collapsed they do what `closeBounds` does, so
 * that the browser leaves no gap without a script knowing the pixels.
 */
export function limitsCss(
	limits: readonly PaneLimits[],
	closed: readonly boolean[],
	index: number
): { min: string; max: string } {
	if (closed[index]) return { min: '0px', max: '0px' };

	const { min, max } = limits[index];
	const others = limits.filter((_, at) => at !== index && !closed[at]);
	const largest = others.flatMap((other) => (other.max ? [toCss(other.max)] : []));
	const fills = closed.includes(true) && largest.length === others.length;
	const own = max ? toCss(max) : 'none';

	return {
		min: min ? toCss(min) : '0px',
		max: max && fills ? `max(${own}, ${[ROOM, ...largest].join(' - ')})` : own
	};
}
