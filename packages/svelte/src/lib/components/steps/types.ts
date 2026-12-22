import type { Snippet } from 'svelte';
import type { HTMLOlAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type {
	StepsStatusLabels,
	StepsItem,
	StepsItemState,
	StepsOrientation
} from '@tosic/uikit-core/markup';

export type { StepsStatusLabels, StepsItem, StepsItemState, StepsOrientation };
export type { StepsStatus } from '@tosic/uikit-core/markup';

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
