import { render } from 'svelte/server';
import { expect, test } from 'vitest';
import DatePickerInvalidSsrTestHost from './DatePickerInvalidSsrTestHost.svelte';
import DatePickerSsrTestHost from './DatePickerSsrTestHost.svelte';
import './index.js';

test('imports and renders stable ISO markup without Temporal', () => {
	const { body } = render(DatePickerSsrTestHost);

	expect(body).toContain('type="date"');
	expect(body).toContain('id="closing-date"');
	expect(body).toContain('name="closingDate"');
	expect(body).toContain('value="2024-02-29"');
	expect(body).toContain('min="2024-01-01"');
	expect(body).toContain('max="2024-12-31"');
	expect(body).toContain('required');
	expect(body).not.toContain('Temporal');
});

test('reports invalid values and reversed bounds deterministically during SSR', () => {
	expect(() => render(DatePickerInvalidSsrTestHost, { props: { scenario: 'value' } }).body).toThrow(
		'DatePicker: value could not be converted to an ISO date.'
	);
	expect(
		() => render(DatePickerInvalidSsrTestHost, { props: { scenario: 'bounds' } }).body
	).toThrow('DatePicker: min (2026-12-31) must not be after max (2026-01-01).');
});
