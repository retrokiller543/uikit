/**
 * Sets the attributes a dialog's trigger needs and returns a function that puts back what was
 * there before, so a trigger that came with its own id or ARIA keeps it.
 */
export function claimAttributes(
	node: HTMLElement,
	attributes: Record<string, string | undefined>
): () => void {
	const previous = Object.keys(attributes).map((name) => [name, node.getAttribute(name)] as const);

	for (const [name, value] of Object.entries(attributes)) {
		if (value !== undefined) node.setAttribute(name, value);
	}

	return () => {
		for (const [name, value] of previous) {
			if (value === null) node.removeAttribute(name);
			else node.setAttribute(name, value);
		}
	};
}
