import { afterEach, expect, test, vi } from 'vitest';
import { skeleton } from './index.js';
import { cleanup, fixture } from './skeleton.fixtures.js';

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
