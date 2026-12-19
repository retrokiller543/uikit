import { afterEach, expect, test, vi } from 'vitest';
import { followModal } from './followModal.js';

const cleanups: (() => void)[] = [];

afterEach(() => {
	for (const cleanup of cleanups.splice(0)) cleanup();

	document.body.replaceChildren();
	vi.restoreAllMocks();
});

function addPlace(parent: Element = document.body) {
	const place = document.createElement('div');
	const host = document.createElement('div');

	host.style.cssText = 'position: fixed; inset: 0; width: 200px; height: 200px; margin: 0;';
	host.innerHTML = '<button>Undo</button>';
	place.append(host);
	parent.append(place);

	return { place, host, button: host.querySelector('button')! };
}

function follow(host: HTMLElement): () => void {
	const cleanup = followModal(host) as () => void;

	cleanups.push(cleanup);

	return cleanup;
}

function addHost(parent?: Element) {
	const parts = addPlace(parent);

	return { ...parts, cleanup: follow(parts.host) };
}

function addDialog(parent: Element = document.body): HTMLDialogElement {
	const dialog = document.createElement('dialog');

	dialog.innerHTML = '<button>Inside</button>';
	parent.append(dialog);

	return dialog;
}

function openModal(parent?: Element): HTMLDialogElement {
	const dialog = addDialog(parent);

	dialog.showModal();

	return dialog;
}

/** Makes the module fall back to `insertBefore` for the rest of the test. */
function withoutMoveBefore(): void {
	const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'moveBefore')!;

	Reflect.deleteProperty(Element.prototype, 'moveBefore');
	cleanups.push(() => Object.defineProperty(Element.prototype, 'moveBefore', descriptor));
}

/** Waits until the mutations made so far have been observed, and then for a frame. */
async function settle(): Promise<void> {
	await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
}

function expectOnTop(host: HTMLElement): void {
	expect(host.contains(document.elementFromPoint(150, 150))).toBe(true);
}

function expectNothingLeft(place: HTMLElement, host: HTMLElement): void {
	expect(host.hasAttribute('popover')).toBe(false);
	expect([...place.childNodes].filter((node) => node !== host)).toEqual([]);
}

test('moves a host mounted after a modal opened into it, above it', () => {
	const dialog = openModal();
	const { host } = addHost();

	expect(host.parentNode).toBe(dialog);
	expectOnTop(host);
});

test('moves a mounted host into a modal that opens later and back when it closes', async () => {
	const { place, host } = addHost();
	const sibling = document.createElement('p');
	place.append(sibling);
	const dialog = openModal();
	await settle();

	expect(host.parentNode).toBe(dialog);
	expectOnTop(host);

	dialog.close();
	await settle();

	expect([...place.childNodes]).toEqual([host, sibling]);
	expectOnTop(host);
});

test('follows the topmost of nested modals', async () => {
	const { place, host } = addHost();
	const outer = openModal();
	const inner = openModal(outer);
	await settle();

	expect(host.parentNode).toBe(inner);
	expectOnTop(host);

	inner.close();
	await settle();

	expect(host.parentNode).toBe(outer);
	expectOnTop(host);

	outer.close();
	await settle();

	expect(host.parentNode).toBe(place);
});

test('follows the modal opened last, whatever the document order', async () => {
	const last = addDialog();
	const first = openModal();
	last.showModal();
	const { host } = addHost();

	expect(host.parentNode).toBe(last);

	first.close();
	first.showModal();
	await settle();

	expect(host.parentNode).toBe(first);
	expectOnTop(host);
});

test('ignores a dialog that is open but not modal', async () => {
	const { place, host } = addHost();
	const dialog = addDialog();
	dialog.show();
	await settle();

	expect(host.parentNode).toBe(place);
	expect(dialog.matches(':modal')).toBe(false);
});

test('comes back when the modal is removed from the document', async () => {
	const { place, host } = addHost();
	const dialog = openModal();
	await settle();
	dialog.remove();
	await settle();

	expect([...place.childNodes]).toEqual([host]);
	expectOnTop(host);
});

test('comes back into a modal that replaced its content', async () => {
	const { host } = addHost();
	const dialog = openModal();
	await settle();
	dialog.replaceChildren();
	await settle();

	expect(host.parentNode).toBe(dialog);
	expectOnTop(host);
});

test('stays in place, above the modal, when that modal already contains it', async () => {
	const dialog = addDialog();
	const { place, host } = addHost(dialog);
	dialog.showModal();
	await settle();

	expect(host.parentNode).toBe(place);
	expectOnTop(host);
});

test('stays where it is when the modal was opened from inside it', async () => {
	const { place, host } = addHost();
	const dialog = openModal(host);
	await settle();

	expect(host.parentNode).toBe(place);
	expect(dialog.matches(':modal')).toBe(true);
});

