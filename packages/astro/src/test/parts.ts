/** The part of `component` each child of `element` is, in order, such as `['icon', 'label']`. */
export function parts(element: Element, component: string): (string | undefined)[] {
	const prefix = `data-ui-${component}-`;

	return [...element.children].map((child) =>
		child
			.getAttributeNames()
			.find((name) => name.startsWith(prefix))
			?.slice(prefix.length)
	);
}
