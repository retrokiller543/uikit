import type { Attachment } from '../attachment.js';
import './skeleton.css';

export type SkeletonAnimation = 'pulse' | 'wave' | 'none';
export type SkeletonLength = number | string;

export type SkeletonOptions = {
	/** Skeleton motion treatment. @default 'wave' */
	animation?: SkeletonAnimation;
	/** Automatically removes skeleton state after this promise settles. */
	promise?: PromiseLike<unknown>;
	/** Physically detaches original descendants from the live DOM while active. @default false */
	secure?: boolean;
	/** Additional elements to paint as complete skeleton blocks. */
	targets?: string;
	/** Subtrees excluded from automatic and explicit skeleton paint. */
	exclude?: string;
	/** Watches DOM updates under the root and skeletonizes new content. @default true */
	observe?: boolean;
	/** Keeps this many direct items in the placeholder target while loading. */
	expectedCount?: number;
	/** Keeps existing items mounted but replaces them visually with generated placeholders. @default false */
	replaceExisting?: boolean;
	/** Descendant collection that receives generated placeholders. Defaults to the attached root. */
	placeholderTarget?: string;
	/** Template used for generated items. Defaults to a direct `template[data-ui-skeleton-template]`. */
	placeholderTemplate?: string;
	/** Reserved block size for generated rows. Match the loaded item size for seamless reveal. @default '2.75rem' */
	placeholderHeight?: SkeletonLength;
	/** Removes the loading subtree from interaction and sequential focus. @default true */
	inert?: boolean;
	/** Sets aria-busy while the attachment is active. @default true */
	busy?: boolean;
	disabled?: boolean;
};

const BLOCK_SELECTOR = [
	'button',
	'input',
	'select',
	'textarea',
	'progress',
	'meter',
	'img',
	'picture',
	'video',
	'canvas',
	'svg',
	'iframe',
	'[data-ui-skeleton-block]'
].join(',');

const SKIP_SELECTOR = 'script, style, template, [hidden], [data-ui-skeleton-ignore]';
const GENERATED_SELECTOR = '[data-ui-skeleton-generated]';
const SECURE_ROOT_UNSUPPORTED_SELECTOR =
	'input, textarea, select, option, img, video, audio, canvas, iframe, svg';
const SAFE_SKELETON_STYLES = [
	'--ui-skeleton-width',
	'--ui-skeleton-height',
	'--ui-skeleton-min-width',
	'--ui-skeleton-static-radius',
	'--ui-skeleton-gap'
] as const;

function preserveGeneratedAttribute(attribute: Attr): boolean {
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

function length(value: SkeletonLength): string {
	return typeof value === 'number' ? `${value}px` : value;
}

function hasText(element: Element): boolean {
	return [...element.childNodes].some(
		(node) => node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim())
	);
}

function withinExcludedSubtree(root: HTMLElement, element: Element, exclude?: string): boolean {
	const ignored = element.closest('[data-ui-skeleton-ignore]');

	if (ignored && root.contains(ignored)) return true;
	if (!exclude) return false;

	const excluded = element.closest(exclude);

	return Boolean(excluded && root.contains(excluded));
}

