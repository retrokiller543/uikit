import type { Attachment } from '../attachment.js';

/** Options for {@link createErrorNavigator}. They are passed to `scrollIntoView` and read once. */
export type ErrorNavigatorOptions = {
	/** Scroll animation used when revealing the summary or a target. @default 'auto' */
	scrollBehavior?: ScrollBehavior;
	/** Vertical alignment used when revealing the summary or a target. @default 'nearest' */
	scrollBlock?: ScrollLogicalPosition;
	/** Horizontal alignment used when revealing the summary or a target. @default 'nearest' */
	scrollInline?: ScrollLogicalPosition;
};

/** Controller returned by {@link createErrorNavigator}. */
export type ErrorNavigator = {
	/** Attach to the validation summary element. */
	summary: Attachment<HTMLElement>;
	/** Scrolls to and focuses the attached summary. Returns false when it is unavailable, disconnected, hidden, or cannot acquire focus. */
	focusSummary(): boolean;
	/** Scrolls to a target and focuses it or its nearest interactive control. Returns false when the target is unavailable, disconnected, hidden, effectively disabled, or cannot acquire focus. */
	navigate(targetId: string): boolean;
};

const interactiveSelector = [
	'a[href]',
	'button:not([disabled])',
	'input:not([disabled]):not([type="hidden"])',
	'select:not([disabled])',
	'textarea:not([disabled])',
	'summary',
	'[contenteditable]:not([contenteditable="false"])',
	'[tabindex]:not([disabled])'
].join(',');

function hidden(element: HTMLElement): boolean {
	if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return true;

	const view = element.ownerDocument.defaultView;

	if (!view) return false;

	for (let current: HTMLElement | null = element; current; current = current.parentElement) {
		const style = view.getComputedStyle(current);

		if (
			style.display === 'none' ||
			style.visibility === 'hidden' ||
			style.visibility === 'collapse'
		) {
			return true;
		}
	}

	return false;
}

function firstVisible(elements: Iterable<HTMLElement>): HTMLElement | undefined {
	return [...elements].find((element) => effectivelyFocusable(element));
}

function effectivelyFocusable(element: HTMLElement): boolean {
	return !hidden(element) && !element.matches(':disabled');
}

function interactiveTarget(target: HTMLElement): HTMLElement | undefined {
	if (target.matches(interactiveSelector) && effectivelyFocusable(target)) return target;

	if (target.tagName === 'LABEL') {
		const controlId = (target as HTMLLabelElement).htmlFor;
		const control = controlId ? target.ownerDocument.getElementById(controlId) : undefined;

		if (
			control instanceof target.ownerDocument.defaultView!.HTMLElement &&
			control.matches(interactiveSelector) &&
			effectivelyFocusable(control)
		) {
			return control;
		}
	}

	const descendant = firstVisible(target.querySelectorAll<HTMLElement>(interactiveSelector));

	if (descendant) return descendant;

	const field = target.closest<HTMLElement>('[data-ui-field]');
	const fieldControl = field
		? firstVisible(field.querySelectorAll<HTMLElement>(interactiveSelector))
		: undefined;

	return fieldControl;
}

function focusTarget(element: HTMLElement): boolean {
	if (!effectivelyFocusable(element)) return false;

	const hadTabIndex = element.hasAttribute('tabindex');
	const temporaryTabIndex = !hadTabIndex && !element.matches(interactiveSelector);

	if (temporaryTabIndex) element.tabIndex = -1;

	element.focus({ preventScroll: true });

	const focused = element.ownerDocument.activeElement === element;

	if (!temporaryTabIndex) return focused;

	if (!focused) {
		element.removeAttribute('tabindex');
		return false;
	}

	element.addEventListener('blur', () => element.removeAttribute('tabindex'), { once: true });

	return true;
}

/**
 * Creates a controller for jumping from a form's validation summary to the invalid fields.
 *
 * Attach `summary` to the summary element, then call `focusSummary()` after a failed submit and
 * `navigate(id)` when a summary link is activated. `navigate` looks the id up in the document,
 * scrolls the element into view and focuses it, or, when it is not itself focusable, its first
 * visible enabled interactive descendant (a `<label>` resolves to its `for` control; a
 * `[data-ui-field]` ancestor is searched as a last resort). A non-focusable target receives a
 * temporary `tabindex="-1"` that is removed on blur. Both methods return a boolean and never throw
 * when nothing can be focused, so they are safe to call before mount or during SSR.
 */
export function createErrorNavigator(options: ErrorNavigatorOptions = {}): ErrorNavigator {
	let summaryElement: HTMLElement | undefined;

	const scrollOptions: ScrollIntoViewOptions = {
		behavior: options.scrollBehavior ?? 'auto',
		block: options.scrollBlock ?? 'nearest',
		inline: options.scrollInline ?? 'nearest'
	};

	function reveal(element: HTMLElement): void {
		element.scrollIntoView(scrollOptions);
	}

	function focusSummary(): boolean {
		if (!summaryElement?.isConnected || hidden(summaryElement)) return false;

		reveal(summaryElement);
		summaryElement.focus({ preventScroll: true });

		return summaryElement.ownerDocument.activeElement === summaryElement;
	}

	function navigate(targetId: string): boolean {
		const ownerDocument =
			summaryElement?.ownerDocument ?? (typeof document === 'undefined' ? undefined : document);

		if (!ownerDocument?.defaultView) return false;

		const target = ownerDocument?.getElementById(targetId);

		if (
			!(target instanceof ownerDocument.defaultView.HTMLElement) ||
			!target.isConnected ||
			hidden(target)
		) {
			return false;
		}

		reveal(target);
		return focusTarget(interactiveTarget(target) ?? target);
	}

	const summary: Attachment<HTMLElement> = (element) => {
		summaryElement = element;

		return () => {
			if (summaryElement === element) summaryElement = undefined;
		};
	};

	return { summary, focusSummary, navigate };
}
