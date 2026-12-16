import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type {
	CriterionDefinition,
	CriterionValue,
	SortDirection
} from '@tosic/uikit-core/collection';
import type { Collection } from '../../collection/types.js';
import type { AccessibleName } from '../../utils/index.js';

/**
 * The texts and accessible names of a FilterBar's parts. A partial set is merged over the English
 * defaults.
 */
export type FilterBarLabels = {
	/**
	 * The text of the option that sets a single-choice criterion back to its default, and what a chip
	 * shows for a criterion that is not active.
	 * @default 'Any'
	 */
	any: string;
	/**
	 * The accessible name of a range criterion's lower bound input.
	 * @default 'Min'
	 */
	min: string;
	/**
	 * The accessible name of a range criterion's upper bound input.
	 * @default 'Max'
	 */
	max: string;
	/**
	 * The accessible name of a chip's clear button, given the criterion's label.
	 * @default 'Clear City' for a criterion labelled City
	 */
	clear: (label: string) => string;
	/**
	 * The text of the reset button, which sets every criterion back to its default.
	 * @default 'Reset'
	 */
	reset: string;
	/**
	 * The accessible name of the sort select.
	 * @default 'Sort by'
	 */
	sort: string;
	/**
	 * The text of the sort select's placeholder option, which clears the sort.
	 * @default 'Default'
	 */
	sortDefault: string;
	/**
	 * The text of a sort option, given the sort's label and its direction.
	 * @default 'Name (ascending)' for a sort labelled Name
	 */
	sortOption: (label: string, direction: SortDirection) => string;
	/**
	 * The polite announcement of the result, given the number of items in the whole collection.
	 * @default '12 results' for 12 items, and '1 result' for one
	 */
	results: (total: number) => string;
	/**
	 * The text of a range criterion's value in a chip's name, given its bounds; a side that is empty
	 * or not a finite number is `undefined`.
	 * @default '5 to 9', 'from 5' or 'up to 9'
	 */
	range: (min: number | undefined, max: number | undefined) => string;
	/**
	 * The accessible name of a chip's trigger and of its panel, given the criterion's label, a text
	 * for its value, and the criterion's id and raw value. The text is the chosen options' labels
	 * joined by commas (a value that no option has shows as itself), `range(min, max)` for a range,
	 * `any` when nothing is chosen, and for a custom criterion without options a string, number or
	 * boolean as text. Any other value of a custom criterion has an empty text, so the default
	 * shows only the criterion's label; an app can name such a value itself from `context.value`.
	 * @default 'City: Stockholm, Malmo' for a criterion labelled City
	 */
	value: (label: string, value: string, context: { id: string; value: CriterionValue }) => string;
};

/** What a FilterBar tells the `criterion` snippet about a custom criterion that has no options. */
export type FilterBarCriterionContext<Id extends string = string> = {
	/** The id of the criterion in the collection's definitions. */
	id: Id;
	/** The criterion's definition, with its label, kind and default value. */
	definition: CriterionDefinition<any, CriterionValue>;
	/** The criterion's current value. */
	value: CriterionValue;
	/** Sets the criterion's value on the collection's query. */
	set: (value: CriterionValue) => void;
	/** Sets the criterion back to its default value. */
	reset: () => void;
};

/**
 * Props of {@link FilterBar}. It is a named `<search>` element that renders a collection's criteria
 * and sort. `class` and every other attribute go to the `<search>`.
 */
export type FilterBarProps<Id extends string = string> = Omit<
	HTMLAttributes<HTMLElement>,
	'children' | 'aria-label' | 'aria-labelledby'
> &
	AccessibleName & {
		/** The collection whose criteria and sort the bar edits, through its `query`. */
		collection: Collection<any, Record<Id, CriterionDefinition<any, any>>, any>;
		/**
		 * The ids of the criteria to show, in order. Criteria not listed are left out of the bar but
		 * still apply. An id the collection does not define throws `CollectionError`
		 * `unknown-criterion`.
		 * @default every criterion, in the order of the collection's definitions
		 */
		criteria?: readonly NoInfer<Id>[];
		/**
		 * Shows the sort select when the collection defines at least one sort.
		 * @default true
		 */
		sort?: boolean;
		/**
		 * Shows the polite result count. It is empty while there are no results and the current query
		 * has not loaded.
		 * @default true
		 */
		summary?: boolean;
		/**
		 * The milliseconds to wait after the last keystroke before a search text or a range bound is
		 * written to the query. Enter, leaving the field or closing a range's panel writes at once.
		 * Zero writes every keystroke.
		 * @default 0
		 */
		debounce?: number;
		/**
		 * Renders a custom criterion that has no `options`. Custom criteria with `options` render as
		 * a select, with several choices when their default value is an array. Showing a custom
		 * criterion that has neither `options` nor this snippet throws `CollectionError`
		 * `missing-criterion-snippet`.
		 */
		criterion?: Snippet<[FilterBarCriterionContext<NoInfer<Id>>]>;
		/** Extra content placed after the sort and the reset button, such as a layout toggle. */
		actions?: Snippet;
		/**
		 * The texts and accessible names of the bar's parts. A partial set is merged over the English
		 * defaults.
		 */
		labels?: Partial<FilterBarLabels>;
	};
