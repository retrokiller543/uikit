import { afterEach, expect, test, vi } from 'vitest';
import { skeleton } from './skeleton.js';

function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

function deferred<T>() {
	let resolve!: (value: T | PromiseLike<T>) => void;
	let reject!: (reason?: unknown) => void;
	const promise = new Promise<T>((resolvePromise, rejectPromise) => {
		resolve = resolvePromise;
		reject = rejectPromise;
	});

	return { promise, resolve, reject };
}

function fixture(): HTMLDivElement {
	const root = document.createElement('div');
	root.innerHTML = `
		<header><h2>Account overview</h2><p>Available balance</p></header>
		<section>
			<strong>$12,480.32</strong>
			<button type="button"><span>Transfer funds</span></button>
			<input value="Everyday account" />
		</section>
		<footer data-ui-skeleton-ignore><span>Live status</span></footer>
	`;
	document.body.append(root);

	return root;
}

afterEach(() => {
	vi.restoreAllMocks();
});

test('preserves the exact DOM nodes and content while skeletonizing existing surfaces', () => {
	const root = fixture();
	const heading = root.querySelector('h2')!;
	const headingText = heading.firstChild;
	const button = root.querySelector('button')!;
	const buttonLabel = button.firstElementChild;
	const input = root.querySelector('input')!;
	const originalText = root.textContent;
	const originalValue = input.value;
	const originalChildNodes = [...root.querySelectorAll('*')];
	const detach = skeleton()(root);

	expect(root.querySelector('h2')).toBe(heading);
	expect(heading.firstChild).toBe(headingText);
	expect(root.querySelector('button')).toBe(button);
	expect(button.firstElementChild).toBe(buttonLabel);
	expect([...root.querySelectorAll('*')]).toEqual(originalChildNodes);
	expect(root.textContent).toBe(originalText);
	expect(input.value).toBe(originalValue);
	expect(heading).toHaveAttribute('data-ui-skeleton-text');
	expect(button).toHaveAttribute('data-ui-skeleton-block');
	expect(input).toHaveAttribute('data-ui-skeleton-block');
	expect(root.querySelector('footer span')).not.toHaveAttribute('data-ui-skeleton-text');
	expect(root).toHaveAttribute('aria-busy', 'true');
	expect(root.inert).toBe(true);

	cleanup(detach);
	root.remove();
});

test('restores attachment-owned state without removing pre-existing annotations', () => {
	const root = fixture();
	const heading = root.querySelector('h2')!;
	const button = root.querySelector('button')!;
	root.setAttribute('aria-busy', 'false');
	root.setAttribute('data-ui-skeleton-animation', 'pulse');
	root.inert = false;
	heading.setAttribute('data-ui-skeleton-text', 'manual');
	const detach = skeleton({ animation: 'none' })(root);

	expect(root).toHaveAttribute('data-ui-skeleton-animation', 'none');
	cleanup(detach);

	expect(root).not.toHaveAttribute('data-ui-skeleton-root');
	expect(root).toHaveAttribute('data-ui-skeleton-animation', 'pulse');
	expect(root).toHaveAttribute('aria-busy', 'false');
	expect(root.inert).toBe(false);
	expect(heading).toHaveAttribute('data-ui-skeleton-text', 'manual');
	expect(button).not.toHaveAttribute('data-ui-skeleton-block');
	root.remove();
});

test('skeletonizes Svelte-owned DOM additions without replacing them', async () => {
	const root = fixture();
	const detach = skeleton()(root);
	const row = document.createElement('article');
	const label = document.createElement('span');
	label.textContent = 'New transaction';
	row.append(label);
	root.append(row);

	await Promise.resolve();

	expect(root.lastElementChild).toBe(row);
	expect(row.firstElementChild).toBe(label);
	expect(label.textContent).toBe('New transaction');
	expect(label).toHaveAttribute('data-ui-skeleton-text');

	cleanup(detach);
	expect(label).not.toHaveAttribute('data-ui-skeleton-text');
	root.remove();
});

test('supports explicit block targets and exclusion selectors', () => {
	const root = fixture();
	const section = root.querySelector('section')!;
	const heading = root.querySelector('h2')!;
	const detach = skeleton({ targets: 'section', exclude: 'header' })(root);

	expect(section).toHaveAttribute('data-ui-skeleton-block');
	expect(heading).not.toHaveAttribute('data-ui-skeleton-text');

	cleanup(detach);
	root.remove();
});

