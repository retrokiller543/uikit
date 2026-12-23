import type { HTMLAttributes } from 'astro/types';
import type { HeadingLevel, ValidationSummaryIssue } from '@tosic/uikit-core/markup';
import type { OwnedAttributes } from '../../internal/owned.js';
import type { Template } from '../../internal/template.js';

export type { ValidationSummaryIssue };

/** The props of an `issue` template. */
export type ValidationSummaryTemplateProps = {
	/** The issue whose link the template fills. */
	issue: ValidationSummaryIssue;
};

/**
 * Props of {@link ValidationSummary}. Other attributes, `class` included, go to the root
 * `<section>`. The role, focusability and accessible name belong to the component.
 */
export type ValidationSummaryProps = Omit<
	HTMLAttributes<'section'>,
	'title' | 'role' | 'tabindex'
> &
	OwnedAttributes<'aria-label' | 'aria-labelledby' | 'aria-describedby'> & {
		/** The problems, in order. Nothing renders while this is empty. */
		issues: readonly ValidationSummaryIssue[];
		/**
		 * Renders the content of one issue's link in place of its label and message. It sits inside
		 * an `<a>`, so it must not contain interactive content.
		 */
		issue?: Template<ValidationSummaryTemplateProps>;
		/**
		 * Visible heading as text; use the `title` slot for phrasing content. Without either, it
		 * counts the issues in English: "There are 2 problems". It names the alert.
		 */
		title?: string;
		/**
		 * Instruction between the heading and the list.
		 * @default 'Review the fields below and correct the highlighted issues.'
		 */
		context?: string;
		/** Level of the heading, `<h2>` to `<h6>`. @default 2 */
		headingLevel?: HeadingLevel;
	};
