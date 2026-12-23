import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { renderRoot } from '../../test/render.js';
import { Spinner } from './index.js';

const owned = {
	role: 'alert',
	'aria-hidden': 'false',
	'aria-label': 'Other',
	'aria-labelledby': 'other',
	'aria-live': 'assertive',
	'aria-atomic': 'false'
};

test.each([undefined, ''])('is decorative with the label %o', async (label) => {
	const spinner = await renderRoot(Spinner, { props: { label } });

	expect(spinner.localName).toBe('span');
	expect(spinner.getAttribute('aria-hidden')).toBe('true');
	expect(spinner.hasAttribute('role')).toBe(false);
	expect(spinner.getAttribute('data-state')).toBe('decorative');
	expect(spinner.querySelector('[data-ui-spinner-indicator]')).not.toBeNull();
	expect(spinner.querySelector('[data-ui-spinner-label]')).toBeNull();
	expectContract(spinner, 'spinner');
});

test('is a status region holding its label, escaped', async () => {
	const label = 'Saving <b>now</b>';
	const spinner = await renderRoot(Spinner, { props: { label } });

	expect(spinner.getAttribute('role')).toBe('status');
	expect(spinner.hasAttribute('aria-hidden')).toBe(false);
	expect(spinner.getAttribute('data-state')).toBe('labelled');
	expect(spinner.querySelector('[data-ui-spinner-label]')?.textContent).toBe(label);
	expectContract(spinner, 'spinner');
});

test('forwards class and attributes, but not those it owns or slot', async () => {
	const props = { ...owned, class: 'custom', 'data-process': 'import', slot: 'aside' };
	const spinner = await renderRoot(Spinner, { props });

	expect(spinner.className).toBe('custom');
	expect(spinner.getAttribute('data-process')).toBe('import');
	expect(spinner.getAttribute('aria-hidden')).toBe('true');

	for (const name of [
		'role',
		'aria-label',
		'aria-labelledby',
		'aria-live',
		'aria-atomic',
		'slot'
	]) {
		expect(spinner.hasAttribute(name), name).toBe(false);
	}
});
