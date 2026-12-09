import type { Attachment } from '../../attachment.js';
import {
	BLOCK_SELECTOR,
	directTemplate,
	GENERATED_SELECTOR,
	genericPlaceholder,
	hasText,
	hideReplaced,
	length,
	restoreAttribute,
	restoreReplaced,
	SECURE_ROOT_UNSUPPORTED_SELECTOR,
	SKIP_SELECTOR,
	templateItem,
	withinExcludedSubtree,
	type InlineStyle,
	type ReplacedNode
} from './dom.js';
import { sanitizeGenerated } from './sanitize.js';
import { reserveRootSize, restoreSecureRoot, stashRootAttributes } from './secure.js';
import type { SkeletonOptions, SkeletonPromiseOptions } from './types.js';
import './skeleton.css';

/**
 * Replaces an element's content with a loading skeleton while it is attached.
 *
 * It marks text and replaced elements (inputs, images, media and so on) inside the root with
 * `data-ui-skeleton-text` and `data-ui-skeleton-block` for the theme to paint, sets
 * `data-ui-skeleton-root` and `data-ui-skeleton-animation` on the root, and by default sets
 * `aria-busy` and `inert`. Cleanup (or the promise settling, see below) removes everything it
 * added and restores the previous attribute values, so the content shows again unchanged.
 *
 * Pass a promise, either as `options.promise` or as the first argument of the second overload, to
 * remove the skeleton automatically one task after it settles; rejection counts as settled too.
 * Otherwise remove it by unmounting the element or re-running the attachment, typically by
 * attaching it conditionally while loading.
 *
 * Use `expectedCount` with a `placeholderTemplate` (or a direct `template[data-ui-skeleton-template]`)
 * to generate placeholder rows before data exists. With `secure: true` the original children are
 * detached from the DOM so sensitive content is not readable while loading; it requires a
 * container root (not inputs, images, media, iframes, svg and similar) and throws otherwise.
 *
 * @example
 * <ul {@attach skeleton({ expectedCount: 5, placeholderHeight: '3rem' })}>...</ul>
 */
