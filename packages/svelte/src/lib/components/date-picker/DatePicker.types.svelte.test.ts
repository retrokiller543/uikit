import { expect, expectTypeOf, test } from 'vitest';
import type { DateValueAdapter } from '@tosic/uikit-core/date';
import type { DatePickerProps } from './types.js';

type LedgerDate = { iso: string };
const ledgerAdapter = null as unknown as DateValueAdapter<LedgerDate>;

test('defaults to ISO strings and infers adapter-backed values and bounds', () => {
	expectTypeOf({ value: '2026-08-31', min: '2026-01-01' }).toMatchTypeOf<DatePickerProps>();
	expectTypeOf({
		adapter: ledgerAdapter,
		value: { iso: '2026-08-31' },
		min: { iso: '2026-01-01' }
	}).toMatchTypeOf<DatePickerProps<LedgerDate>>();
	expect(true).toBe(true);
});

test('rejects implicit non-string values and mixed adapter representations', () => {
	expectTypeOf({ value: new Date() }).not.toMatchTypeOf<DatePickerProps<Date>>();
	expectTypeOf({ adapter: ledgerAdapter, value: '2026-08-31' }).not.toMatchTypeOf<
		DatePickerProps<LedgerDate>
	>();
	expectTypeOf({
		adapter: ledgerAdapter,
		value: { iso: '2026-08-31' },
		min: '2026-01-01'
	}).not.toMatchTypeOf<DatePickerProps<LedgerDate>>();
	expect(true).toBe(true);
});

test('separates controlled and default state', () => {
	expectTypeOf({ value: '2026-08-31' }).toMatchTypeOf<DatePickerProps>();
	expectTypeOf({ defaultValue: '2026-08-31' }).toMatchTypeOf<DatePickerProps>();
	expectTypeOf({
		value: '2026-08-31',
		defaultValue: '2026-01-01'
	}).not.toMatchTypeOf<DatePickerProps>();
	expect(true).toBe(true);
});
