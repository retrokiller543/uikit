import { afterEach, expect, test, vi } from 'vitest';
import { observeIntersection } from './observeIntersection.js';
import { observeResize } from './observeResize.js';

type ResizeCallback = ConstructorParameters<typeof ResizeObserver>[0];
type IntersectionCallback = ConstructorParameters<typeof IntersectionObserver>[0];

let resizeCallback: ResizeCallback | undefined;
let intersectionCallback: IntersectionCallback | undefined;
let intersectionOptions: IntersectionObserverInit | undefined;

const resizeObserve = vi.fn();
const resizeDisconnect = vi.fn();
const intersectionObserve = vi.fn();
const intersectionUnobserve = vi.fn();
const intersectionDisconnect = vi.fn();

class ResizeObserverFake {
	constructor(callback: ResizeCallback) {
		resizeCallback = callback;
	}

	observe = resizeObserve;
	disconnect = resizeDisconnect;
	unobserve = vi.fn();
}

class IntersectionObserverFake {
	readonly root = null;
	readonly rootMargin = '0px';
	readonly thresholds = [0];

	constructor(
		callback: IntersectionCallback,
		readonly options?: IntersectionObserverInit
	) {
		intersectionCallback = callback;
		intersectionOptions = options;
	}

	observe = intersectionObserve;
	unobserve = intersectionUnobserve;
	disconnect = intersectionDisconnect;
	takeRecords = vi.fn(() => []);
}

function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.clearAllMocks();
	resizeCallback = undefined;
	intersectionCallback = undefined;
	intersectionOptions = undefined;
});

test('observeResize reports immediate dimensions and normalized observer entries', () => {
	vi.stubGlobal('ResizeObserver', ResizeObserverFake);
	const callback = vi.fn();
	const element = document.createElement('div');
	vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
		width: 120,
		height: 48
	} as DOMRect);
	const detach = observeResize(callback, { box: 'border-box', immediate: true })(element);

	expect(callback).toHaveBeenNthCalledWith(
		1,
		expect.objectContaining({ target: element, width: 120, height: 48, box: 'border-box' })
	);
	expect(resizeObserve).toHaveBeenCalledWith(element, { box: 'border-box' });

	const entry = {
		target: element,
		borderBoxSize: [{ inlineSize: 240, blockSize: 96 }],
		contentBoxSize: [],
		devicePixelContentBoxSize: [],
		contentRect: { width: 220, height: 80 }
	} as unknown as ResizeObserverEntry;
	resizeCallback?.([entry], {} as ResizeObserver);

	expect(callback).toHaveBeenNthCalledWith(
		2,
		expect.objectContaining({
			target: element,
			width: 240,
			height: 96,
			inlineSize: 240,
			blockSize: 96,
			entry
		})
	);

	cleanup(detach);
	expect(resizeDisconnect).toHaveBeenCalledOnce();
});

test('observeResize supports disabling without requiring the browser API', () => {
	vi.stubGlobal('ResizeObserver', undefined);
	const callback = vi.fn();
	const result = observeResize(callback, { disabled: true })(document.createElement('div'));

	expect(result).toBeUndefined();
	expect(callback).not.toHaveBeenCalled();
});

test('observeIntersection forwards options, normalizes entries, and supports once', () => {
	vi.stubGlobal('IntersectionObserver', IntersectionObserverFake);
	const callback = vi.fn();
	const element = document.createElement('div');
	const detach = observeIntersection(callback, {
		rootMargin: '20px',
		threshold: 0.5,
		once: true
	})(element);

	expect(intersectionObserve).toHaveBeenCalledWith(element);
	expect(intersectionOptions).toEqual({ root: undefined, rootMargin: '20px', threshold: 0.5 });
	const entry = {
		target: element,
		isIntersecting: true,
		intersectionRatio: 0.75,
		boundingClientRect: {} as DOMRectReadOnly,
		intersectionRect: {} as DOMRectReadOnly,
		rootBounds: null,
		time: 24
	} as IntersectionObserverEntry;
	intersectionCallback?.([entry], {} as IntersectionObserver);

	expect(callback).toHaveBeenCalledWith(
		expect.objectContaining({
			target: element,
			intersecting: true,
			ratio: 0.75,
			time: 24,
			entry
		})
	);
	expect(intersectionUnobserve).toHaveBeenCalledWith(element);

	cleanup(detach);
	expect(intersectionDisconnect).toHaveBeenCalledOnce();
});
