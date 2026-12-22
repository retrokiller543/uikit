/** The part of the Navigation API's `navigate` event a drawer reads. */
type NavigateEvent = Event & { readonly downloadRequest?: string | null };

/** Link targets that keep the navigation in this window. */
const SAME_WINDOW = ['', '_self', '_parent', '_top'];

/**
 * Whether `event` follows a link inside `container` in this window: a plain primary click, not
 * prevented, on a link with an `href` that opens in this window and downloads nothing.
 */
function followsLink(event: MouseEvent, container: Element): boolean {
	const link =
		event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;

	return (
		link !== null &&
		container.contains(link) &&
		!event.defaultPrevented &&
		event.button === 0 &&
		!(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) &&
		SAME_WINDOW.includes(link.target.toLowerCase()) &&
		!link.hasAttribute('download')
	);
}

/**
 * Calls `close` when a link inside `container` is followed, on `popstate`, and on the Navigation
 * API's `navigate` event where the browser has it, except one that downloads: a `download`
 * attribute without a value makes `downloadRequest` `""`, which is still a download. Returns the
 * function that stops.
 *
 * Links are judged on `window` once the click has reached every other listener, so a click that a
 * handler prevents does not count. A client-side router prevents the click too and then navigates,
 * which closes through `navigate`.
 */
export function closeOnNavigation(container: Element, close: () => void): () => void {
	const view = container.ownerDocument.defaultView!;
	const navigation = (view as Window & { navigation?: EventTarget }).navigation;
	const click = (event: MouseEvent) => {
		if (followsLink(event, container)) close();
	};
	const navigate = (event: Event) => {
		if ((event as NavigateEvent).downloadRequest == null) close();
	};

	view.addEventListener('click', click);
	view.addEventListener('popstate', close);
	navigation?.addEventListener('navigate', navigate);

	return () => {
		view.removeEventListener('click', click);
		view.removeEventListener('popstate', close);
		navigation?.removeEventListener('navigate', navigate);
	};
}
