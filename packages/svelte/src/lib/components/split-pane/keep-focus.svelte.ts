/** Focuses a separator without scrolling, also a disabled one, which is focusable only until it loses focus. */
function focusSeparator(separator: HTMLElement): void {
	if (!separator.hasAttribute('tabindex')) {
		separator.tabIndex = -1;
		separator.addEventListener(
			'blur',
			() => {
				if (separator.tabIndex === -1) separator.removeAttribute('tabindex');
			},
			{ once: true }
		);
	}

	separator.focus({ preventScroll: true });
}

/**
 * Moves focus from a pane that collapses to the separator after it, or before it for the last pane.
 * The pane is found before the DOM changes, since an inert pane loses focus. Call it while the
 * component initializes.
 */
export function keepFocus(
	root: () => HTMLElement | undefined,
	closed: () => readonly boolean[]
): void {
	let pane: Element | undefined;

	$effect.pre(() => {
		void closed();
		const parent = root();
		const { activeElement } = (parent?.getRootNode() ?? {}) as Partial<Document>;

		pane = [...(parent?.children ?? [])].find((child) => child.contains(activeElement ?? null));
	});

	$effect(() => {
		void closed();
		const separator = pane?.nextElementSibling ?? pane?.previousElementSibling;

		if (pane?.hasAttribute('inert') && separator) focusSeparator(separator as HTMLElement);

		pane = undefined;
	});
}
