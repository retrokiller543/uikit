import { afterEach, expect, test } from 'vitest';
import { applyIndeterminate } from './indeterminate.js';

/** A checkbox as the server renders an indeterminate one. */
function setup(checked: boolean) {
	const input = document.createElement('input');

	input.type = 'checkbox';
	input.defaultChecked = checked;
	input.setAttribute('data-indeterminate', '');
	document.body.append(input);

	return input;
}

afterEach(() => document.body.replaceChildren());

test.each([false, true])('mixes an untouched box whose default is %s', (checked) => {
	const input = setup(checked);

	applyIndeterminate(input);

	expect(input.indeterminate).toBe(true);
	expect(input.checked).toBe(checked);
	expect(input.hasAttribute('data-indeterminate')).toBe(false);
});

test.each([false, true])('leaves a box changed before it, whose default is %s', (checked) => {
	const input = setup(checked);

	input.click();
	applyIndeterminate(input);

	expect(input.indeterminate).toBe(false);
	expect(input.checked).toBe(!checked);
	expect(input.hasAttribute('data-indeterminate')).toBe(false);
});

test('does not bring back a state the user cleared', () => {
	const input = setup(false);

	applyIndeterminate(input);
	input.click();
	input.click();
	applyIndeterminate(input);

	expect(input.indeterminate).toBe(false);
});
