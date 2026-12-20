import { createRawSnippet, tick } from 'svelte';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
	fakeTimers,
	pass,
	renderToaster,
	settle,
	swallowFocusout,
	toastElement,
	toastElements
} from '../../test/toaster-fixtures.js';
import type { ToasterStore } from './types.js';

const browsers = ['sends', 'does not send'] as const;

/** Renders a Toaster in a browser that sends `focusout` for a removed element, or does not. */
async function renderIn(browser: (typeof browsers)[number]) {
	await fakeTimers();
	if (browser === 'does not send') swallowFocusout();

	const { screen, store } = await renderToaster({ duration: 60_000 });
	const field = screen.getByLabelText('Page field').element() as HTMLElement;

	field.focus();

	return { screen, store, field };
}

/** Opens a toast whose action stays open and takes its own button away, then runs `then`. */
function openRetry(store: ToasterStore, then: () => void = () => {}): void {
	store('Failed', {
		id: 'a',
		duration: 60_000,
		action: {
			label: 'Retry',
			onclick: (event) => {
				event.preventDefault();
				store.update('a', { title: 'Retried', action: undefined });
				then();
			}
		}
	});
}

test.each(browsers)(
	'an update that removes the focused button keeps a keyboard user in the toast (browser %s focusout)',
	async (browser) => {
		const { store, field } = await renderIn(browser);

		openRetry(store);
		await settle();
		await userEvent.keyboard('{F8}{Tab}{Enter}');
		await settle();
		expect(document.activeElement).toBe(toastElement('Retried'));
		await pass(200_000);
		expect(toastElements()).toHaveLength(1);

		await userEvent.keyboard('{Escape}');
		await settle();

		expect(toastElements()).toHaveLength(0);
		expect(document.activeElement).toBe(field);
	}
);

test.each(browsers)(
	'a button removed after a mouse click does not hold the timers (browser %s focusout)',
	async (browser) => {
		const { screen, store } = await renderIn(browser);

		openRetry(store);
		await settle();
		await screen.getByRole('button', { name: 'Retry' }).click();
		await settle();
		await userEvent.hover(screen.getByLabelText('Page field'));
		expect(toastElements()).toEqual([toastElement('Retried')]);
		await pass(60_000);

		expect(toastElements()).toHaveLength(0);
	}
);

test.each(browsers)(
	'a removed button takes no focus from where the app put it (browser %s focusout)',
	async (browser) => {
		const { store, field } = await renderIn(browser);

		openRetry(store, () => void tick().then(() => field.focus()));
		await settle();
		await userEvent.keyboard('{F8}{Tab}{Enter}');
		await settle();
		expect(document.activeElement).toBe(field);
		await pass(60_000);

		expect(toastElements()).toHaveLength(0);
	}
);

test.each(browsers)(
	'content that removes its own focused button neither loses focus nor holds for good (browser %s focusout)',
	async (browser) => {
		const { store, field } = await renderIn(browser);
		const content = createRawSnippet(() => ({
			render: () => '<p>More <button type="button">Show</button></p>',
			setup: (element) => {
				const button = element.querySelector('button')!;

				button.addEventListener('click', () => button.remove());
			}
		}));

		store.custom(content, { duration: 60_000 });
		await settle();
		await userEvent.keyboard('{F8}{Tab}{Enter}');
		await settle();
		expect(document.activeElement).toBe(toastElement('More'));

		field.focus();
		await settle();
		await pass(60_000);

		expect(toastElements()).toHaveLength(0);
	}
);

test('a button removed after the user left it does not bring focus back', async () => {
	const { store } = await renderIn('sends');

	store('Saved', { id: 'a' });
	await settle();
	await userEvent.keyboard('{F8}{Tab}');
	(document.activeElement as HTMLElement).blur();
	store.update('a', { dismissible: false });
	await tick();
	await settle();

	expect(document.activeElement).toBe(document.body);
});
