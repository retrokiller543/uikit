// A dock's `size` goes into `grid-template-columns` or `-rows` as it is, and stored layouts come from
// cookies, so only one plain track length gets through.

const PLAIN = /^(?:auto|0|(?:\d+\.?\d*|\.\d+)[a-z%]{1,5})$/i;

const FUNCTION = /^(minmax|min|max|fit-content|clamp)\((.*)\)$/i;

/** How many arguments each function takes: exactly, or at least with `Infinity` as the most. */
const ARITY: Record<string, [least: number, most: number]> = {
	minmax: [2, 2],
	min: [1, Infinity],
	max: [1, Infinity],
	'fit-content': [1, 1],
	clamp: [3, 3]
};

/** The comma-separated arguments of a function call, or `undefined` when the parentheses don't balance. */
function splitArguments(list: string): string[] | undefined {
	const parts: string[] = [];
	let depth = 0;
	let start = 0;

	for (let index = 0; index < list.length; index++) {
		const char = list[index];

		if (char === '(') depth++;
		else if (char === ')') depth--;
		else if (char === ',' && depth === 0) {
			parts.push(list.slice(start, index));
			start = index + 1;
		}

		if (depth < 0) return undefined;
	}

	return depth === 0 ? [...parts, list.slice(start)] : undefined;
}

/**
 * Whether `value` is one CSS track length: a number with a unit, `0`, `auto`, or a `minmax`, `min`,
 * `max`, `fit-content` or `clamp` of those.
 */
export function isTrackLength(value: unknown): value is string {
	if (typeof value !== 'string') return false;

	const trimmed = value.trim();

	if (PLAIN.test(trimmed)) return true;

	const call = FUNCTION.exec(trimmed);

	if (!call) return false;

	const [least, most] = ARITY[call[1].toLowerCase()];
	const parts = splitArguments(call[2]);

	return (
		parts !== undefined &&
		parts.length >= least &&
		parts.length <= most &&
		parts.every(isTrackLength)
	);
}
