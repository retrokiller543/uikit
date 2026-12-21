import { expect, vi } from 'vitest';
import { followModal } from './followModal.js';

/** Run by {@link cleanUp}, for what a test sets up itself. */
export const cleanups: (() => void)[] = [];

/** Run after each test: stops following, empties the page and restores mocks. */
export function cleanUp(): void {
	for (const cleanup of cleanups.splice(0)) cleanup();

	document.body.replaceChildren();
	vi.restoreAllMocks();
}

export function addPlace(parent: Element = document.body) {
	const place = document.createElement('div');
	const host = document.createElement('div');

	host.style.cssText = 'position: fixed; inset: 0; width: 200px; height: 200px; margin: 0;';
	host.innerHTML = '<button>Undo</button>';
	place.append(host);
	parent.append(place);

	return { place, host, button: host.querySelector('button')! };
}

export function follow(host: HTMLElement): () => void {
	const cleanup = followModal(host) as () => void;

	cleanups.push(cleanup);

	return cleanup;
}

export function addHost(parent?: Element) {
	const parts = addPlace(parent);

	return { ...parts, cleanup: follow(parts.host) };
}

export function addDialog(parent: Element = document.body): HTMLDialogElement {
	const dialog = document.createElement('dialog');

	dialog.innerHTML = '<button>Inside</button>';
	parent.append(dialog);

	return dialog;
}

export function openModal(parent?: Element): HTMLDialogElement {
	const dialog = addDialog(parent);

	dialog.showModal();

	return dialog;
}

/** Takes a method off a prototype until the test ends, like a browser without it. */
export function without(prototype: object, name: string): void {
	const descriptor = Object.getOwnPropertyDescriptor(prototype, name)!;

	Reflect.deleteProperty(prototype, name);
	cleanups.push(() => Object.defineProperty(prototype, name, descriptor));
}

/** Makes the module fall back to `insertBefore` for the rest of the test. */
export function withoutMoveBefore(): void {
	without(Element.prototype, 'moveBefore');
}

/** Waits until the mutations made so far have been observed, and then for a frame. */
export async function settle(): Promise<void> {
	await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
}

export function expectOnTop(host: HTMLElement): void {
	expect(host.contains(document.elementFromPoint(150, 150))).toBe(true);
}

export function expectNothingLeft(place: HTMLElement, host: HTMLElement): void {
	expect(host.hasAttribute('popover')).toBe(false);
	expect([...place.childNodes].filter((node) => node !== host)).toEqual([]);
}
