import { expect, userEvent, waitFor, within } from 'storybook/test';

// Play functions open toasts through the story's own buttons. A Toaster gets `duration={Infinity}`
// where its toasts would time out, so nothing depends on real time, and end by letting the toasts'
// own entry animations finish, so the a11y check that follows sees their final colours.

/** The queries of the whole page, where the toasts live. */
const body = () => within(document.body);

/** Every toast element, hidden ones included. */
const toasts = () => [...document.querySelectorAll<HTMLElement>('[data-ui-toast]')];

/** The toasts that are not hidden behind the limit. */
const shown = () => toasts().filter((toast) => !toast.hasAttribute('data-hidden'));

/** Clicks the buttons with these names, one after another. */
async function press(...names: string[]): Promise<void> {
	for (const name of names) await userEvent.click(body().getByRole('button', { name }));
}

/** Waits until the toasts' own animations have finished. */
async function settle(): Promise<void> {
	const animations = toasts().flatMap((toast) => toast.getAnimations({ subtree: true }));

	await Promise.all(animations.map((animation) => animation.finished.catch(() => {})));
}

/** Finds text in a toast and waits until the toasts have finished entering. */
async function found(text: string): Promise<HTMLElement> {
	const element = await body().findByText(text);

	await settle();

	return element;
}

const variants = ['neutral', 'info', 'success', 'warning', 'danger'] as const;

/** Resolves with what `run` returns after this many milliseconds. */
export function later<Value>(ms: number, run: () => Value): Promise<Value> {
	return new Promise((resolve, reject) =>
		setTimeout(() => {
			try {
				resolve(run());
			} catch (error) {
				reject(error);
			}
		}, ms)
	);
}

/** The play function of the Variants story. */
export async function playVariants(): Promise<void> {
	await press('Neutral', 'Info', 'Success', 'Warning', 'Error (assertive)', 'Loading', 'Long text');
	await waitFor(() => expect(shown()).toHaveLength(7));
	await expect(new Set(shown().map((toast) => toast.dataset.variant))).toEqual(new Set(variants));
	await expect(shown().filter((toast) => toast.hasAttribute('data-loading'))).toHaveLength(1);
	await settle();
	await expect(shown().find((toast) => toast.textContent?.includes('never/breaks'))).toBeVisible();
	await settle();
}

/** The play function of the Undo story. */
export async function playUndo(): Promise<void> {
	await press('Delete item');
	await expect(await found('Item deleted')).toBeVisible();
	await expect(body().getByRole('button', { name: 'Undo' })).toBeVisible();
	await settle();
}

/** The play function of the Stack story. */
export async function playStack(): Promise<void> {
	await press('Add three toasts');
	await waitFor(() => expect(shown()).toHaveLength(3));
	await expect(body().getByText('Update ready')).not.toBeVisible();
	toasts()[0].focus();
	await waitFor(() => expect(body().getByText('Update ready')).toBeVisible());
	await settle();
}

/** The play function of the Swipe story. */
export async function playSwipe(): Promise<void> {
	await press('Fixed toast', 'Swipeable toast');
	await expect(await found('Swipe me right or down')).toBeVisible();
	await settle();
}

/** The play function of the Limit story. */
export async function playLimit(): Promise<void> {
	await press('Add four toasts');
	await waitFor(() => expect(toasts()).toHaveLength(4));
	await expect(shown()).toHaveLength(2);
	await settle();
}

/** The play function of the Snippets story. */
export async function playSnippets(): Promise<void> {
	await press('Item and icon', 'Own icon', 'Custom content');
	await expect(await found('Synced!')).toBeVisible();
	await expect(body().getByText('Own icon.')).toBeVisible();
	await expect(body().getByText('Comes from toast.custom.')).toBeVisible();
	await settle();
}

/** The play function of the Dialog story. */
export async function playDialog(): Promise<void> {
	await press('Open dialog');
	await press('Show a toast');
	await expect(await found('From inside the dialog.')).toBeVisible();
	await settle();
}

/** The play function of the KeepOpen story. */
export async function playKeepOpen(): Promise<void> {
	await press('Start upload');
	await expect(await found('The connection dropped.')).toBeVisible();
	await press('Retry');
	await expect(await found('Retried 1 time.')).toBeVisible();
	await expect(shown()).toHaveLength(1);
	await settle();
}
