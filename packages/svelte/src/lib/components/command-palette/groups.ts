import type { CommandPaletteItem } from './types.js';

/** A run of options under one heading; `heading` is undefined for the commands without a group. */
export type Section<Option> = { heading: string | undefined; options: Option[] };

/** Ungrouped commands first, then each group's commands, groups in order of first appearance. */
export function arrange<Item extends CommandPaletteItem>(items: readonly Item[]): Item[] {
	const groups = new Map<string | undefined, Item[]>([[undefined, []]]);

	for (const item of items) {
		const key = item.group || undefined;
		const members = groups.get(key) ?? [];

		members.push(item);
		groups.set(key, members);
	}

	return [...groups.values()].flat();
}

/** Splits options that `arrange` ordered into the sections their group makes. */
export function sections<Option>(
	options: readonly Option[],
	groupOf: (option: Option) => string | undefined
): Section<Option>[] {
	const result: Section<Option>[] = [];

	for (const option of options) {
		const heading = groupOf(option) || undefined;
		const last = result.at(-1);

		if (last && last.heading === heading) last.options.push(option);
		else result.push({ heading, options: [option] });
	}

	return result;
}
