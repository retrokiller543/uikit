import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { ErrorNavigator } from '@tosic/uikit-core/attachments';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { SnippetOrLabel } from '../../utils/index.js';
import type { FieldIssue } from '../field/types.js';

/** One problem listed by a {@link ValidationSummary}: a {@link FieldIssue} that says where to go. */
export type ValidationSummaryIssue = FieldIssue & {
	/** Id of the invalid control, its label or its Field; the issue's link points here. */
	targetId: string;
	/** Name of the field, shown before the message when no `issue` snippet is given. */
	label?: string;
};

/** What `onnavigate` reports when an issue link is activated. */
export interface ValidationSummaryNavigateEvent {
	/** The issue whose link was activated. */
	issue: ValidationSummaryIssue;
	/** The id the link points at. */
	targetId: string;
	/** The activated issue link. */
	currentTarget: HTMLAnchorElement;
	/** The click that activated the link. */
	originalEvent: MouseEvent;
	/** What `navigator.navigate` returned, or `undefined` when no navigator took the click. */
	successful: boolean | undefined;
}

/** Native `<section>` attributes, minus those the summary owns. */
type NativeSummaryProps = Omit<
	HTMLAttributes<HTMLElement>,
	'children' | 'title' | 'role' | 'tabindex' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
>;

/** The data a {@link ValidationSummary} renders. */
type ValidationSummarySource = {
	/** The problems, in order. Nothing renders while this is empty. */
	issues: readonly ValidationSummaryIssue[];
};

/** How a {@link ValidationSummary} lets a consumer customize its links. */
type ValidationSummaryTemplates = {
	/**
	 * Renders the content of one issue's link in place of its label and message. It sits inside an
	 * `<a>`, so it must not contain interactive content.
	 */
	issue?: Snippet<[ValidationSummaryIssue]>;
};

/** Props of {@link ValidationSummary}. Other attributes, `class` included, go to the root `<section>`. */
export type ValidationSummaryProps = NativeSummaryProps &
	DataDrivenAuthoring<ValidationSummarySource, ValidationSummaryTemplates> & {
		/**
		 * Visible heading: text, or a snippet for rich content. Unset, it counts the issues in
		 * English: "There are 2 problems". It names the alert.
		 */
		title?: SnippetOrLabel;
		/**
		 * Instruction between the heading and the list.
		 * @default 'Review the fields below and correct the highlighted issues.'
		 */
		context?: string;
		/**
		 * Level of the heading.
		 * @default 2
		 */
		headingLevel?: 2 | 3 | 4 | 5 | 6;
		/**
		 * Controller that scrolls to and focuses a link's target, and lets the form focus the summary
		 * after a failed submit. Without it a link keeps native fragment navigation.
		 */
		navigator?: ErrorNavigator;
		/** Called when an issue link is activated, whether or not a navigator took the click. */
		onnavigate?: (event: ValidationSummaryNavigateEvent) => void;
	};
