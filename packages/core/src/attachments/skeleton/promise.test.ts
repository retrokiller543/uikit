import { afterEach, expect, test, vi } from 'vitest';
import { skeleton } from './index.js';
import { cleanup, deferred, fixture } from './skeleton.fixtures.js';

afterEach(() => {
	vi.restoreAllMocks();
});

test('promise settlement automatically restores secure content after DOM update time', async () => {
	const request = deferred<{ balance: string }>();
	const root = fixture();
	const heading = root.querySelector('h2')!;
	skeleton({ secure: true, promise: request.promise })(root);

	expect(heading.isConnected).toBe(false);
	request.resolve({ balance: '$12,480.32' });
	await request.promise;
	await new Promise((resolve) => setTimeout(resolve));

	expect(heading.isConnected).toBe(true);
	expect(root.querySelector('h2')).toBe(heading);
	expect(root).not.toHaveAttribute('data-ui-skeleton-root');
	expect(root).not.toHaveAttribute('aria-busy');
	expect(root.inert).toBe(false);
	root.remove();
});

test('accepts a promise directly and reveals DOM rendered by its continuation', async () => {
	const request = deferred<string>();
	const root = document.createElement('section');
	document.body.append(root);
	skeleton(request.promise, { expectedCount: 2 })(root);

	expect(root.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(2);
	void request.promise.then((value) => {
		const article = document.createElement('article');
		article.textContent = value;
		root.append(article);
	});
	request.resolve('Fetched API result');
	await request.promise;
	await new Promise((resolve) => setTimeout(resolve));

	expect(root.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(0);
	expect(root.textContent).toBe('Fetched API result');
	expect(root).not.toHaveAttribute('data-ui-skeleton-root');
	root.remove();
});

test('rejected promises remove skeleton state and restore content', async () => {
	const request = deferred<never>();
	const root = fixture();
	const original = root.firstElementChild!;
	skeleton({ secure: true, promise: request.promise })(root);

	request.reject(new Error('Request failed'));
	await request.promise.catch(() => undefined);
	await new Promise((resolve) => setTimeout(resolve));

	expect(root.firstElementChild).toBe(original);
	expect(root).not.toHaveAttribute('data-ui-skeleton-root');
	root.remove();
});

test('manual cleanup remains idempotent when it races promise settlement', async () => {
	const request = deferred<void>();
	const root = fixture();
	const originalChildren = [...root.childNodes];
	const detach = skeleton({ secure: true, promise: request.promise })(root);

	cleanup(detach);
	request.resolve();
	await request.promise;
	await new Promise((resolve) => setTimeout(resolve));
	cleanup(detach);

	expect([...root.childNodes]).toEqual(originalChildren);
	expect(root).not.toHaveAttribute('data-ui-skeleton-root');
	root.remove();
});
