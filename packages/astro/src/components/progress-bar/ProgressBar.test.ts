import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { expectNativeValueSemantics } from '../../test/expect.js';
import { renderRoot } from '../../test/render.js';
import { ProgressBar } from './index.js';

const name = { 'aria-label': 'Upload' };

test('is indeterminate without a value', async () => {
	const bar = await renderRoot(ProgressBar, { props: name });

	expect(bar.localName).toBe('progress');
	expect(bar.getAttribute('aria-label')).toBe('Upload');
	expect(bar.getAttribute('data-state')).toBe('indeterminate');
	expect(bar.hasAttribute('value')).toBe(false);
	expect(bar.hasAttribute('max')).toBe(false);
	expectContract(bar, 'progress-bar');
});

test.each([0, 6])('is determinate with the value %i', async (value) => {
	const bar = await renderRoot(ProgressBar, { props: { ...name, value, max: 10 } });

	expect(bar.getAttribute('value')).toBe(String(value));
	expect(bar.getAttribute('max')).toBe('10');
	expect(bar.getAttribute('data-state')).toBe('determinate');
	expectContract(bar, 'progress-bar');
});

test('forwards class and attributes, but not those it owns or slot', async () => {
	await expectNativeValueSemantics(ProgressBar);
});
