import type { Attachment } from '../attachment.js';

/** A simplified view of one `IntersectionObserverEntry`, passed to the {@link observeIntersection} callback. */
export type IntersectionObservation = {
	/** The observed element. */
	target: Element;
	/** True while the target intersects the root (`entry.isIntersecting`). */
	intersecting: boolean;
	/** Fraction of the target that is visible, from 0 to 1 (`entry.intersectionRatio`). */
	ratio: number;
	/** Bounding rectangle of the target in viewport coordinates. */
	boundingClientRect: DOMRectReadOnly;
	/** The visible part of the target. */
	intersectionRect: DOMRectReadOnly;
	/** Rectangle of the root, or null when the root is in another origin's frame. */
	rootBounds: DOMRectReadOnly | null;
	/** Timestamp of the observation in milliseconds, relative to the document's time origin (`entry.time`). */
	time: number;
	/** The raw browser entry, for anything not exposed above. */
	entry: IntersectionObserverEntry;
};

/**
 * Options for {@link observeIntersection}: the standard `IntersectionObserverInit` fields (`root`,
 * `rootMargin`, `threshold`) plus the extras below. `delay` and `trackVisibility` are passed
 * through when set, where the browser supports them.
 */
export type ObserveIntersectionOptions = IntersectionObserverInit & {
	/** Stops observing after the first intersecting entry. @default false */
	once?: boolean;
	/** Skips the attachment when true. Read when the element mounts. @default false */
	disabled?: boolean;
	/** Element or document used as the viewport for visibility. @default the browser viewport */
	root?: Element | Document | null;
	/** Margin around the root, as in CSS (e.g. `'100px 0px'`), growing or shrinking the area counted as visible. @default '0px' */
	rootMargin?: string;
	/** Margin applied to scrolling containers between the target and the root, as in CSS. Only passed to browsers that support it. */
	scrollMargin?: string;
	/** Visible ratio, or list of ratios, from 0 to 1 at which the callback fires. @default 0 */
	threshold?: number | number[];
};

/**
 * Calls `callback` whenever the element's visibility crosses a threshold. The browser delivers an
 * initial observation shortly after mount, so the callback also reports the starting state.
 *
 * One callback runs per observer entry (more than one can arrive in a batch). With `once`, the
 * element stops being observed after the first intersecting entry. Throws when
 * `IntersectionObserver` is unavailable, so only attach it in the browser. Cleanup disconnects
 * the observer.
 *
 * @example
 * <div {@attach observeIntersection(({ intersecting }) => intersecting && load(), { once: true })} />
 */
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
