import { afterEach, expect, test, vi } from 'vitest';
import { skeleton } from './index.js';
import { cleanup, fixture } from './skeleton.fixtures.js';

afterEach(() => {
	vi.restoreAllMocks();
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

test('secure mode rejects form and media roots whose secret state cannot be detached', () => {
	const input = document.createElement('input');
	input.value = 'secret';

	expect(() => skeleton({ secure: true })(input)).toThrow(/requires a container element/);
});
