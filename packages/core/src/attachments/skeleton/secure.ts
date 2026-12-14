import type { InlineStyle } from './dom.js';
import { preserveGeneratedAttribute } from './sanitize.js';

const KEPT_ROOT_ATTRIBUTES = [
	'class',
	'style',
	'aria-busy',
	'inert',
	'data-ui-skeleton-root',
	'data-ui-skeleton-animation'
];

/**
 * Takes the secure root's own attributes off it while loading, except its styling hooks and the
 * skeleton's state, and returns them for `restoreSecureRoot`.
 */
export function stashRootAttributes(root: HTMLElement): Map<string, string> {
	const stashed = new Map<string, string>();

	for (const attribute of [...root.attributes]) {
		if (KEPT_ROOT_ATTRIBUTES.includes(attribute.name) || preserveGeneratedAttribute(attribute))
			continue;

		stashed.set(attribute.name, attribute.value);
		root.removeAttribute(attribute.name);
	}

	return stashed;
}

/**
 * Pins the secure root to its measured size, so it keeps its footprint once its content is
 * detached. Returns the inline styles it replaced.
 */
export function reserveRootSize(root: HTMLElement): Map<string, InlineStyle> {
	const rect = root.getBoundingClientRect();
	const saved = new Map<string, InlineStyle>();

	for (const property of ['box-sizing', 'width', 'height']) {
		saved.set(property, {
			value: root.style.getPropertyValue(property),
			priority: root.style.getPropertyPriority(property)
		});
	}

	root.style.setProperty('box-sizing', 'border-box');
	root.style.setProperty('width', `${rect.width}px`);
	root.style.setProperty('height', `${rect.height}px`);

	return saved;
}

/** Puts back what loading took off the secure root, except attributes the app has set again since. */
export function restoreSecureRoot(
	root: HTMLElement,
	attributes: ReadonlyMap<string, string>,
	styles: ReadonlyMap<string, InlineStyle>
): void {
	for (const [attribute, value] of attributes) {
		if (!root.hasAttribute(attribute)) root.setAttribute(attribute, value);
	}

	for (const [property, style] of styles) {
		if (style.value) root.style.setProperty(property, style.value, style.priority);
		else root.style.removeProperty(property);
	}
}
