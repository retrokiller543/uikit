/**
 * Where a step stands: `complete` is finished, `current` is the one active step, `upcoming` is
 * required but not started, `blocked` waits on an outside condition, `invalid` needs correcting,
 * and `optional` has not started and may be skipped.
 */
export type StepsStatus = 'complete' | 'current' | 'upcoming' | 'blocked' | 'invalid' | 'optional';

/** The visible text of every status. A set replaces the English defaults as a whole. */
export type StepsStatusLabels = Record<StepsStatus, string>;

/** One step of a {@link Steps} list. Extra members are kept and reach the `step` snippet. */
export type StepsItem = {
	/** Stable identity, used for keyed rendering and passed to `onselect`. Non-empty and unique. */
	id: string;
	/** Visible text, used when no `step` snippet is given. */
	label: string;
	/** Supporting text shown below the label. */
	description?: string;
	/** Where the step stands, exposed as `data-status`. At most one step may be `current`. */
	status: StepsStatus;
	/** Renders the step as a button that calls `onselect`, which is then required. @default false */
	selectable?: boolean;
};

/** What the `step` snippet receives about the step it renders. */
export type StepsItemState = {
	/** Position of the step in `steps`. */
	index: number;
	/** Number of steps. */
	count: number;
	/** One-based position, as the marker shows it. */
	number: number;
	/** Visible text of the step's status. */
	statusLabel: string;
};

/** The axis the steps run along, exposed as `data-orientation`. */
export type StepsOrientation = 'horizontal' | 'vertical';
/** The English status texts, used by Steps and StepFlow. */
export const defaultStatusLabels: StepsStatusLabels = {
	complete: 'Complete',
	current: 'Current',
	upcoming: 'Upcoming',
	blocked: 'Blocked',
	invalid: 'Invalid',
	optional: 'Optional'
};

/** Like `validateIds` for the steps of Steps and StepFlow, with their error messages. Returns `items`. */
export function validateStepIds<Item extends { id: string }>(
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

/** Throws on a blank or duplicate id and on more than one current step; returns `steps`. */
export function validateSteps<Item extends StepsItem>(steps: readonly Item[]): readonly Item[] {
	const current = validateStepIds(steps, 'Steps').filter(
		(step) => step.status === 'current'
	).length;

	if (current > 1) {
		throw new Error(`Steps accepts at most one current step; received ${current}.`);
	}

	return steps;
}
