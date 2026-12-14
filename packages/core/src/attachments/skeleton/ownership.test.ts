import { afterEach, beforeEach, expect, test } from 'vitest';
import { skeleton } from './index.js';
import { cleanup, fixture } from './skeleton.fixtures.js';

let root: HTMLDivElement;

beforeEach(() => {
	root = fixture();
});

afterEach(() => {
	root.remove();
});

test.each([{ secure: false }, { secure: true }])(
	'busy and inert that the app cleared while loading stay cleared (secure: $secure)',
	({ secure }) => {
		root.setAttribute('aria-busy', 'true');
		root.inert = true;
		const detach = skeleton({ secure })(root);

		expect(root).toHaveAttribute('aria-busy', 'true');
		expect(root.inert).toBe(true);
		root.removeAttribute('aria-busy');
		root.inert = false;
		cleanup(detach);

		expect(root).not.toHaveAttribute('aria-busy');
		expect(root.inert).toBe(false);
	}
);

test('busy and inert of the app outlast the skeleton', () => {
	root.setAttribute('aria-busy', 'true');
	root.inert = true;

	cleanup(skeleton()(root));

	expect(root).toHaveAttribute('aria-busy', 'true');
	expect(root.inert).toBe(true);
});

test('an attribute the app sets on a secure root while loading is not overwritten', () => {
	root.setAttribute('aria-label', 'Loading accounts');
	root.title = 'Accounts';
	const detach = skeleton({ secure: true })(root);

	root.setAttribute('aria-label', 'Three accounts');
	cleanup(detach);

	expect(root).toHaveAttribute('aria-label', 'Three accounts');
	expect(root.title).toBe('Accounts');
});

test('an item the app shows again while replaced does not become hidden on cleanup', () => {
	const header = root.querySelector('header')!;
	const section = root.querySelector('section')!;
	header.setAttribute('aria-hidden', 'true');
	const detach = skeleton({ expectedCount: 2, replaceExisting: true })(root);

	expect(section).toHaveAttribute('aria-hidden', 'true');
	header.removeAttribute('aria-hidden');
	cleanup(detach);

	expect(header).not.toHaveAttribute('aria-hidden');
	expect(section).not.toHaveAttribute('aria-hidden');
});