test('can preserve interaction and busy semantics independently', () => {
	const root = fixture();
	const detach = skeleton({ inert: false, busy: false })(root);

	expect(root.inert).toBe(false);
	expect(root).not.toHaveAttribute('aria-busy');

	cleanup(detach);
	root.remove();
});

test('does nothing when disabled', () => {
	const root = fixture();
	const observer = vi.spyOn(window, 'MutationObserver');
	const result = skeleton({ disabled: true })(root);

	expect(result).toBeUndefined();
	expect(root).not.toHaveAttribute('data-ui-skeleton-root');
	expect(observer).not.toHaveBeenCalled();
	root.remove();
});

test('generates an expected count for an empty async collection and owns its cleanup', () => {
	const root = document.createElement('ul');
	document.body.append(root);
	const detach = skeleton({ expectedCount: 4, placeholderHeight: 52 })(root);
	const generated = [...root.children];

	expect(generated).toHaveLength(4);
	expect(generated.every((element) => element instanceof HTMLLIElement)).toBe(true);
	expect(generated.every((element) => element.hasAttribute('data-ui-skeleton-generated'))).toBe(
		true
	);
	expect(
		(generated[0] as HTMLElement).style.getPropertyValue('--ui-skeleton-placeholder-height')
	).toBe('52px');
	expect(getComputedStyle(generated[0]).height).toBe('52px');

	cleanup(detach);
	expect(root.children).toHaveLength(0);
	root.remove();
});

