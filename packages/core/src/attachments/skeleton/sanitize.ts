const SAFE_SKELETON_STYLES = [
	'--ui-skeleton-width',
	'--ui-skeleton-height',
	'--ui-skeleton-min-width',
	'--ui-skeleton-static-radius',
	'--ui-skeleton-gap'
] as const;

/** Attributes a generated placeholder may keep in secure mode: structure and styling hooks only. */
export function preserveGeneratedAttribute(attribute: Attr): boolean {
	return (
		attribute.name === 'class' ||
		attribute.name === 'role' ||
		attribute.name === 'type' ||
		attribute.name === 'width' ||
		attribute.name === 'height' ||
		attribute.name === 'colspan' ||
		attribute.name === 'rowspan' ||
		attribute.name === 'disabled' ||
		(attribute.name.startsWith('data-ui-') && attribute.value === '') ||
		/^data-(variant|size|shape|orientation|placement|tab-sizing|icon-only|full-width)$/.test(
			attribute.name
		)
	);
}

/**
 * Makes a cloned placeholder inert and anonymous: strips handlers, ids, references and links, and
 * disables controls. Secure mode also drops every attribute that could carry data, clears field
 * values and blanks text, keeping only the safe sizing variables of `data-ui-skeleton-static`.
 */
export function sanitizeGenerated(element: Element, secure: boolean): void {
	for (const candidate of [element, ...element.querySelectorAll('*')]) {
		const safeStyles = new Map<string, string>();

		if (
			secure &&
			candidate.hasAttribute('data-ui-skeleton-static') &&
			(candidate instanceof HTMLElement || candidate instanceof SVGElement)
		) {
			for (const property of SAFE_SKELETON_STYLES) {
				const value = candidate.style.getPropertyValue(property);

				if (value) safeStyles.set(property, value);
			}
		}

		for (const attribute of [...candidate.attributes]) {
			if (attribute.name.startsWith('on')) candidate.removeAttribute(attribute.name);
		}

		candidate.removeAttribute('id');
		candidate.removeAttribute('name');
		candidate.removeAttribute('for');
		candidate.removeAttribute('aria-controls');
		candidate.removeAttribute('aria-describedby');
		candidate.removeAttribute('aria-labelledby');
		candidate.removeAttribute('aria-owns');

		if (candidate.matches('a, area')) candidate.removeAttribute('href');
		if (candidate.matches('button, input, select, textarea, option, optgroup, fieldset')) {
			candidate.setAttribute('disabled', '');
		}

		if (secure) {
			for (const attribute of [...candidate.attributes]) {
				if (!preserveGeneratedAttribute(attribute)) candidate.removeAttribute(attribute.name);
			}

			if (candidate instanceof HTMLElement || candidate instanceof SVGElement) {
				for (const [property, value] of safeStyles) candidate.style.setProperty(property, value);
			}

			if (candidate instanceof HTMLInputElement || candidate instanceof HTMLTextAreaElement) {
				candidate.value = '';
			}

			for (const node of candidate.childNodes) {
				if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
					candidate.setAttribute('data-ui-skeleton-text', '');
					node.textContent = ' ';
				}
			}
		}
	}

	element.setAttribute('data-ui-skeleton-generated', '');
	element.setAttribute('aria-hidden', 'true');
}
