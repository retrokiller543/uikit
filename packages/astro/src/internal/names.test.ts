import { expect, test } from 'vitest';
import { hasAriaName } from './names.js';

test.each([{ 'aria-label': 'Add' }, { 'aria-labelledby': 'heading' }])(
	'counts %o as a name',
	(rest) => {
		expect(hasAriaName(rest)).toBe(true);
	}
);

test.each([{}, { 'aria-label': ' ' }, { 'aria-labelledby': '' }, { 'aria-label': null }])(
	'counts %o as no name',
	(rest) => {
		expect(hasAriaName(rest)).toBe(false);
	}
);
