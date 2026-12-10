declare const isoDateBrand: unique symbol;

/** A canonical, validated Gregorian civil date in `YYYY-MM-DD` form. */
export type ISODate = string & { readonly [isoDateBrand]: true };

/** Converts between an application value and a canonical ISO civil date. */
export interface DateValueAdapter<Value> {
	/** Convert an application value to `YYYY-MM-DD`. The component validates the result. */
	toISO(value: Value): string;
	/** Create an application value from an already validated `YYYY-MM-DD` date. */
	fromISO(iso: ISODate): Value;
}

/** The structural fields accepted by a PlainDate constructor or namespace. */
export interface PlainDateFields {
	/** The ISO year, 1 through 9999. */
	year: number;
	/** The ISO month, 1 through 12. */
	month: number;
	/** The day of the month. */
	day: number;
	/** Always the ISO 8601 calendar. */
	calendar: 'iso8601';
}

/**
 * The structural PlainDate surface used by the experimental Temporal adapter.
 * Native and polyfilled PlainDate values satisfy this without ambient Temporal types.
 */
interface PlainDateFieldsLike {
	/** The ISO year. */
	readonly year: number;
	/** The ISO month, 1 through 12. */
	readonly month: number;
	/** The day of the month. */
	readonly day: number;
}

/** A structural ISO PlainDate value using current or legacy calendar identification. */
export type PlainDateLike = PlainDateFieldsLike &
	(
		| { readonly calendarId: string; readonly calendar?: never }
		| { readonly calendarId?: never; readonly calendar: string | { readonly id: string } }
	);

/** A caller-supplied PlainDate constructor or namespace with a static `from` method. */
export interface PlainDateFactory<Value extends PlainDateLike> {
	/** Creates a date from ISO calendar fields. */
	from(fields: PlainDateFields): Value;
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function isLeapYear(year: number): boolean {
	return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year: number, month: number): number {
	const lengths = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

	return lengths[month - 1] ?? 0;
}

/**
 * Validates and brands a canonical Gregorian civil date. Years are limited to the fixed four-digit
 * range supported here (`0001` through `9999`).
 */
export function parseISODate(value: string): ISODate {
	const match = ISO_DATE_PATTERN.exec(value);

	if (!match) {
		throw new RangeError(
			`Invalid ISO date "${value}". Expected a real Gregorian date in YYYY-MM-DD form from 0001-01-01 through 9999-12-31.`
		);
	}

	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);

	if (year === 0 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
		throw new RangeError(
			`Invalid ISO date "${value}". Expected a real Gregorian date in YYYY-MM-DD form from 0001-01-01 through 9999-12-31.`
		);
	}

	return value as ISODate;
}

/** Returns whether a string is a canonical, real Gregorian date supported here. */
export function isISODate(value: string): value is ISODate {
	try {
		parseISODate(value);
		return true;
	} catch {
		return false;
	}
}

function partsToISO(year: number, month: number, day: number): ISODate {
	if (![year, month, day].every(Number.isInteger)) {
		throw new RangeError('Date adapter received invalid civil date fields.');
	}

	const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

	return parseISODate(iso);
}

/** Default adapter for canonical ISO `YYYY-MM-DD` strings. */
export const isoDateAdapter: DateValueAdapter<string> = {
	toISO: parseISODate,
	fromISO: (iso) => iso
};

/**
 * Legacy Date compatibility using local-calendar getters and local noon. The input Date is never
 * mutated. Prefer ISO strings for new date-only state.
 */
export const localDateAdapter: DateValueAdapter<Date> = {
	toISO(value) {
		return partsToISO(value.getFullYear(), value.getMonth() + 1, value.getDate());
	},
	fromISO(iso) {
		const match = ISO_DATE_PATTERN.exec(iso)!;
		const value = new Date();

		value.setHours(12, 0, 0, 0);
		value.setFullYear(Number(match[1]), Number(match[2]) - 1, Number(match[3]));

		return value;
	}
};

/**
 * Legacy Date compatibility using UTC calendar getters and UTC noon. The input Date is never mutated.
 * Use only when existing state explicitly defines Date values with UTC calendar semantics.
 */
export const utcDateAdapter: DateValueAdapter<Date> = {
	toISO(value) {
		return partsToISO(value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate());
	},
	fromISO(iso) {
		const match = ISO_DATE_PATTERN.exec(iso)!;
		const value = new Date();

		value.setUTCHours(12, 0, 0, 0);
		value.setUTCFullYear(Number(match[1]), Number(match[2]) - 1, Number(match[3]));

		return value;
	}
};

function calendarId(value: PlainDateLike): string | undefined {
	if (value.calendarId !== undefined) return value.calendarId;
	if (typeof value.calendar === 'string') return value.calendar;

	return value.calendar?.id;
}

function assertISOCalendar(value: PlainDateLike): void {
	const id = calendarId(value);

	if (id?.toLowerCase() !== 'iso8601') {
		throw new RangeError('Temporal PlainDate adapter only supports the ISO 8601 calendar.');
	}
}

/**
 * Creates an adapter for a native or polyfilled structural PlainDate implementation.
 *
 * @experimental Temporal support is secondary and may evolve with the proposal and ecosystem.
 * The implementation is injected deliberately; this function never reads global `Temporal`.
 */
export function createTemporalPlainDateAdapter<Value extends PlainDateLike>(
	plainDate: PlainDateFactory<Value>
): DateValueAdapter<Value> {
	return {
		toISO(value) {
			assertISOCalendar(value);

			return partsToISO(value.year, value.month, value.day);
		},
		fromISO(iso) {
			const match = ISO_DATE_PATTERN.exec(iso)!;
			const value = plainDate.from({
				year: Number(match[1]),
				month: Number(match[2]),
				day: Number(match[3]),
				calendar: 'iso8601'
			});

			assertISOCalendar(value);

			if (partsToISO(value.year, value.month, value.day) !== iso) {
				throw new RangeError('PlainDate factory returned a different civil date.');
			}

			return value;
		}
	};
}