export type SkeletonPromiseOptions = Omit<SkeletonOptions, 'promise'>;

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
		const replacedNodes = new Map<
			HTMLElement,
			{ display: string; displayPriority: string; ariaHidden: string | null }
		>();
		const secureFragment = options.secure ? document.createDocumentFragment() : undefined;
		const secureTemplate = options.secure
			? [...root.children].find(
					(child) =>
						child instanceof HTMLTemplateElement && child.hasAttribute('data-ui-skeleton-template')
				)
			: undefined;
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
		const secureAttributes = new Map<string, string>();
		const secureStyles = new Map<string, { value: string; priority: string }>();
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

		function sanitizeGenerated(element: Element): void {
			for (const candidate of [element, ...element.querySelectorAll('*')]) {
				const safeStyles = new Map<string, string>();

				if (
					options.secure &&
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

				if (options.secure) {
					for (const attribute of [...candidate.attributes]) {
						if (!preserveGeneratedAttribute(attribute)) {
							candidate.removeAttribute(attribute.name);
						}
					}

					if (candidate instanceof HTMLElement || candidate instanceof SVGElement) {
						for (const [property, value] of safeStyles) {
							candidate.style.setProperty(property, value);
						}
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
			generatedNodes.add(element);
		}

		function genericPlaceholder(container: Element): Element {
			if (container.matches('ul, ol, menu')) return document.createElement('li');
			if (container.matches('tbody, thead, tfoot')) {
				const row = document.createElement('tr');
				const cell = document.createElement('td');

				cell.setAttribute('data-ui-skeleton-block', '');
				row.append(cell);

				return row;
			}

			return document.createElement('div');
		}

		function templateElement(container: Element): Element | undefined {
			const candidate = options.placeholderTemplate
				? root.querySelector(options.placeholderTemplate)
				: (secureTemplate ??
					[...container.children].find(
						(child) =>
							child instanceof HTMLTemplateElement &&
							child.hasAttribute('data-ui-skeleton-template')
					));

			if (!(candidate instanceof HTMLTemplateElement)) return undefined;
			if (candidate.content.childElementCount !== 1) return undefined;

			return candidate.content.firstElementChild ?? undefined;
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

					replacedNodes.set(child, {
						display: child.style.getPropertyValue('display'),
						displayPriority: child.style.getPropertyPriority('display'),
						ariaHidden: child.getAttribute('aria-hidden')
					});
					child.style.setProperty('display', 'none', 'important');
					child.setAttribute('aria-hidden', 'true');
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

				sanitizeGenerated(element);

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
			for (const attribute of [...root.attributes]) {
				if (
					attribute.name === 'class' ||
					attribute.name === 'style' ||
					attribute.name === 'aria-busy' ||
					attribute.name === 'data-ui-skeleton-root' ||
					attribute.name === 'data-ui-skeleton-animation' ||
					preserveGeneratedAttribute(attribute)
				) {
					continue;
				}

				secureAttributes.set(attribute.name, attribute.value);
				root.removeAttribute(attribute.name);
			}

			if (options.expectedCount === undefined) {
				const rect = root.getBoundingClientRect();

				for (const property of ['box-sizing', 'width', 'height']) {
					secureStyles.set(property, {
						value: root.style.getPropertyValue(property),
						priority: root.style.getPropertyPriority(property)
					});
				}

				root.style.setProperty('box-sizing', 'border-box');
				root.style.setProperty('width', `${rect.width}px`);
				root.style.setProperty('height', `${rect.height}px`);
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
			for (const [element, original] of replacedNodes) {
				if (original.display) {
					element.style.setProperty('display', original.display, original.displayPriority);
				} else {
					element.style.removeProperty('display');
				}
				if (original.ariaHidden === null) element.removeAttribute('aria-hidden');
				else element.setAttribute('aria-hidden', original.ariaHidden);
			}
			for (const element of markedBlocks) element.removeAttribute('data-ui-skeleton-block');
			for (const element of markedText) element.removeAttribute('data-ui-skeleton-text');

			if (secureFragment) {
				root.append(secureFragment);

				for (const [attribute, value] of secureAttributes) root.setAttribute(attribute, value);
				for (const [property, style] of secureStyles) {
					if (style.value) root.style.setProperty(property, style.value, style.priority);
					else root.style.removeProperty(property);
				}
			}

			if (originalRootMarker === null) root.removeAttribute('data-ui-skeleton-root');
			else root.setAttribute('data-ui-skeleton-root', originalRootMarker);

			if (originalAnimation === null) root.removeAttribute('data-ui-skeleton-animation');
			else root.setAttribute('data-ui-skeleton-animation', originalAnimation);

			if (originalBusy === null) root.removeAttribute('aria-busy');
			else root.setAttribute('aria-busy', originalBusy);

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
