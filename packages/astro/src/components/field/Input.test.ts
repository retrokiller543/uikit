import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { expectForwarded } from '../../test/expect.js';
import { renderRoot } from '../../test/render.js';
import { Input } from './index.js';

test('renders a native input that keeps its attributes', async () => {
	const input = await renderRoot(Input, {
		props: { type: 'email', name: 'email', autocomplete: 'email', required: true }
	});

	expect(input.localName).toBe('input');
	expect(input.getAttribute('type')).toBe('email');
	expect(input.getAttribute('name')).toBe('email');
	expect(input.getAttribute('autocomplete')).toBe('email');
	expect(input.hasAttribute('required')).toBe(true);
	expectContract(input, 'input');
});

test.each([
	[0, '0'],
	['', ''],
	['Savings', 'Savings'],
	['"><b>', '"><b>'],
	[undefined, null]
])('renders the initial value %o', async (value, attribute) => {
	const input = await renderRoot(Input, { props: { value } });

	expect(input.getAttribute('value')).toBe(attribute);
});

test.each([
	[true, true],
	[false, false],
	[undefined, false]
])('renders the initial checked state %o', async (checked, present) => {
	const input = await renderRoot(Input, { props: { type: 'checkbox', checked } });

	expect(input.hasAttribute('checked')).toBe(present);
});

test('forwards class and attributes to the input and leaves slot out', async () => {
	await expectForwarded(Input);
});
