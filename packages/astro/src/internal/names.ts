/**
 * Whether the consumer's attributes name the element for assistive technology: a non-blank
 * `aria-label` or `aria-labelledby`.
 */
export function hasAriaName(rest: {
	'aria-label'?: unknown;
	'aria-labelledby'?: string | null;
}): boolean {
	return Boolean(rest['aria-label']?.toString().trim() || rest['aria-labelledby']?.trim());
}
