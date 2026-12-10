import type { StepsItem, StepsStatusLabels } from './types.js';

/** The English status texts. Internal: StepFlow shares them. */
export const defaultStatusLabels: StepsStatusLabels = {
	complete: 'Complete',
	current: 'Current',
	upcoming: 'Upcoming',
	blocked: 'Blocked',
	invalid: 'Invalid',
	optional: 'Optional'
};

/** Throws unless every id is non-empty and unique; returns `items`. Internal: StepFlow shares it. */
export function validateIds<Item extends { id: string }>(
	items: readonly Item[],
	component: string
): readonly Item[] {
	const seen = new Set<string>();

	for (const [index, item] of items.entries()) {
		if (item.id.trim() === '') {
			throw new Error(`${component} step at index ${index} must have a non-empty id.`);
		}
		if (seen.has(item.id)) throw new Error(`${component} step id "${item.id}" must be unique.`);
		seen.add(item.id);
	}

	return items;
}

/** Throws on a blank or duplicate id and on more than one current step; returns `steps`. Internal. */
export function validateSteps<Item extends StepsItem>(steps: readonly Item[]): readonly Item[] {
	const current = validateIds(steps, 'Steps').filter((step) => step.status === 'current').length;

	if (current > 1) {
		throw new Error(`Steps accepts at most one current step; received ${current}.`);
	}

	return steps;
}
