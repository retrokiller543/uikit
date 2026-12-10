import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';

/** Quiet time after the last `scroll` event that stands in for `scrollend` where it is missing. */
const SETTLE_MS = 120;

type CarouselScrollOptions = {
	/** Index of the selected slide, or -1; read reactively. */
	index: () => number;
	/** Called with the index of the slide a user scroll came to rest on. */
	onscroll: (index: number, event: Event) => void;
};

/**
 * Keeps the viewport and the selection in step. A selection change scrolls its slide into view and
 * marks that scroll as the carousel's own. The selection follows the user's scrolling when it
 * ends, on the slide nearest the viewport centre; a scroll the carousel started is ignored until
 * its own end, so the slides it passes on the way never become selected.
 */
export class CarouselScroll {
	readonly #options: CarouselScrollOptions;
	#viewport: HTMLElement | undefined;
	#programmatic = false;
	#revealed = false;
	#timer: ReturnType<typeof setTimeout> | undefined;

	constructor(options: CarouselScrollOptions) {
		this.#options = options;
	}

	/** Listens for the user's scrolling on the viewport. */
	readonly listen: Attachment<HTMLElement> = (viewport) => {
		const native = 'onscrollend' in viewport;
		const interrupt = () => {
			this.#programmatic = false;
		};
		const end = (event: Event) => this.#end(event);
		const scroll = (event: Event) => {
			clearTimeout(this.#timer);
			this.#timer = setTimeout(() => this.#end(event), SETTLE_MS);
		};

		this.#viewport = viewport;
		for (const type of ['pointerdown', 'touchstart', 'wheel'] as const) {
			viewport.addEventListener(type, interrupt, { passive: true });
		}
		viewport.addEventListener(native ? 'scrollend' : 'scroll', native ? end : scroll);

		return () => {
			clearTimeout(this.#timer);
			for (const type of ['pointerdown', 'touchstart', 'wheel'] as const) {
				viewport.removeEventListener(type, interrupt);
			}
			viewport.removeEventListener(native ? 'scrollend' : 'scroll', native ? end : scroll);
			this.#viewport = undefined;
		};
	};

	/** Scrolls the selected slide into view whenever the selection changes. */
	readonly follow: Attachment<HTMLElement> = (viewport) => {
		const index = this.#options.index();

		untrack(() => this.#reveal(viewport, index));
	};

	#slides(viewport: HTMLElement): HTMLElement[] {
		return [...viewport.querySelectorAll<HTMLElement>('[data-ui-carousel-slide]')];
	}

	#reveal(viewport: HTMLElement, index: number): void {
		const slide = this.#slides(viewport)[index];
		const first = !this.#revealed;

		this.#revealed = true;
		if (!slide) return;

		const offset = this.#offset(viewport, slide);

		if (Math.abs(offset) < 1) return;

		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

		this.#programmatic = true;
		viewport.scrollTo({
			left: viewport.scrollLeft + offset,
			behavior: reduced || first ? 'instant' : 'smooth'
		});
	}

	/** How far the viewport must scroll for the slide's inline-start edge to meet its own. */
	#offset(viewport: HTMLElement, slide: HTMLElement): number {
		const view = viewport.getBoundingClientRect();
		const box = slide.getBoundingClientRect();

		return getComputedStyle(viewport).direction === 'rtl'
			? box.right - view.right
			: box.left - view.left;
	}

	#end(event: Event): void {
		const viewport = this.#viewport;

		if (!viewport) return;
		if (this.#programmatic) {
			this.#programmatic = false;

			return;
		}

		const index = this.#nearest(viewport);

		if (index >= 0) this.#options.onscroll(index, event);
	}

	#nearest(viewport: HTMLElement): number {
		const view = viewport.getBoundingClientRect();

		if (view.width === 0) return -1;

		const centre = view.left + view.width / 2;
		let nearest = -1;
		let best = Number.POSITIVE_INFINITY;

		for (const [index, slide] of this.#slides(viewport).entries()) {
			const box = slide.getBoundingClientRect();
			const distance = Math.abs(box.left + box.width / 2 - centre);

			if (distance < best) {
				best = distance;
				nearest = index;
			}
		}

		return nearest;
	}
}
