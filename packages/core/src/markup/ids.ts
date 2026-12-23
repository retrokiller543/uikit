/** Throws unless every id is non-empty, not `NaN` and unique; returns `items` otherwise. `noun` names an item in the message. */
export function validateIds<Item extends { id: string | number }>(
	items: readonly Item[],
	noun: string
): readonly Item[] {
	const seen = new Set<string | number>();

	for (const [index, item] of items.entries()) {
		if (String(item.id).trim() === '') throw new Error(`${noun} ${index} needs a non-empty id.`);

		if (Number.isNaN(item.id)) throw new Error(`${noun} ${index} needs an id that is not NaN.`);

		if (seen.has(item.id)) throw new Error(`${noun} id "${item.id}" is not unique.`);

		seen.add(item.id);
	}

	return items;
}
