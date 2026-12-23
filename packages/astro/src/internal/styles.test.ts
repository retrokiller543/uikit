import { expect, test } from 'vitest';
import { styles } from './styles.js';

const own = { '--width': '4rem', '--height': undefined, '--min': ' ' };

test.each([undefined, null, ''])(
	'writes only the set declarations without a style: %o',
	(style) => {
		expect(styles(style, own)).toBe('--width:4rem');
	}
);

test('puts the declarations after CSS text, so they win', () => {
	expect(styles('color: red; --width: 1px;', own)).toBe('color: red; --width: 1px;;--width:4rem');
});

test('merges into a style object and keeps what the component leaves unset', () => {
	const style = { color: 'red', '--width': '1px', '--height': '2px' };

	expect(styles(style, own)).toEqual({ color: 'red', '--width': '4rem', '--height': '2px' });
});

test('is left out when there is nothing to write', () => {
	expect(styles(undefined, { '--width': undefined })).toBeUndefined();
});

test.each(['1px;position:fixed', '1px}', '{1px'])(
	'throws for the own value %o, with a style as text or as an object',
	(value) => {
		const message = `styles: "--width" cannot contain ";", "{" or "}": ${value}`;

		expect(() => styles('color: red', { '--width': value })).toThrow(message);
		expect(() => styles({ color: 'red' }, { '--width': value })).toThrow(message);
	}
);
