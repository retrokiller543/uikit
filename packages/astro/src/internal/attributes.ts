/**
 * The attributes of a component's element: `rest`, what the consumer passed beyond the component's
 * props, overridden by `own`, what the component itself sets. An own attribute that is `undefined`
 * is left out even when the consumer passed one.
 *
 * Spread the result as the element's only attributes. Astro writes a spread next to a written
 * attribute as two attributes, and browsers keep the first. `slot` is dropped: Astro passes it to
 * the component as a prop, and it only says where the parent puts the component.
 *
 * @example
 * <span {...attributes(rest, { 'data-ui-badge': '', 'data-variant': variant })}><slot /></span>
 */
export function attributes(rest: object, own: Record<string, unknown>): Record<string, unknown> {
	return { ...rest, ...own, slot: undefined };
}