test('clones and sanitizes an explicit placeholder template', () => {
	const root = document.createElement('div');
	root.innerHTML = `
		<template data-ui-skeleton-template>
			<article id="transaction-template">
				<a href="/transaction/1"><span>Merchant name</span></a>
				<input name="amount" value="$12.00" />
			</article>
		</template>
	`;
	document.body.append(root);
	const detach = skeleton({ expectedCount: 2 })(root);
	const generated = [...root.querySelectorAll(':scope > [data-ui-skeleton-generated]')];

	expect(generated).toHaveLength(2);
	expect(generated[0]).toBeInstanceOf(HTMLElement);
	expect(generated[0].tagName).toBe('ARTICLE');
	expect(generated[0]).not.toHaveAttribute('id');
	expect(generated[0].querySelector('a')).not.toHaveAttribute('href');
	expect(generated[0].querySelector('input')).not.toHaveAttribute('name');
	expect(generated[0].querySelector('input')).toBeDisabled();

	cleanup(detach);
	expect(root.querySelector('template')).toBeInTheDocument();
	expect(root.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(0);
	root.remove();
});

test('reconciles generated placeholders as real API items progressively arrive', async () => {
	const root = document.createElement('div');
	const list = document.createElement('div');
	list.dataset.list = '';
	root.append(list);
	document.body.append(root);
	const detach = skeleton({ expectedCount: 3, placeholderTarget: '[data-list]' })(root);
	const initialGenerated = [...list.children];

	expect(initialGenerated).toHaveLength(3);

	const realItem = document.createElement('article');
	realItem.textContent = 'Loaded transaction';
	list.prepend(realItem);
	await Promise.resolve();
	await Promise.resolve();

	expect(list.children).toHaveLength(3);
	expect(list.firstElementChild).toBe(realItem);
	expect(realItem.textContent).toBe('Loaded transaction');
	expect(list.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(2);

	cleanup(detach);
	expect(list.children).toHaveLength(1);
	expect(list.firstElementChild).toBe(realItem);
	root.remove();
});

test('visually replaces existing items with a full placeholder set and restores them', () => {
	const root = document.createElement('div');
	const list = document.createElement('ul');
	list.dataset.list = '';
	list.innerHTML = `
		<template data-ui-skeleton-template><li class="placeholder">Loading</li></template>
		<li style="display: grid">Settled one</li>
		<li aria-hidden="false">Settled two</li>
	`;
	root.append(list);
	document.body.append(root);
	const settled = [...list.querySelectorAll(':scope > li')] as HTMLElement[];
	const detach = skeleton({
		expectedCount: 3,
		replaceExisting: true,
		placeholderTarget: '[data-list]'
	})(root);

	expect(list.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(3);
	expect(settled[0].style.display).toBe('none');
	expect(settled[1].style.display).toBe('none');
	expect(settled.every((item) => item.getAttribute('aria-hidden') === 'true')).toBe(true);

	cleanup(detach);

	expect(list.querySelectorAll('[data-ui-skeleton-generated]')).toHaveLength(0);
	expect(settled[0].style.display).toBe('grid');
	expect(settled[0]).not.toHaveAttribute('aria-hidden');
	expect(settled[1].style.display).toBe('');
	expect(settled[1]).toHaveAttribute('aria-hidden', 'false');
	root.remove();
});

test('secure mode physically detaches sensitive descendants and restores their identities', () => {
	const root = fixture();
	const heading = root.querySelector('h2')!;
	const headingText = heading.firstChild;
	const input = root.querySelector('input')!;
	const originalChildren = [...root.childNodes];
	root.setAttribute('aria-label', 'Private account details');
	const detach = skeleton({ secure: true })(root);

	expect(root.childNodes).toHaveLength(0);
	expect(root.textContent).toBe('');
	expect(root.innerHTML).toBe('');
	expect(root).not.toHaveAttribute('aria-label');
	expect(heading.isConnected).toBe(false);
	expect(input.isConnected).toBe(false);

	cleanup(detach);

	expect([...root.childNodes]).toEqual(originalChildren);
	expect(root.querySelector('h2')).toBe(heading);
	expect(heading.firstChild).toBe(headingText);
	expect(root.querySelector('input')).toBe(input);
	expect(root).toHaveAttribute('aria-label', 'Private account details');
	root.remove();
});

test('secure mode reserves measured root dimensions and restores inline styles', () => {
	const root = fixture();
	root.style.width = '50%';
	root.style.height = 'auto';
	vi.spyOn(root, 'getBoundingClientRect').mockReturnValue({ width: 480, height: 220 } as DOMRect);
	const detach = skeleton({ secure: true })(root);

	expect(root.style.width).toBe('480px');
	expect(root.style.height).toBe('220px');
	expect(root).toHaveAttribute('data-ui-skeleton-block');

	cleanup(detach);

	expect(root.style.width).toBe('50%');
	expect(root.style.height).toBe('auto');
	expect(root).not.toHaveAttribute('data-ui-skeleton-block');
	root.remove();
});

test('secure expectedCount exposes only scrubbed generated approximations', () => {
	const root = document.createElement('div');
	root.innerHTML = `
		<article id="private-record">
			<a href="/accounts/secret" aria-label="Secret account">Private merchant</a>
			<input name="token" value="top-secret" placeholder="Private placeholder" />
		</article>
	`;
	document.body.append(root);
	const original = root.firstElementChild!;
	const detach = skeleton({ secure: true, expectedCount: 2 })(root);
	const generated = [...root.querySelectorAll('[data-ui-skeleton-generated]')];

	expect(original.isConnected).toBe(false);
	expect(generated).toHaveLength(2);
	expect(root.textContent).not.toContain('Private merchant');
	expect(root.innerHTML).not.toContain('top-secret');
	expect(root.innerHTML).not.toContain('Secret account');
	expect(root.innerHTML).not.toContain('/accounts/secret');
	expect(root.querySelector('input')).toHaveValue('');

	cleanup(detach);

	expect(root.children).toHaveLength(1);
	expect(root.firstElementChild).toBe(original);
	expect(root.textContent).toContain('Private merchant');
	expect(root.querySelector('input')).toHaveValue('top-secret');
	root.remove();
});

test('secure mode quarantines descendants added while active and restores them on cleanup', async () => {
	const root = fixture();
	const detach = skeleton({ secure: true })(root);
	const lateSecret = document.createElement('p');
	lateSecret.textContent = 'Secret delivered later';
	root.append(lateSecret);

	await Promise.resolve();

	expect(lateSecret.isConnected).toBe(false);
	expect(root.textContent).not.toContain('Secret delivered later');

	cleanup(detach);

	expect(lateSecret.isConnected).toBe(true);
	expect(root.lastElementChild).toBe(lateSecret);
	expect(root.textContent).toContain('Secret delivered later');
	root.remove();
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

test('secure mode rejects form and media roots whose secret state cannot be detached', () => {
	const input = document.createElement('input');
	input.value = 'secret';

	expect(() => skeleton({ secure: true })(input)).toThrow(/requires a container element/);
});
