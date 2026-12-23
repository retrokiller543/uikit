import { afterEach, describe, expect, test } from 'vitest';

import { applyTheme } from './themes.ts';

const styles = () => [
	...document.head.querySelectorAll<HTMLStyleElement>('style[data-storybook-theme]')
];

afterEach(() => {
	for (const style of styles()) style.remove();

	delete document.documentElement.dataset.theme;
	document.documentElement.style.colorScheme = '';
});

describe('applyTheme', () => {
	test('keeps exactly one theme stylesheet while switching', () => {
		applyTheme({ theme: 'minimal' });
		applyTheme({ theme: 'upwell', palette: 'kelp' });
		applyTheme({ theme: 'upwell', palette: 'opensea' });

		expect(styles()).toHaveLength(1);
		expect(styles()[0].dataset.storybookTheme).toBe('upwell');
		expect(styles()[0].textContent).toContain('@layer');
	});

	test('swaps the stylesheet text between minimal and upwell', () => {
		applyTheme({ theme: 'minimal' });
		const minimal = styles()[0].textContent;
		applyTheme({ theme: 'upwell' });

		expect(styles()[0].textContent).not.toBe(minimal);
		expect(minimal).toContain('minimal');
	});

	test('leaves no theme stylesheet for none', () => {
		applyTheme({ theme: 'minimal' });
		applyTheme({ theme: 'none' });

		expect(styles()).toHaveLength(0);
	});

	test('maps the scheme and the upwell palette onto the root', () => {
		applyTheme({ theme: 'upwell', scheme: 'dark', palette: 'kelp' });

		expect(document.documentElement.dataset.theme).toBe('kelp-dark');
		expect(document.documentElement.style.colorScheme).toBe('dark');

		applyTheme({ theme: 'minimal', scheme: 'light' });

		expect(document.documentElement.dataset.theme).toBeUndefined();
		expect(document.documentElement.style.colorScheme).toBe('light');
	});

	test('falls back to minimal and light for unknown values', () => {
		applyTheme({ theme: 'nope', scheme: 'nope' });

		expect(styles()[0].dataset.storybookTheme).toBe('minimal');
		expect(document.documentElement.style.colorScheme).toBe('light');
	});
});
