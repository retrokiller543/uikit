type ScrollLockState = {
	count: number;
	overflow: string;
	paddingInlineEnd: string;
};

const locks = new WeakMap<Document, ScrollLockState>();

export function lockDocumentScroll(document: Document): () => void {
	const existing = locks.get(document);

	if (existing) {
		existing.count += 1;
		return release(document, existing);
	}

	const root = document.documentElement;
	const state: ScrollLockState = {
		count: 1,
		overflow: root.style.overflow,
		paddingInlineEnd: root.style.paddingInlineEnd
	};
	const scrollbar = Math.max(0, document.defaultView!.innerWidth - root.clientWidth);

	root.style.overflow = 'hidden';
	if (scrollbar > 0) root.style.paddingInlineEnd = `${scrollbar}px`;
	locks.set(document, state);

	return release(document, state);
}

function release(document: Document, state: ScrollLockState): () => void {
	let released = false;

	return () => {
		if (released) return;

		released = true;
		state.count -= 1;

		if (state.count > 0) return;

		document.documentElement.style.overflow = state.overflow;
		document.documentElement.style.paddingInlineEnd = state.paddingInlineEnd;
		locks.delete(document);
	};
}
