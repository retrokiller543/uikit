import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { render } from '../../test/render.js';
import { Separator } from './index.js';

test('renders a native horizontal rule that keeps to its contract', async () => {
	const separator = (await render(Separator)).firstElementChild!;

	expect(separator.localName).toBe('hr');
	expect(separator.getAttribute('data-orientation')).toBe('horizontal');
	expect(separator.hasAttribute('aria-orientation')).toBe(false);
	expectContract(separator, 'separator');
});

test('sets aria-orientation when vertical', async () => {
	const props = { orientation: 'vertical' };
	const separator = (await render(Separator, { props })).firstElementChild!;

	expect(separator.getAttribute('aria-orientation')).toBe('vertical');
	expect(separator.getAttribute('data-orientation')).toBe('vertical');
	expectContract(separator, 'separator');
});

test('forwards class and attributes to the rule', async () => {
	const props = { class: 'custom-separator', 'aria-label': 'Section boundary' };
	const separator = (await render(Separator, { props })).firstElementChild!;

	expect(separator.className).toBe('custom-separator');
	expect(separator.getAttribute('aria-label')).toBe('Section boundary');
});
