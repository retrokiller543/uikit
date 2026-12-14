/** Structural equality: arrays by index, objects by own members in any order, absent and `undefined` members alike ignored. */
export function sameValue(a: unknown, b: unknown): boolean {
	if (Array.isArray(a) || Array.isArray(b)) {
		return (
			Array.isArray(a) &&
			Array.isArray(b) &&
			a.length === b.length &&
			a.every((member, index) => sameValue(member, b[index]))
		);
	}

	if (typeof a === 'object' && typeof b === 'object' && a !== null && b !== null) {
		const keys = new Set([...Object.keys(a), ...Object.keys(b)]);

		return [...keys].every((key) => sameValue(ownMember(a, key), ownMember(b, key)));
	}

	return Object.is(a, b);
}

function ownMember(object: object, key: string): unknown {
	return Object.hasOwn(object, key) ? (object as Record<string, unknown>)[key] : undefined;
}
