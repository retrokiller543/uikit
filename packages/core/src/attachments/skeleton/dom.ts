import type { SkeletonLength } from './types.js';

export const BLOCK_SELECTOR = [
	'button',
	'input',
	'select',
	'textarea',
	'progress',
	'meter',
	'img',
	'picture',
	'video',
	'canvas',
	'svg',
	'iframe',
	'[data-ui-skeleton-block]'
].join(',');

export const SKIP_SELECTOR = 'script, style, template, [hidden], [data-ui-skeleton-ignore]';
export const GENERATED_SELECTOR = '[data-ui-skeleton-generated]';
export const SECURE_ROOT_UNSUPPORTED_SELECTOR =
	'input, textarea, select, option, img, video, audio, canvas, iframe, svg';

export type InlineStyle = { value: string; priority: string };

/** What to put back on an item that the placeholders replaced. */
export type ReplacedNode = { display: string; displayPriority: string; showAgain: () => void };

export function length(value: SkeletonLength): string {
	return typeof value === 'number' ? `${value}px` : value;
}

export function hasText(element: Element): boolean {
	return [...element.childNodes].some(
		(node) => node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim())
	);
}

export function withinExcludedSubtree(
	root: HTMLElement,
	element: Element,
	exclude?: string
): boolean {
	const ignored = element.closest('[data-ui-skeleton-ignore]');

	if (ignored && root.contains(ignored)) return true;
	if (!exclude) return false;

	const excluded = element.closest(exclude);

	return Boolean(excluded && root.contains(excluded));
}

/**
 * Sets an attribute for as long as the skeleton needs it. The returned cleanup puts the element's
 * own value back. An attribute the app already set to `value`, or changed since, stays the app's:
 * it is never written back, because the app may have removed it meanwhile.
 */
export function lendAttribute(element: Element, name: string, value: string): () => void {
	const original = element.getAttribute(name);

	if (original !== value) element.setAttribute(name, value);

	return () => {
		if (original === value || element.getAttribute(name) !== value) return;
		if (original === null) element.removeAttribute(name);
		else element.setAttribute(name, original);
	};
}

/** The direct `template[data-ui-skeleton-template]` child of `parent`, if any. */
export function directTemplate(parent: Element): Element | undefined {
	return [...parent.children].find(
		(child) =>
			child instanceof HTMLTemplateElement && child.hasAttribute('data-ui-skeleton-template')
	);
}

/** The single element a placeholder template holds; undefined unless it holds exactly one. */
export function templateItem(candidate: Element | null | undefined): Element | undefined {
	if (!(candidate instanceof HTMLTemplateElement)) return undefined;
	if (candidate.content.childElementCount !== 1) return undefined;

	return candidate.content.firstElementChild ?? undefined;
}

/** A bare placeholder that fits the container: a list item, a table row, or a div. */
export function genericPlaceholder(container: Element): Element {
	if (container.matches('ul, ol, menu')) return document.createElement('li');
	if (container.matches('tbody, thead, tfoot')) {
		const row = document.createElement('tr');
		const cell = document.createElement('td');

		cell.setAttribute('data-ui-skeleton-block', '');
		row.append(cell);

		return row;
	}

	return document.createElement('div');
}

/** Hides a loaded item behind the placeholders and records what to put back. */
export function hideReplaced(element: HTMLElement): ReplacedNode {
	const original = {
		display: element.style.getPropertyValue('display'),
		displayPriority: element.style.getPropertyPriority('display'),
		showAgain: lendAttribute(element, 'aria-hidden', 'true')
	};

	element.style.setProperty('display', 'none', 'important');

	return original;
}

export function restoreReplaced(element: HTMLElement, original: ReplacedNode): void {
	if (original.display) {
		element.style.setProperty('display', original.display, original.displayPriority);
	} else {
		element.style.removeProperty('display');
	}

	original.showAgain();
}
