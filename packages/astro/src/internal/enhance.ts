import type { Attachment } from '@tosic/uikit-core';

/** Remembers on the document which selectors are enhanced. */
type EnhancedDocument = Document & { uikitEnhanced?: Set<string> };

/**
 * Runs a core attachment on every element matching `selector`, now and later: elements added to the
 * document are attached when they arrive, and an attachment's cleanup runs when its element leaves.
 * That covers `<ClientRouter />`, server islands and markup an app inserts itself. An element that
 * is moved in one go keeps its attachment.
 *
 * Call it once per component, from the component's `<script>`, with the component's own marker as
 * the selector. A selector is enhanced once per document, and later calls with it do nothing: Astro
 * inlines small scripts, so a page and a server island can each carry a copy of the same one.
 *
 * An attachment that throws is reported as an uncaught error and does not stop the others.
 *
 * @example
 * <script>
 * 	import { enhance } from '../../internal/enhance.js';
 * 	import { ignoreClicksWhileLoading } from './loading.js';
 *
 * 	enhance('[data-ui-button]', ignoreClicksWhileLoading);
 * </script>
 */
export function enhance<T extends Element>(selector: string, attachment: Attachment<T>): void {
	const selectors = ((document as EnhancedDocument).uikitEnhanced ??= new Set());
	const cleanups = new Map<T, void | (() => void)>();

	const attach = (element: T) => {
		if (cleanups.has(element) || !element.isConnected) return;

		cleanups.set(element, undefined);
		reportErrors(() => cleanups.set(element, attachment(element)));
	};
	const detachRemoved = () => {
		for (const [element, cleanup] of cleanups) {
			if (element.isConnected) continue;

			cleanups.delete(element);

			if (cleanup) reportErrors(cleanup);
		}
	};
	const observer = new MutationObserver((records) => {
		detachRemoved();

		for (const node of records.flatMap((record) => [...record.addedNodes])) {
			if (!(node instanceof Element)) continue;

			if (node.matches(selector)) attach(node as T);

			node.querySelectorAll<T>(selector).forEach(attach);
		}
	});

	if (selectors.has(selector)) return;

	selectors.add(selector);
	observer.observe(document, { childList: true, subtree: true });
	document.querySelectorAll<T>(selector).forEach(attach);
}

function reportErrors(run: () => void): void {
	try {
		run();
	} catch (error) {
		reportError(error);
	}
}
