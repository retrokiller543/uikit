import { expect, test } from 'vitest';
import { validateOptions } from './options.js';

test('accepts no options and options with values of their own', () => {
	expect(() => validateOptions([], 'RadioGroup')).not.toThrow();
	expect(() => validateOptions([{ value: 'a' }, { value: '0' }], 'RadioGroup')).not.toThrow();
});

test.each(['', '  '])('throws for a blank value: %o', (value) => {
	expect(() => validateOptions([{ value }], 'RadioGroup')).toThrow(
		'A RadioGroup option needs a non-empty value.'
	);
});

test('throws for a value used twice', () => {
	expect(() => validateOptions([{ value: 'a' }, { value: 'a' }], 'CheckboxGroup')).toThrow(
		'CheckboxGroup option value "a" is not unique.'
	);
});
