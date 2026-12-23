import { expectContract } from '@tosic/uikit-contract/testing';
import { expect, test } from 'vitest';
import { renderRoot } from '../../test/render.js';
import { Meter } from './index.js';

const name = { 'aria-label': 'Budget' };

test('renders a zero value and leaves out unset thresholds', async () => {
	const meter = await renderRoot(Meter, { props: { ...name, value: 0 } });

	expect(meter.localName).toBe('meter');
	expect(meter.getAttribute('value')).toBe('0');
	expect(meter.getAttribute('aria-label')).toBe('Budget');
	expect(
		['min', 'max', 'low', 'high', 'optimum'].filter((each) => meter.hasAttribute(each))
	).toEqual([]);
	expectContract(meter, 'meter');
});

test('renders the native thresholds', async () => {
	const thresholds = { value: 72, min: 0, max: 100, low: 40, high: 85, optimum: 50 };
	const meter = await renderRoot(Meter, { props: { ...name, ...thresholds } });

	for (const [attribute, value] of Object.entries(thresholds)) {
		expect(meter.getAttribute(attribute), attribute).toBe(String(value));
	}

	expectContract(meter, 'meter');
});

test('forwards class and attributes, but not those it owns or slot', async () => {
	const props = {
		'aria-labelledby': 'budget',
		value: 1,
		class: 'custom',
		role: 'progressbar',
		'aria-hidden': 'true',
		'aria-valuemax': 2,
		slot: 'aside'
	};
	const meter = await renderRoot(Meter, { props });

	expect(meter.className).toBe('custom');
	expect(meter.getAttribute('aria-labelledby')).toBe('budget');
	expect(
		meter.getAttributeNames().filter((each) => /^(role|slot|aria-value|aria-hidden)/.test(each))
	).toEqual([]);
});
