import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { AccessibleName } from '../../utils/index.js';
import type { StepsStatusLabels } from '../steps/types.js';

/** A failed validation or completion: the message shown, and an element of the panel to focus. */
export type StepFlowError = {
	/** Text shown in the error part and referenced by the panel's `aria-describedby`. */
	message: string;
	/** Id of an element inside the active panel to focus; the error part gets focus otherwise. */
	focusId?: string;
};

/** What a step's `validate` returns, at once or in a promise: `true`, or the error to show. */
export type StepFlowValidation = true | StepFlowError;

/** What moved the current step: a scope call, or a step that stopped being eligible. */
export type StepFlowChangeSource = 'next' | 'previous' | 'goTo' | 'eligibility';

/** Passed to `onstepchange` after the current step has changed. */
export interface StepFlowChangeEvent<Id extends string = string> {
	/** The new current step; `undefined` when no step is eligible. */
	readonly current: Id | undefined;
	/** The step that was current before. */
	readonly previous: Id | undefined;
	/** What moved the current step. */
	readonly source: StepFlowChangeSource;
}

/** One step of a {@link StepFlow}. */
export type StepFlowStep<State extends object, Id extends string = string> = {
	/** Stable identity: the element ids derive from it. Non-empty and unique. */
	id: Id;
	/** The panel's heading and the step's text in the progress. */
	label: string;
	/** Supporting text below the heading, referenced by the panel's `aria-describedby`. */
	description?: string;
	/** Renders the panel's content, with the flow's scope. */
	content: Snippet<[StepFlowScope<State, Id>]>;
	/** Whether the step belongs to the flow for this state; read again whenever the state changes. */
	when?: (state: Readonly<State>) => boolean;
	/** Checks the step before `next` leaves it. A throw or rejection shows `labels.validationError`. */
	validate?: (state: Readonly<State>) => StepFlowValidation | Promise<StepFlowValidation>;
};

/** What the scope tells about each declared step, eligible or not. */
export type StepFlowStepInfo<Id extends string = string> = {
	/** The step's id. */
	id: Id;
	/** The step's label. */
	label: string;
	/** The step's description. */
	description?: string;
	/** Position among the declared steps. */
	index: number;
	/** Number of declared steps. */
	count: number;
	/** Whether the step belongs to the flow for the current state. */
	eligible: boolean;
	/** Whether the step is the current one. */
	current: boolean;
	/** Whether the step is eligible and before the current one. */
	completed: boolean;
};

/** The state and navigation each step's content and the snippets receive. */
export type StepFlowScope<State extends object, Id extends string = string> = {
	/** The flow's state. Replace it through `setState` rather than mutating it. */
	readonly state: Readonly<State>;
	/** Replaces the state, which also updates a bound `state` prop. */
	setState(state: State | ((state: Readonly<State>) => State)): void;
	/** Id of the current step; `undefined` when no step is eligible. */
	readonly current: Id | undefined;
	/** Every declared step, eligible or not. */
	readonly steps: readonly StepFlowStepInfo<Id>[];
	/** Validates the current step, then goes to the next one, or on the last calls `oncomplete`. */
	next(): Promise<boolean>;
	/** Goes to the eligible step before the current one, without validating. */
	previous(): Promise<boolean>;
	/** Goes to an eligible step before the current one, without validating. */
	goTo(id: Id): Promise<boolean>;
	/** Whether `previous` can run now. */
	readonly canPrevious: boolean;
	/** Whether `next` can run now. */
	readonly canNext: boolean;
	/** Whether a validation or completion is running. */
	readonly pending: boolean;
	/** Whether the flow completed and nothing has changed since. */
	readonly completed: boolean;
	/** The error of the last `next`, until the state, the steps or the current step change. */
	readonly error: StepFlowError | undefined;
};

/** The text StepFlow shows. Pass any of them to `labels` to replace the English default. */
export type StepFlowLabels = {
	/** The previous button. @default 'Back' */
	back: string;
	/** The next button before the last step. @default 'Continue' */
	continue: string;
	/** The next button on the last step. @default 'Finish' */
	finish: string;
	/** Announced while a validation or completion runs. @default 'Working…' */
	pending: string;
	/** Announced once the flow completed. @default 'Completed' */
	completed: string;
	/** Names the progress navigation. @default 'Progress' */
	progress: string;
	/** Shown when no step is eligible. @default 'No steps are available.' */
	empty: string;
	/** Shown when a validator throws or rejects. @default 'Unable to validate this step.' */
	validationError: string;
	/** Shown when `oncomplete` throws or rejects. @default 'Unable to complete.' */
	completionError: string;
	/** The progress's status texts, as a complete set. @default Steps' English texts */
	status: StepsStatusLabels;
	/** The position shown above the heading. @default `Step ${index + 1} of ${count}` */
	stepCount: (index: number, count: number) => string;
};

/** The data a {@link StepFlow} renders. */
type StepFlowSource<State extends object, Id extends string> = {
	/** The steps, in order. Ids must be non-empty and unique; StepFlow throws otherwise. */
	items: readonly StepFlowStep<State, Id>[];
};

/** How a {@link StepFlow} lets a consumer customize its presentation. */
type StepFlowTemplates<State extends object, Id extends string> = {
	/**
	 * Renders a step's content in the progress, in place of its label. It replaces the text, so
	 * render the label too, and it renders inside a button for earlier steps, so it must not contain
	 * interactive content.
	 */
	item?: Snippet<[StepFlowStep<State, Id>, StepFlowScope<State, Id>]>;
	/** Renders the actions in place of the back and next buttons. */
	actions?: Snippet<[StepFlowScope<State, Id>]>;
};

/**
 * Props of {@link StepFlow}. It needs exactly one accessible name. `class` and every other
 * attribute go to the root element.
 */
export type StepFlowProps<State extends object, Id extends string = string> = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'role' | 'aria-busy' | 'aria-label' | 'aria-labelledby' | 'onchange'
> &
	AccessibleName &
	DataDrivenAuthoring<StepFlowSource<State, Id>, StepFlowTemplates<State, Id>> & {
		/** The flow's state, passed to `when`, `validate` and the scope. Bind it to see `setState`. @default {} */
		state?: State;
		/** The step to start on, read once. It must exist; StepFlow throws otherwise. @default the first eligible step */
		initialStep?: NoInfer<Id>;
		/** Replaces any of the English texts. */
		labels?: Partial<StepFlowLabels>;
		/** Called after the current step changed. */
		onstepchange?: (event: StepFlowChangeEvent<NoInfer<Id>>) => void;
		/**
		 * Called when `next` on the last step validated. A throw or rejection shows
		 * `labels.completionError` and the user can retry. A change to the state or the steps while it
		 * runs discards its result, so the user finishes again; the callback is not aborted.
		 */
		oncomplete?: (state: Readonly<NoInfer<State>>) => void | Promise<void>;
	};
