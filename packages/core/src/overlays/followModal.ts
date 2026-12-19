/** A host and, while it sits inside a modal dialog, the comment that keeps its own place. */
type Follower = {
	host: HTMLElement;
	marker?: Comment;
};

/**
 * The hosts of one document in mount order, its modal dialogs with the topmost last, and the
 * element focused last.
 */
type Coordinator = {
	followers: Set<Follower>;
	modals: Set<Element>;
	focused: Element | null;
	stop: () => void;
};

/** `[open]` too: a dialog that only lost its `open` attribute is hidden but still `:modal`. */
const MODAL = 'dialog[open]:modal';

const coordinators = new WeakMap<Document, Coordinator>();

/**
 * Keeps the element it is attached to above every modal dialog, and usable while one is open.
 *
 * A modal `<dialog>` covers the page and makes everything outside it inert, whatever its
 * `z-index`. This attachment shows the element in the top layer as `popover="manual"` and, while
 * modal dialogs are open, moves it into the topmost one, whether the dialog or the element came
 * first. When that dialog closes or is removed, the element moves to the next open modal or back
 * to its own place. A dialog opened with `show()` is not modal and is ignored. Several elements
 * in one document stack in mount order, the last one on top.
 *
 * - Focus inside the element survives a move, also when its dialog is removed. A dialog that opens
 *   still takes focus, and one that closes still returns it to what was focused before. The browser
 *   cannot return it to something inside this element, so handle the dialog's `close` event for that.
 * - The attachment owns the `popover` attribute, and the browser's default popover styles (such as
 *   `margin`, `border`, `padding` and `background`) apply, so reset the ones you do not want.
 * - The element leaves its parent while a modal is open. Wrap it in an element that stays put when
 *   a framework tracks the position of its siblings.
 * - If the element's own place is removed from the document while it is in a dialog, the element
 *   leaves with it and is no longer followed. Attach again to resume.
 * - Dialogs inside a shadow root are not seen.
 *
 * Without the Popover API the element is left untouched where it is. Cleanup puts it back in its
 * own place and removes the `popover` attribute.
 *
 * @example
 * <div>
 * 	<div class="notifications" {@attach followModal}>Saved</div>
 * </div>
 */
export function followModal(host: HTMLElement): void | (() => void) {
	if (typeof host.showPopover !== 'function') return;

	const document = host.ownerDocument;
	const coordinator = coordinators.get(document) ?? createCoordinator(document);
	const follower: Follower = { host };

	host.popover = 'manual';
	coordinator.followers.add(follower);
	sync(document, coordinator);

	return () => release(document, coordinator, follower);
}

function createCoordinator(document: Document): Coordinator {
	const modals = new Set(document.querySelectorAll(MODAL));
	const focusedModal = document.activeElement?.closest(MODAL);
	const trackFocus = ({ target }: FocusEvent) => {
		coordinator.focused = target as Element;
	};
	const observer = new MutationObserver((records) => {
		let opened = false;

		for (const { type, target } of records) {
			if (type === 'attributes' && (target as Element).matches(MODAL)) {
				bringToFront(modals, target as Element);
				opened = true;
			}
		}

		sync(document, coordinator, opened);
	});
	const coordinator: Coordinator = {
		followers: new Set(),
		modals,
		focused: document.activeElement,
		stop: () => {
			observer.disconnect();
			document.removeEventListener('focusin', trackFocus, true);
			coordinators.delete(document);
		}
	};

	if (focusedModal) bringToFront(modals, focusedModal);

	observer.observe(document, { attributeFilter: ['open'], childList: true, subtree: true });
	document.addEventListener('focusin', trackFocus, true);
	coordinators.set(document, coordinator);

	return coordinator;
}

function bringToFront(modals: Set<Element>, modal: Element): void {
	modals.delete(modal);
	modals.add(modal);
}

function topModal(modals: Set<Element>): Element | undefined {
	let top: Element | undefined;

	for (const modal of modals) {
		if (modal.matches(MODAL)) top = modal;
		else modals.delete(modal);
	}

	return top;
}

/**
 * Puts every host where it belongs and shows it, doing nothing for a host already there. `raise`
 * shows all of them again, since a dialog that just opened covers them. Raising one host raises
 * those mounted after it too, which keeps them in mount order.
 */
function sync(document: Document, coordinator: Coordinator, raise = false): void {
	const modal = topModal(coordinator.modals);

	for (const follower of coordinator.followers) {
		const { host, marker } = follower;
		const { parentNode } = host;
		const home = marker ?? host;

		if (marker && !marker.isConnected) {
			release(document, coordinator, follower);
			continue;
		}

		if (!home.isConnected || (modal && host.contains(modal))) continue;

		if (!modal || modal.contains(home)) returnHome(follower);
		else if (host.parentNode !== modal) {
			if (!marker) {
				follower.marker = document.createComment('');
				host.before(follower.marker);
			}

			move(host, modal, null);
		}

		raise ||= !host.matches(':popover-open');

		if (raise) {
			host.hidePopover();
			host.showPopover();
		}

		if (host.parentNode !== parentNode) restoreFocus(document, coordinator, host);
	}
}

/** Moves the host back to its marker, or out of the document when the marker has no parent left. */
function returnHome(follower: Follower): void {
	const { host, marker } = follower;

	if (!marker) return;

	follower.marker = undefined;

	if (marker.parentNode) move(host, marker.parentNode, marker);
	else host.remove();

	marker.remove();
}

/** Stops following a host. One that its owner already removed is not put back. */
function release(document: Document, coordinator: Coordinator, follower: Follower): void {
	const { followers, stop } = coordinator;
	const { host, marker } = follower;

	if (!followers.delete(follower)) return;

	if (host.parentNode) returnHome(follower);
	else marker?.remove();

	host.popover = null;

	if (marker) restoreFocus(document, coordinator, host);
	if (followers.size === 0) stop();
}

/** Moves with `moveBefore` where it can, since `insertBefore` loses focus, scroll and animations. */
function move(host: HTMLElement, parent: Node, before: Node | null): void {
	const target = parent as Element;

	if (typeof target.moveBefore === 'function' && host.isConnected && target.isConnected) {
		target.moveBefore(host, before);
	} else {
		target.insertBefore(host, before);
	}
}

/** Focuses what was focused last when it is in the host and moving it left nothing focused. */
function restoreFocus(document: Document, { focused }: Coordinator, host: HTMLElement): void {
	const { activeElement, body } = document;

	if (focused && host.contains(focused) && (!activeElement || activeElement === body)) {
		(focused as HTMLElement).focus({ preventScroll: true });
	}
}
