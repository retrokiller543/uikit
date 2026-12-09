import type { Attachment } from '../attachment.js';

export type IntersectionObservation = {
	target: Element;
	intersecting: boolean;
	ratio: number;
	boundingClientRect: DOMRectReadOnly;
	intersectionRect: DOMRectReadOnly;
	rootBounds: DOMRectReadOnly | null;
	time: number;
	entry: IntersectionObserverEntry;
};

export type ObserveIntersectionOptions = IntersectionObserverInit & {
	/** Stops observing after the first intersecting entry. @default false */
	once?: boolean;
	disabled?: boolean;
};

export function observeIntersection(
	callback: (observation: IntersectionObservation) => void,
	options: ObserveIntersectionOptions = {}
): Attachment<Element> {
	return (element) => {
		if (options.disabled) return;
		if (typeof IntersectionObserver === 'undefined') {
			throw new Error('IntersectionObserver is not supported in this environment.');
		}

		const observerOptions: IntersectionObserverInit = {
			root: options.root,
			rootMargin: options.rootMargin,
			threshold: options.threshold
		};
		const extendedOptions = observerOptions as IntersectionObserverInit & {
			delay?: number;
			scrollMargin?: string;
			trackVisibility?: boolean;
		};
		const sourceOptions = options as ObserveIntersectionOptions & {
			delay?: number;
			scrollMargin?: string;
			trackVisibility?: boolean;
		};

		if (sourceOptions.delay !== undefined) extendedOptions.delay = sourceOptions.delay;
		if (sourceOptions.scrollMargin !== undefined) {
			extendedOptions.scrollMargin = sourceOptions.scrollMargin;
		}
		if (sourceOptions.trackVisibility !== undefined) {
			extendedOptions.trackVisibility = sourceOptions.trackVisibility;
		}
		const once = options.once ?? false;
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				callback({
					target: entry.target,
					intersecting: entry.isIntersecting,
					ratio: entry.intersectionRatio,
					boundingClientRect: entry.boundingClientRect,
					intersectionRect: entry.intersectionRect,
					rootBounds: entry.rootBounds,
					time: entry.time,
					entry
				});

				if (once && entry.isIntersecting) observer.unobserve(entry.target);
			}
		}, observerOptions);
		observer.observe(element);

		return () => observer.disconnect();
	};
}