export function skeleton(options?: SkeletonOptions): Attachment<HTMLElement>;
export function skeleton(
	promise: PromiseLike<unknown>,
	options?: SkeletonPromiseOptions
): Attachment<HTMLElement>;
export function skeleton(
	promiseOrOptions: PromiseLike<unknown> | SkeletonOptions = {},
	promiseOptions: SkeletonPromiseOptions = {}
): Attachment<HTMLElement> {
	const options: SkeletonOptions =
		typeof (promiseOrOptions as PromiseLike<unknown>).then === 'function'
			? { ...promiseOptions, promise: promiseOrOptions as PromiseLike<unknown> }
			: (promiseOrOptions as SkeletonOptions);

	return (root) => {
		if (options.disabled) return;
		if (options.secure && root.matches(SECURE_ROOT_UNSUPPORTED_SELECTOR)) {
			throw new Error(
				'Secure skeleton mode requires a container element around sensitive content.'
			);
		}

		const markedBlocks = new Set<Element>();
		const markedText = new Set<Element>();
		const generatedNodes = new Set<Element>();
		const replacedNodes = new Map<HTMLElement, ReplacedNode>();
		const secureFragment = options.secure ? document.createDocumentFragment() : undefined;
		const secureTemplate = options.secure ? directTemplate(root) : undefined;
		const secureExemplar = options.secure
			? [...root.children].find(
					(child) =>
						!(child instanceof HTMLTemplateElement) && !child.matches('[data-ui-skeleton-ignore]')
				)
			: undefined;
		const originalBusy = root.getAttribute('aria-busy');
		const originalInert = root.inert;
		const originalRootMarker = root.getAttribute('data-ui-skeleton-root');
		const originalAnimation = root.getAttribute('data-ui-skeleton-animation');
		let secureAttributes: ReadonlyMap<string, string> = new Map();
		let secureStyles: ReadonlyMap<string, InlineStyle> = new Map();
		let active = true;
		let promiseCleanupScheduled = false;
		let promiseCleanupTimer: ReturnType<typeof setTimeout> | undefined;

		function mark(element: Element, attribute: 'data-ui-skeleton-block' | 'data-ui-skeleton-text') {
			if (element.hasAttribute(attribute)) return;

			element.setAttribute(attribute, '');

			if (attribute === 'data-ui-skeleton-block') markedBlocks.add(element);
			else markedText.add(element);
		}

		function scan(element: Element): void {
			if (withinExcludedSubtree(root, element, options.exclude) || element.matches(SKIP_SELECTOR)) {
				return;
			}

			if (
				element.matches(BLOCK_SELECTOR) ||
				(options.targets && element.matches(options.targets))
			) {
				mark(element, 'data-ui-skeleton-block');
				return;
			}

			if (element.hasAttribute('data-ui-skeleton-text') || hasText(element)) {
				mark(element, 'data-ui-skeleton-text');
			}

			for (const child of element.children) scan(child);
		}

		function templateElement(container: Element): Element | undefined {
			return templateItem(
				options.placeholderTemplate
					? root.querySelector(options.placeholderTemplate)
					: (secureTemplate ?? directTemplate(container))
			);
		}

		function placeholderContainer(): Element | undefined {
			return options.placeholderTarget
				? (root.querySelector(options.placeholderTarget) ?? undefined)
				: root;
		}

		function syncGenerated(): void {
			if (options.expectedCount === undefined) return;

			const container = placeholderContainer();

			if (!container) return;

			const expectedCount = Math.max(0, Math.floor(options.expectedCount));
			const children = [...container.children];
			const generated = children.filter((child) => child.matches(GENERATED_SELECTOR));
			const actual = children.filter(
				(child) =>
					!child.matches(GENERATED_SELECTOR) &&
					!(child instanceof HTMLTemplateElement) &&
					!child.matches('[data-ui-skeleton-ignore]')
			);
			if (options.replaceExisting) {
				for (const child of actual) {
					if (!(child instanceof HTMLElement) || replacedNodes.has(child)) continue;

					replacedNodes.set(child, hideReplaced(child));
				}
			}
			const needed = options.replaceExisting
				? expectedCount
				: Math.max(0, expectedCount - actual.length);

			for (const excess of generated.slice(needed)) {
				generatedNodes.delete(excess);
				excess.remove();
			}

			const template = templateElement(container);
			const exemplar = actual[0] ?? secureExemplar;

			for (let index = generated.length; index < needed; index += 1) {
				const placeholder = (template ?? exemplar)?.cloneNode(true) as Element | undefined;
				const element = placeholder ?? genericPlaceholder(container);

				sanitizeGenerated(element, Boolean(options.secure));
				generatedNodes.add(element);

				if (element instanceof HTMLElement || element instanceof SVGElement) {
					element.style.setProperty(
						'--ui-skeleton-placeholder-height',
						length(options.placeholderHeight ?? '2.75rem')
					);
				}
				container.append(element);
				scan(element);
			}
		}

		root.setAttribute('data-ui-skeleton-root', '');
		root.setAttribute('data-ui-skeleton-animation', options.animation ?? 'wave');

		if (options.busy ?? true) root.setAttribute('aria-busy', 'true');
		if (options.inert ?? true) root.inert = true;
		if (secureFragment) {
			secureAttributes = stashRootAttributes(root);

			if (options.expectedCount === undefined) {
				secureStyles = reserveRootSize(root);
				mark(root, 'data-ui-skeleton-block');
			}

			secureFragment.append(...root.childNodes);
		}

		syncGenerated();
		scan(root);

		let syncScheduled = false;
		const observer =
			(options.observe ?? true)
				? new MutationObserver((mutations) => {
						for (const mutation of mutations) {
							if (mutation.type === 'characterData') {
								const parent = mutation.target.parentElement;

								if (parent) scan(parent);
								continue;
							}

							for (const node of mutation.addedNodes) {
								if (node instanceof Element && node.matches(GENERATED_SELECTOR)) continue;
								if (secureFragment) {
									secureFragment.append(node);
									continue;
								}
								if (node instanceof Element) scan(node);
								else if (node.parentElement) scan(node.parentElement);
							}
						}

						if (options.expectedCount !== undefined && !syncScheduled) {
							syncScheduled = true;
							queueMicrotask(() => {
								syncScheduled = false;
								syncGenerated();
							});
						}
					})
				: undefined;
		observer?.observe(root, { childList: true, characterData: true, subtree: true });

		function deactivate(): void {
			if (!active) return;

			active = false;

			if (promiseCleanupTimer !== undefined) {
				clearTimeout(promiseCleanupTimer);
				promiseCleanupTimer = undefined;
			}
			observer?.disconnect();

			for (const element of generatedNodes) element.remove();
			for (const [element, original] of replacedNodes) restoreReplaced(element, original);
			for (const element of markedBlocks) element.removeAttribute('data-ui-skeleton-block');
			for (const element of markedText) element.removeAttribute('data-ui-skeleton-text');

			if (secureFragment) {
				root.append(secureFragment);
				restoreSecureRoot(root, secureAttributes, secureStyles);
			}

			restoreAttribute(root, 'data-ui-skeleton-root', originalRootMarker);
			restoreAttribute(root, 'data-ui-skeleton-animation', originalAnimation);
			restoreAttribute(root, 'aria-busy', originalBusy);

			root.inert = originalInert;
		}

		if (options.promise) {
			const schedulePromiseCleanup = () => {
				if (promiseCleanupScheduled) return;

				promiseCleanupScheduled = true;
				promiseCleanupTimer = setTimeout(deactivate);
			};

			void Promise.resolve(options.promise).then(schedulePromiseCleanup, schedulePromiseCleanup);
		}

		return deactivate;
	};
}
