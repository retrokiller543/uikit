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

export type ReplacedNode = { display: string; displayPriority: string; ariaHidden: string | null };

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

export function restoreAttribute(element: Element, name: string, value: string | null): void {
	if (value === null) element.removeAttribute(name);
	else element.setAttribute(name, value);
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
		ariaHidden: element.getAttribute('aria-hidden')
	};

	element.style.setProperty('display', 'none', 'important');
	element.setAttribute('aria-hidden', 'true');

	return original;
}

export function restoreReplaced(element: HTMLElement, original: ReplacedNode): void {
	if (original.display) {
		element.style.setProperty('display', original.display, original.displayPriority);
	} else {
		element.style.removeProperty('display');
	}
	restoreAttribute(element, 'aria-hidden', original.ariaHidden);
}
