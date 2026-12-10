# Reference: @tosic/uikit-svelte/date-picker

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/date-picker`.

## API

### createTemporalPlainDateAdapter

Creates an adapter for a native or polyfilled structural PlainDate implementation.

```ts
function createTemporalPlainDateAdapter<Value extends PlainDateLike>(
	plainDate: PlainDateFactory<Value>
): DateValueAdapter<Value>;
```

### isISODate

Returns whether a string is a canonical, real Gregorian date supported here.

```ts
function isISODate(value: string): value is ISODate;
```

### parseISODate

Validates and brands a canonical Gregorian civil date. Years are limited to the fixed four-digit
range supported here (`0001` through `9999`).

```ts
function parseISODate(value: string): ISODate;
```

### isoDateAdapter

Default adapter for canonical ISO `YYYY-MM-DD` strings.

```ts
const isoDateAdapter: DateValueAdapter<string>;
```

### utcDateAdapter

Legacy Date compatibility using UTC calendar getters and UTC noon. The input Date is never mutated.
Use only when existing state explicitly defines Date values with UTC calendar semantics.

```ts
const utcDateAdapter: DateValueAdapter<Date>;
```

### PlainDateLike

A structural ISO PlainDate value using current or legacy calendar identification.

Also takes every member of `PlainDateFieldsLike`.

Takes exactly one of `{ readonly calendarId: string; readonly calendar?: never }` or `{ readonly calendarId?: never; readonly calendar: string \| { readonly id: string } }`.

### PlainDateFieldsLike

The structural PlainDate surface used by the experimental Temporal adapter.
Native and polyfilled PlainDate values satisfy this without ambient Temporal types.

| Member  | Type     | Default | Description                  |
| ------- | -------- | ------- | ---------------------------- |
| `year`  | `number` |         | The ISO year.                |
| `month` | `number` |         | The ISO month, 1 through 12. |
| `day`   | `number` |         | The day of the month.        |

### PlainDateFactory<Value extends PlainDateLike>

A caller-supplied PlainDate constructor or namespace with a static `from` method.

| Member | Type                                 | Default | Description                              |
| ------ | ------------------------------------ | ------- | ---------------------------------------- |
| `from` | `(fields: PlainDateFields) => Value` |         | Creates a date from ISO calendar fields. |

### PlainDateFields

The structural fields accepted by a PlainDate constructor or namespace.

| Member     | Type        | Default | Description                   |
| ---------- | ----------- | ------- | ----------------------------- |
| `year`     | `number`    |         | The ISO year, 1 through 9999. |
| `month`    | `number`    |         | The ISO month, 1 through 12.  |
| `day`      | `number`    |         | The day of the month.         |
| `calendar` | `'iso8601'` |         | Always the ISO 8601 calendar. |

### DateValueAdapter<Value>

Converts between an application value and a canonical ISO civil date.

| Member    | Type                       | Default | Description                                                                       |
| --------- | -------------------------- | ------- | --------------------------------------------------------------------------------- |
| `toISO`   | `(value: Value) => string` |         | Convert an application value to `YYYY-MM-DD`. The component validates the result. |
| `fromISO` | `(iso: ISODate) => Value`  |         | Create an application value from an already validated `YYYY-MM-DD` date.          |

### ISODate

A canonical, validated Gregorian civil date in `YYYY-MM-DD` form.

```ts
type ISODate = string & {
	readonly [isoDateBrand]: true;
};
```
