import type { Attachment } from '../attachment.js';

/** Size report passed to the {@link observeResize} callback. All sizes are CSS pixels for the observed `box`. */
export type ResizeObservation = {
	/** The observed element. */
	target: Element;
	/** Physical width. In vertical writing modes this is the block size. */
	width: number;
	/** Physical height. In vertical writing modes this is the inline size. */
	height: number;
	/** Size along the inline axis (the text direction), regardless of writing mode. */
	inlineSize: number;
	/** Size along the block axis, regardless of writing mode. */
	blockSize: number;
	/** The box model that was measured, as passed in the options. */
	box: ResizeObserverBoxOptions;
	/** The raw browser entry. Absent on the synchronous `immediate` report. */
	entry?: ResizeObserverEntry;
};

/** Options for {@link observeResize}. */
export type ObserveResizeOptions = {
	/** Which box to measure: `'content-box'`, `'border-box'` or `'device-pixel-content-box'`. @default 'content-box' */
	box?: ResizeObserverBoxOptions;
	/** Reports the current bounding rectangle synchronously before observing. @default false */
	immediate?: boolean;
	/** Skips the attachment when true. Read when the element mounts. @default false */
	disabled?: boolean;
};

function observedSize(
	entry: ResizeObserverEntry,
	box: ResizeObserverBoxOptions
): ResizeObserverSize {
	const sizes =
		box === 'border-box'
			? entry.borderBoxSize
			: box === 'device-pixel-content-box'
				? entry.devicePixelContentBoxSize
				: entry.contentBoxSize;

	return sizes[0] ?? { inlineSize: entry.contentRect.width, blockSize: entry.contentRect.height };
}

function physicalSize(
	element: Element,
	size: ResizeObserverSize
): { width: number; height: number } {
	const vertical = getComputedStyle(element).writingMode.startsWith('vertical');

	return vertical
		? { width: size.blockSize, height: size.inlineSize }
		: { width: size.inlineSize, height: size.blockSize };
}

/**
 * Calls `callback` with the element's size now and whenever it changes.
 *
 * The browser reports the initial size shortly after mount, so `immediate` is only needed to get
 * a synchronous first value (taken from `getBoundingClientRect()`, so it ignores `box` and includes transforms).
 * Throws when `ResizeObserver` is unavailable, so only attach it in the
 * browser. Cleanup disconnects the observer.
 *
 * @example
 * <div {@attach observeResize(({ width }) => (w = width))} />
 */
export function observeResize(
	callback: (observation: ResizeObservation) => void,
	options: ObserveResizeOptions = {}
): Attachment<Element> {
	return (element) => {
		if (options.disabled) return;
		if (typeof ResizeObserver === 'undefined') {
			throw new Error('ResizeObserver is not supported in this environment.');
		}

		const box = options.box ?? 'content-box';

		if (options.immediate) {
			const rect = element.getBoundingClientRect();

			callback({
				target: element,
				width: rect.width,
				height: rect.height,
				inlineSize: rect.width,
				blockSize: rect.height,
				box
			});
		}

		const observer = new ResizeObserver((entries) => {
			for (const entry of entries) {
				const size = observedSize(entry, box);
				const physical = physicalSize(entry.target, size);

				callback({
					target: entry.target,
					width: physical.width,
					height: physical.height,
					inlineSize: size.inlineSize,
					blockSize: size.blockSize,
					box,
					entry
				});
			}
		});
		observer.observe(element, { box });

		return () => observer.disconnect();
	};
}
