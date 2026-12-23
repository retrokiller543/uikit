import type { HTMLAttributes } from 'astro/types';
import type {
	StepsItem as SelectableStepsItem,
	StepsItemState,
	StepsOrientation,
	StepsStatus,
	StepsStatusLabels
} from '@tosic/uikit-core/markup';
import type { OwnedAttributes } from '../../internal/owned.js';
import type { Template } from '../../internal/template.js';

export type { StepsItemState, StepsOrientation, StepsStatus, StepsStatusLabels };

/** One step of a {@link Steps} list. Extra members are kept and reach the `step` template. */
export type StepsItem = Omit<SelectableStepsItem, 'selectable'> & {
	/** Makes the step's content a link to this address. Without one it is plain text. */
	href?: string;
};

/** The props of a `step` template: the step itself, and where it stands in the list. */
export type StepsTemplateProps<Item extends StepsItem = StepsItem> = {
	/** The step to show, extra fields included. */
	step: Item;
} & StepsItemState;

/** Props of {@link Steps}. `class` and every other attribute go to the `<ol>`. */
export type StepsProps<Item extends StepsItem = StepsItem> = Omit<HTMLAttributes<'ol'>, 'role'> &
	OwnedAttributes<'aria-current'> & {
		/** The steps, in order. Ids must be non-empty and unique, and at most one step `current`. */
		steps: readonly Item[];
		/** Renders a step's label and description region. */
		step?: Template<StepsTemplateProps<NoInfer<Item>>>;
		/** The visible text of every status. @default English: 'Complete', 'Current', … */
		statusLabels?: StepsStatusLabels;
		/** The axis the steps run along, exposed as `data-orientation`. @default 'horizontal' */
		orientation?: StepsOrientation;
	};
