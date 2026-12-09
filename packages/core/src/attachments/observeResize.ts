import type { Attachment } from '../attachment.js';

export type ResizeObservation = {
	target: Element;
	width: number;
	height: number;
	inlineSize: number;
	blockSize: number;
	box: ResizeObserverBoxOptions;
	entry?: ResizeObserverEntry;
};

export type ObserveResizeOptions = {
	box?: ResizeObserverBoxOptions;
	/** Reports the current bounding rectangle synchronously before observing. @default false */
	immediate?: boolean;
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
