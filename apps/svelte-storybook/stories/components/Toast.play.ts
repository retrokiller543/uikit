import { userEvent, within } from 'storybook/test';

// Play functions open toasts through the story's own buttons. A Toaster gets `duration={Infinity}`
// where its toasts would time out, so nothing depends on real time, and end by letting the toasts'
// own entry animations finish, so the a11y check that follows sees their final colours.

/** The queries of the whole page, where the toasts live. */
export const body = () => within(document.body);

/** Every toast element, hidden ones included. */
export const toasts = () => [...document.querySelectorAll<HTMLElement>('[data-ui-toast]')];

/** The toasts that are not hidden behind the limit. */
export const shown = () => toasts().filter((toast) => !toast.hasAttribute('data-hidden'));

/** Clicks the buttons with these names, one after another. */
export async function press(...names: string[]): Promise<void> {
	for (const name of names) await userEvent.click(body().getByRole('button', { name }));
}

/** Waits until the toasts' own animations have finished. */
export async function settle(): Promise<void> {
	const animations = toasts().flatMap((toast) => toast.getAnimations({ subtree: true }));

	await Promise.all(animations.map((animation) => animation.finished.catch(() => {})));
}

/** Finds text in a toast and waits until the toasts have finished entering. */
export async function found(text: string): Promise<HTMLElement> {
	const element = await body().findByText(text);

	await settle();

	return element;
}
