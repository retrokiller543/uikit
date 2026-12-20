import { expect, test } from 'vitest';
import { createToaster } from './store.svelte.js';
import {
	fakeTimers,
	pass,
	recordAnnouncements,
	renderToaster,
	settle
} from '../../test/toaster-fixtures.js';

const regions = () => [...document.querySelectorAll('[data-ui-toaster-announcer]')];

test('each toast is announced once with its title and description, by its politeness', async () => {
	await fakeTimers();
	const texts = recordAnnouncements();
	const { store } = await renderToaster();

	expect(regions().map((region) => region.getAttribute('aria-live'))).toEqual([
		'polite',
		'assertive'
	]);
	store('Saved', { description: 'All of it' });
	store.error('Failed', { announcement: 'assertive' });
	await settle();
	await pass(100);

	expect(texts).toEqual(['polite: Saved\nAll of it', 'assertive: Failed']);
	expect(document.querySelector('[data-ui-toaster-viewport] [aria-live]')).toBeNull();

	await pass(1000);
	expect(regions().map((region) => region.textContent)).toEqual(['', '']);
	expect(texts).toHaveLength(2);
});

test('an update is announced when its text changes and only then', async () => {
	await fakeTimers();
	const texts = recordAnnouncements();
	const { store } = await renderToaster();

	store.loading('', { id: 'a' });
	await settle();
	await pass(100);
	store.update('a', { data: 1, announcement: 'assertive' });
	await settle();
	await pass(100);
	store.success('Done', { id: 'a', announcement: 'polite' });
	await settle();
	await pass(100);
	store.dismiss('a');
	await settle();
	await pass(100);

	expect(texts).toEqual(['polite: Loading', 'polite: Done']);
});

test('toasts with the same text are each announced', async () => {
	await fakeTimers();
	const texts = recordAnnouncements();
	const { store } = await renderToaster();

	store('Copied');
	store('Copied');
	await settle();
	await pass(100);

	expect(texts).toEqual(['polite: Copied', 'polite: Copied']);
});

test('a toast the limit hides is announced when it opens and not again when it shows', async () => {
	await fakeTimers();
	const texts = recordAnnouncements();
	const { store } = await renderToaster({ limit: 1 });

	store('Old');
	store('New', { id: 'new' });
	await settle();
	await pass(100);
	store.dismiss('new');
	await settle();
	await pass(100);

	expect(texts).toEqual(['polite: Old', 'polite: New']);
});

test('a toast opened before the toaster mounts is written after the live region exists', async () => {
	await fakeTimers();
	const store = createToaster();
	const texts = recordAnnouncements();

	store('Early');
	await renderToaster({ toaster: store });
	await settle();
	await pass(50);
	expect(regions().map((region) => region.textContent)).toEqual(['', '']);
	await pass(50);

	expect(texts).toEqual(['polite: Early']);
});
