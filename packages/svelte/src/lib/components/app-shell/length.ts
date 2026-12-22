// A dock's `size` goes into `grid-template-columns` or `-rows` as it is, and stored layouts come from
// cookies, so only one plain track length gets through.

const NUMBER = String.raw`(?:\d+(?:\.\d+)?|\.\d+)`;

const UNIT =
	'%|px|r?(?:em|ex|cap|ch|ic|lh)|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max)|cm|mm|q|in|pt|pc';

const LENGTH = new RegExp(`^(?:0|${NUMBER}(?:${UNIT}))$`, 'i');

const FLEX = new RegExp(`^${NUMBER}fr$`, 'i');

const KEYWORD = /^(?:auto|min-content|max-content)$/i;

const FUNCTION = /^(minmax|min|max|fit-content|clamp)\((.*)\)$/i;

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

/** The lowercase name and trimmed arguments of one of the functions, if `value` calls one. */
function parseCall(value: string): { name: string; args: string[] } | undefined {
	const [, name, list] = FUNCTION.exec(value) ?? [];
	const args = name ? splitArguments(list)?.map((part) => part.trim()) : undefined;

	return args && { name: name.toLowerCase(), args };
}

/**
 * Whether `value` is an argument of `min`, `max` or `clamp`: a length or one of those functions. CSS
 * reads a unitless `0` there as a number, which is not a length.
 */
function isMathArgument(value: string): boolean {
	return value !== '0' && isBreadth(value);
}

/** Whether `value` is a length, or a `min`, `max` or `clamp` of lengths. */
function isBreadth(value: string): boolean {
	if (LENGTH.test(value)) return true;

	const call = parseCall(value);

	if (!call || call.name === 'minmax' || call.name === 'fit-content') return false;
	if (call.name === 'clamp' && call.args.length !== 3) return false;

	return call.args.every(isMathArgument);
}

/**
 * Whether `value` is one CSS track length: a length or percentage, `0`, an `fr`, `auto`,
 * `min-content`, `max-content`, `minmax`, `fit-content`, or a `min`, `max` or `clamp` of lengths.
 * `fr` is not allowed as the minimum of `minmax`.
 */
export function isTrackLength(value: unknown): value is string {
	if (typeof value !== 'string') return false;

	const trimmed = value.trim();

	if (FLEX.test(trimmed) || KEYWORD.test(trimmed) || isBreadth(trimmed)) return true;

	const call = parseCall(trimmed);

	if (call?.name === 'fit-content') return call.args.length === 1 && isBreadth(call.args[0]);
	if (call?.name !== 'minmax' || call.args.length !== 2) return false;

	const [min, max] = call.args;

	return (
		(KEYWORD.test(min) || isBreadth(min)) && (FLEX.test(max) || KEYWORD.test(max) || isBreadth(max))
	);
}

/**
 * The `size`, `min` and `max` an element takes for a track length outside a grid track, where
 * `minmax`, `fit-content` and `fr` are not sizes. A value with `fr` in it gives none.
 */
export function elementSizes(track: string): { size?: string; min?: string; max?: string } {
	const trimmed = track.trim();
	const { name, args: [first, second] = [] } = parseCall(trimmed) ?? {};

	if (/[\d.]fr(?![a-z])/i.test(trimmed)) return {};
	if (name === 'minmax') return { min: first, max: second };
	if (name === 'fit-content') return { max: first };

	return { size: trimmed };
}
