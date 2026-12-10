import type { Snippet } from 'svelte';
import type { HTMLOlAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';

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

/** The data a {@link Steps} renders. */
type StepsSource<Item extends StepsItem> = {
	/** The steps, in order. Ids must be non-empty and unique, and at most one step `current`. */
	steps: readonly Item[];
};

/** How a {@link Steps} lets a consumer customize a step. */
type StepsTemplates<Item extends StepsItem> = {
	/**
	 * Renders a step's label and description region. Steps keeps the list item, marker, status text
	 * and `aria-current`. In a selectable step it renders inside the button, so it must not contain
	 * interactive content.
	 */
	step?: Snippet<[Item, StepsItemState]>;
};

/** Props of {@link Steps}. `class` and every other attribute go to the `<ol>`. */
export type StepsProps<Item extends StepsItem = StepsItem> = Omit<
	HTMLOlAttributes,
	'children' | 'role' | 'aria-current' | 'onselect'
> &
	DataDrivenAuthoring<StepsSource<Item>, StepsTemplates<Item>> & {
		/** The visible text of every status. @default English: 'Complete', 'Current', … */
		statusLabels?: StepsStatusLabels;
		/** The axis the steps run along, exposed as `data-orientation`. @default 'horizontal' */
		orientation?: StepsOrientation;
		/** Called with the id of a `selectable` step the user activates. It replaces the native `select` event handler. */
		onselect?: (id: NoInfer<Item['id']>) => void;
	};
