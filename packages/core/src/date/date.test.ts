import { describe, expect, test } from 'vitest';
import {
	createTemporalPlainDateAdapter,
	isISODate,
	isoDateAdapter,
	localDateAdapter,
	parseISODate,
	utcDateAdapter
} from './date.js';

describe('ISO civil dates', () => {
	test.each(['0001-01-01', '2024-02-29', '2000-02-29', '9999-12-31'])('accepts %s', (value) => {
		expect(parseISODate(value)).toBe(value);
		expect(isISODate(value)).toBe(true);
		expect(isoDateAdapter.fromISO(parseISODate(value))).toBe(value);
	});

	test.each([
		'',
		'2024-2-29',
		'2024-02-30',
		'2023-02-29',
		'1900-02-29',
		'2024-04-31',
		'0000-01-01',
		'+2024-01-01',
		'2024-01-01T00:00:00Z'
	])('rejects %s', (value) => {
		expect(() => parseISODate(value)).toThrow(RangeError);
		expect(isISODate(value)).toBe(false);
	});
});

describe('legacy Date adapters', () => {
	test('uses local calendar fields without mutating the source', () => {
		const source = new Date();

		source.setHours(17, 42, 31, 123);
		source.setFullYear(2024, 1, 29);
		const before = [
			source.getFullYear(),
			source.getMonth(),
			source.getDate(),
			source.getHours(),
			source.getMinutes(),
			source.getSeconds(),
			source.getMilliseconds()
		];
		const roundTrip = localDateAdapter.fromISO(parseISODate('2024-02-29'));

		expect(localDateAdapter.toISO(source)).toBe('2024-02-29');
		expect([
			source.getFullYear(),
			source.getMonth(),
			source.getDate(),
			source.getHours(),
			source.getMinutes(),
			source.getSeconds(),
			source.getMilliseconds()
		]).toEqual(before);
		expect(roundTrip.getFullYear()).toBe(2024);
		expect(roundTrip.getMonth()).toBe(1);
		expect(roundTrip.getDate()).toBe(29);
		expect([roundTrip.getHours(), roundTrip.getMinutes(), roundTrip.getSeconds()]).toEqual([
			12, 0, 0
		]);
	});

	test('uses UTC calendar fields without mutating the source', () => {
		const source = new Date();

		source.setUTCHours(17, 42, 31, 123);
		source.setUTCFullYear(2024, 1, 29);
		const before = [
			source.getUTCFullYear(),
			source.getUTCMonth(),
			source.getUTCDate(),
			source.getUTCHours(),
			source.getUTCMinutes(),
			source.getUTCSeconds(),
			source.getUTCMilliseconds()
		];
		const roundTrip = utcDateAdapter.fromISO(parseISODate('2024-02-29'));

		expect(utcDateAdapter.toISO(source)).toBe('2024-02-29');
		expect([
			source.getUTCFullYear(),
			source.getUTCMonth(),
			source.getUTCDate(),
			source.getUTCHours(),
			source.getUTCMinutes(),
			source.getUTCSeconds(),
			source.getUTCMilliseconds()
		]).toEqual(before);
		expect(roundTrip.getUTCFullYear()).toBe(2024);
		expect(roundTrip.getUTCMonth()).toBe(1);
		expect(roundTrip.getUTCDate()).toBe(29);
		expect([roundTrip.getUTCHours(), roundTrip.getUTCMinutes(), roundTrip.getUTCSeconds()]).toEqual(
			[12, 0, 0]
		);
	});

	test('rejects invalid Date instances', () => {
		expect(() => localDateAdapter.toISO(new Date(Number.NaN))).toThrow(RangeError);
		expect(() => utcDateAdapter.toISO(new Date(Number.NaN))).toThrow(RangeError);
	});
});

describe('injected PlainDate adapter', () => {
	test('uses only the supplied structural factory', () => {
		const original = Object.getOwnPropertyDescriptor(globalThis, 'Temporal');
		const from = (fields: { year: number; month: number; day: number; calendar: 'iso8601' }) => ({
			year: fields.year,
			month: fields.month,
			day: fields.day,
			calendarId: fields.calendar
		});

		Object.defineProperty(globalThis, 'Temporal', {
			configurable: true,
			get: () => {
				throw new Error('Global Temporal must not be read');
			}
		});

		try {
			const adapter = createTemporalPlainDateAdapter({ from });
			const value = adapter.fromISO(parseISODate('2024-02-29'));

			expect(value).toMatchObject({ year: 2024, month: 2, day: 29 });
			expect(adapter.toISO(value)).toBe('2024-02-29');
		} finally {
			if (original) Object.defineProperty(globalThis, 'Temporal', original);
			else delete (globalThis as { Temporal?: unknown }).Temporal;
		}
	});

	test('rejects non-ISO calendars and mismatched factories', () => {
		const adapter = createTemporalPlainDateAdapter({
			from: ({ year, month, day }) => ({ year, month, day, calendarId: 'gregory' })
		});
		const mismatched = createTemporalPlainDateAdapter({
			from: () => ({ year: 2024, month: 3, day: 1, calendarId: 'iso8601' })
		});

		expect(() => adapter.toISO({ year: 2024, month: 2, day: 29, calendarId: 'gregory' })).toThrow(
			/ISO 8601 calendar/
		);
		expect(() => adapter.fromISO(parseISODate('2024-02-29'))).toThrow(/ISO 8601 calendar/);
		expect(() => mismatched.fromISO(parseISODate('2024-02-29'))).toThrow(/different civil date/);
	});
});
