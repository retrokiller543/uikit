import { expect, test } from 'vitest';
import type { MeterProps } from './types.js';

const labelled = {
	'aria-label': 'Budget utilization',
	value: 72,
	min: 0,
	max: 100,
	low: 40,
	high: 85,
	optimum: 50
} satisfies MeterProps;
const referenced = {
	'aria-labelledby': 'budget-label',
	value: 72,
	id: 'budget-meter'
} satisfies MeterProps;

// @ts-expect-error Meter requires a value.
({ 'aria-label': 'Budget utilization' }) satisfies MeterProps;
// @ts-expect-error Meter requires an accessible name.
({ value: 72 }) satisfies MeterProps;
// @ts-expect-error Accessible name mechanisms are mutually exclusive.
({ value: 72, 'aria-label': 'Budget', 'aria-labelledby': 'budget-label' }) satisfies MeterProps;
// @ts-expect-error Meter owns its native gauge role.
({ value: 72, 'aria-label': 'Budget', role: 'progressbar' }) satisfies MeterProps;
// @ts-expect-error Native values own the corresponding ARIA value semantics.
({ value: 72, 'aria-label': 'Budget', 'aria-valuemax': 100 }) satisfies MeterProps;

test('accepts a required value, one accessible name, and native thresholds', () => {
	expect(labelled.optimum).toBe(50);
	expect(referenced.value).toBe(72);
});
