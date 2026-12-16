/** Resolves an option given as a value or as a getter. */
export function read<T>(value: T | (() => T) | undefined): T | undefined {
	return typeof value === 'function' ? (value as () => T)() : value;
}