test.each([
	{ leave: 'remove', supported: true },
	{ leave: 'remove', supported: false },
	{ leave: 'close', supported: true },
	{ leave: 'close', supported: false }
] as const)('keeps focus across a move ($leave, moveBefore: $supported)', async (options) => {
	if (!options.supported) withoutMoveBefore();

	const { place, host, button } = addHost();
	const dialog = openModal();
	await settle();
	button.focus();
	dialog[options.leave]();
	await settle();

	expect(host.parentNode).toBe(place);
	expect(document.activeElement).toBe(button);
});

test('lets a closing modal return focus to its opener', async () => {
	const { button } = addHost();
	const opener = document.createElement('button');
	document.body.append(opener);
	opener.focus();
	const dialog = openModal();
	await settle();
	button.focus();
	dialog.close();
	await settle();

	expect(document.activeElement).toBe(opener);
});

test('does not take focus from an element whose focus event it never saw', async () => {
	const { button } = addHost();
	const opener = document.createElement('button');
	const hide = (event: Event) => event.target === opener && event.stopImmediatePropagation();
	document.body.append(opener);
	opener.focus();
	const dialog = openModal();
	await settle();
	button.focus();
	window.addEventListener('focusin', hide, true);
	cleanups.push(() => window.removeEventListener('focusin', hide, true));
	dialog.close();
	await settle();

	expect(document.activeElement).toBe(opener);
});

test('keeps focus when cleanup runs right after its modal was removed', async () => {
	const { button, cleanup } = addHost();
	const dialog = openModal();
	await settle();
	button.focus();
	dialog.remove();
	cleanup();

	expect(document.activeElement).toBe(button);
});

test('does not take focus back while the host stays where it is', async () => {
	const { button } = addHost();
	button.focus();
	button.blur();
	document.body.append(document.createElement('p'));
	await settle();

	expect(document.activeElement).toBe(document.body);
});

test('goes home when the open attribute of its modal is removed', async () => {
	const { place, host } = addHost();
	const dialog = openModal();
	await settle();
	dialog.removeAttribute('open');
	await settle();

	expect(host.parentNode).toBe(place);
});

test('keeps several hosts in mount order', async () => {
	const first = addHost();
	const second = addHost();
	expectOnTop(second.host);

	const dialog = openModal();
	await settle();

	expect([...dialog.children].slice(-2)).toEqual([first.host, second.host]);
	expectOnTop(second.host);

	dialog.close();
	await settle();

	expect(first.host.parentNode).toBe(first.place);
	expect(second.host.parentNode).toBe(second.place);
	expectOnTop(second.host);
});

test('keeps mount order when an earlier host is shown again', async () => {
	const first = addHost();
	const second = addHost();
	first.place.remove();
	document.body.prepend(first.place);
	await settle();

	expect(first.host.matches(':popover-open')).toBe(true);
	expectOnTop(second.host);
});

test('cleanup inside a modal puts the host back and leaves nothing behind', async () => {
	const { place, host, cleanup } = addHost();
	const dialog = openModal();
	await settle();
	cleanup();

	expect(host.parentNode).toBe(place);
	expect(dialog.childNodes).toHaveLength(1);
	expectNothingLeft(place, host);
});

test('cleanup does not bring back a host that was removed', async () => {
	const { place, host, cleanup } = addHost();
	openModal();
	await settle();
	host.remove();
	cleanup();

	expect(host.isConnected).toBe(false);
	expectNothingLeft(place, host);
});

test.each(['place', 'marker'])('lets go of the host when its %s is removed', async (removed) => {
	const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
	const { place, host } = addHost();
	const dialog = openModal();
	await settle();

	if (removed === 'place') place.remove();
	else place.replaceChildren();

	await settle();

	expect(host.isConnected).toBe(false);
	expect(dialog.childNodes).toHaveLength(1);
	expectNothingLeft(place, host);
	expect(disconnect).toHaveBeenCalledOnce();
});

test('shares one observer and disconnects it with the last host', async () => {
	const observe = vi.spyOn(MutationObserver.prototype, 'observe');
	const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
	const first = addHost();
	const second = addHost();
	expect(observe).toHaveBeenCalledOnce();

	first.cleanup();
	first.cleanup();
	expect(disconnect).not.toHaveBeenCalled();

	second.cleanup();
	expect(disconnect).toHaveBeenCalledOnce();

	openModal();
	await settle();
	expect(second.host.parentNode).toBe(second.place);

	const again = addHost();
	expect(again.host.matches(':popover-open')).toBe(true);
	expect(observe).toHaveBeenCalledTimes(2);
});

test('shows a host that is connected after it was attached', async () => {
	const { place, host } = addPlace();
	place.remove();
	const dialog = openModal();
	follow(host);
	expect(host.parentNode).toBe(place);

	document.body.append(place);
	await settle();

	expect(host.parentNode).toBe(dialog);
	expectOnTop(host);
});

test('leaves the host untouched without the Popover API', async () => {
	const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'showPopover')!;
	const { place, host } = addPlace();
	Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');

	try {
		expect(followModal(host)).toBeUndefined();
	} finally {
		Object.defineProperty(HTMLElement.prototype, 'showPopover', descriptor);
	}

	openModal();
	await settle();

	expect(host.parentNode).toBe(place);
	expect(host.hasAttribute('popover')).toBe(false);
});
