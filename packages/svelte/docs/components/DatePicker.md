# DatePicker

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/date-picker`, `@tosic/uikit-svelte/field`.

## API

### Field

A labelled form control with optional description and validation feedback. It generates the
control's `id` and the ARIA relationships between control, description and errors, and hands
them to the `control` snippet; spread them onto the control last so Field owns the final values.

Validation comes from `field` (a SvelteKit remote form field, or anything with an `issues()`
reader) or from `issues` (manually managed form data). The two are mutually exclusive and both
need an `errors` snippet. Its container is always rendered as a polite live region so screen
readers announce issues that appear after mount; the snippet's content, and the control's
`aria-errormessage` and `aria-describedby` reference to it, exist only while there are issues.

The component ships no CSS. A theme styles `[data-ui-field]` and its parts, and the state
attributes `data-invalid`, `data-required` and `data-disabled`.

**Example**

```svelte
<Field issues={form?.issues}>
	{#snippet label()}Account name{/snippet}
	{#snippet control(props)}
		<Input name="name" {...props} />
	{/snippet}
	{#snippet errors(issues)}
		{#each issues as issue}<p>{issue.message}</p>{/each}
	{/snippet}
</Field>
```

**Props:** `FieldProps`

### DatePicker

A date-only control: a native `<input type="date">` with typed values. The default value is a
canonical ISO `YYYY-MM-DD` string; an empty input is `undefined`. Values, bounds and form
submission are always validated ISO civil dates, whatever the app's representation. Every native
input attribute works (`name`, `form`, `required`, `disabled`, `readonly`), so it also fits a
Field's `control` snippet.

Use bindable `value` for state you read, or `defaultValue` for an initial date; they are
exclusive. A form reset restores the initial date and updates a bound `value` without calling
`oninput` or `onchange`, and so does setting `value` from outside. A value that is not a string
needs an `adapter`. Invalid dates and reversed bounds throw.

The component ships no CSS. A theme styles `[data-ui-date-picker]`.

**Example: ISO strings**

```svelte
<DatePicker name="bookingDate" bind:value={bookingDate} required />
```

**Example: Date values, read with local-calendar semantics**

```svelte
<DatePicker name="bookingDate" adapter={localDateAdapter} bind:value={bookingDate} />
```

**Example: A Temporal PlainDate supplied by the app**

```svelte
<DatePicker name="bookingDate" adapter={createTemporalPlainDateAdapter(PlainDate)} bind:value />
```

**Props:** `DatePickerProps`

### localDateAdapter

Legacy Date compatibility using local-calendar getters and local noon. The input Date is never
mutated. Prefer ISO strings for new date-only state.

```ts
const localDateAdapter: DateValueAdapter<Date>;
```

### FieldProps<Issue = FieldIssue>

Props of `Field`. `field` and `issues` are mutually exclusive sources of validation.

Also takes every member of `FieldBaseProps`.

Takes exactly one of `FieldWithoutValidation` or `FieldWithSource<Issue>` or `FieldWithIssues<Issue>`.

### FieldIssue

One validation problem shown by a `Field`.

| Member    | Type                            | Default | Description                            |
| --------- | ------------------------------- | ------- | -------------------------------------- |
| `message` | `string`                        |         | Text for the user.                     |
| `path?`   | `readonly (string \| number)[]` |         | Where in the form data the problem is. |

### FieldBaseProps

Props every Field takes, whatever its validation source.

| Member         | Type                           | Default | Description                                                       |
| -------------- | ------------------------------ | ------- | ----------------------------------------------------------------- |
| `label`        | `Snippet`                      |         | Visible label of the control.                                     |
| `control`      | `Snippet<[FieldControlProps]>` |         | Renders the control with the wiring attributes. Spread them last. |
| `description?` | `Snippet`                      |         | Optional supporting text announced with the control.              |
| `controlId?`   | `string`                       |         | Overrides the generated control id.                               |
| `required?`    | `boolean`                      | `false` | Marks the field and its control as required.                      |
| `disabled?`    | `boolean`                      | `false` | Marks the field and its control as disabled.                      |

Also takes every `HTMLAttributes<HTMLDivElement>` member except `children`.

### FieldControlProps

The wiring a `Field` hands its control: the argument of the `control` snippet in Svelte and
of the function child in Astro. Spread it onto the control last.

| Member               | Type     | Default | Description                                            |
| -------------------- | -------- | ------- | ------------------------------------------------------ |
| `id`                 | `string` |         | Id the label points at.                                |
| `aria-describedby?`  | `string` |         | Ids of the description and, while invalid, the errors. |
| `aria-errormessage?` | `string` |         | Id of the errors, set only while invalid.              |
| `aria-invalid?`      | `true`   |         | `true` while there are issues.                         |
| `required?`          | `true`   |         | `true` when the field is required.                     |
| `disabled?`          | `true`   |         | `true` when the field is disabled.                     |

### FieldWithoutValidation

A Field that shows no validation feedback.

| Member    | Type    | Default | Description                       |
| --------- | ------- | ------- | --------------------------------- |
| `field?`  | `never` |         | Not available without validation. |
| `issues?` | `never` |         | Not available without validation. |
| `errors?` | `never` |         | Not available without validation. |

### FieldWithSource<Issue>

A Field that reads issues from a reactive source.

| Member    | Type                          | Default | Description                                                   |
| --------- | ----------------------------- | ------- | ------------------------------------------------------------- |
| `field`   | `FieldIssueSource<Issue>`     |         | SvelteKit remote form field or another reactive issue source. |
| `issues?` | `never`                       |         | Not available with `field`; use one or the other.             |
| `errors`  | `Snippet<[readonly Issue[]]>` |         | Rendered only while the field has issues.                     |

### FieldIssueSource<Issue = FieldIssue>

Structural subset implemented by SvelteKit remote form fields: anything with an `issues()` reader.

| Member   | Type                                  | Default | Description                                                                        |
| -------- | ------------------------------------- | ------- | ---------------------------------------------------------------------------------- |
| `issues` | `() => readonly Issue[] \| undefined` |         | The current issues, read reactively; empty or `undefined` when the field is valid. |

### FieldWithIssues<Issue>

A Field that shows issues passed in as data.

| Member   | Type                            | Default | Description                                                            |
| -------- | ------------------------------- | ------- | ---------------------------------------------------------------------- |
| `field?` | `never`                         |         | Not available with `issues`; use one or the other.                     |
| `issues` | `readonly Issue[] \| undefined` |         | Validation issues from a form action or another manually managed form. |
| `errors` | `Snippet<[readonly Issue[]]>`   |         | Rendered only while `issues` has entries.                              |

### DatePickerProps<Value = string>

Props of DatePicker: native input attributes plus a typed date.

```ts
type DatePickerProps<Value = string> =
	DatePickerControlledProps<Value> | DatePickerDefaultProps<Value>;
```

### DatePickerControlledProps<Value = string>

A DatePicker whose value the app owns.

```ts
type DatePickerControlledProps<Value = string> = DatePickerBaseProps<Value> & {
	value?: Value;
	defaultValue?: never;
};
```

### DatePickerNativeProps

Native input attributes DatePicker takes as they are.

Also takes every `HTMLInputAttributes` member except `type`, `children`, `value`, `defaultValue`, `min`, `max`, `oninput`, `onchange`.

### DatePickerAdapterProps<Value>

Strings default to the ISO adapter; every other value type needs one.

```ts
type DatePickerAdapterProps<Value> = Value extends string
	? {
			adapter?: DateValueAdapter<Value>;
		}
	: {
			adapter: DateValueAdapter<Value>;
		};
```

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

### DatePickerInputEvent

The event `DatePickerProps.oninput` receives.

| Member          | Type                  | Default | Description                                                                                                                                                                                                            |
| --------------- | --------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `currentTarget` | `EventTarget \| null` |         | The **`currentTarget`** read-only property of the Event interface identifies the element to which the event handler has been attached. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Event/currentTarget) |

Also takes every member of `Event`.

### DatePickerChangeEvent

The event `DatePickerProps.onchange` receives.

| Member          | Type                  | Default | Description                                                                                                                                                                                                            |
| --------------- | --------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `currentTarget` | `EventTarget \| null` |         | The **`currentTarget`** read-only property of the Event interface identifies the element to which the event handler has been attached. [MDN Reference](https://developer.mozilla.org/docs/Web/API/Event/currentTarget) |

Also takes every member of `Event`.

### DatePickerBaseProps<Value>

Props shared by the controlled and default forms.

```ts
type DatePickerBaseProps<Value> = DatePickerNativeProps &
	DatePickerAdapterProps<Value> & {
		min?: Value;
		max?: Value;
		oninput?: (event: DatePickerInputEvent) => void;
		onchange?: (event: DatePickerChangeEvent) => void;
	};
```

### DatePickerDefaultProps<Value = string>

A DatePicker that starts from a date and keeps its own state.

```ts
type DatePickerDefaultProps<Value = string> = DatePickerBaseProps<Value> & {
	value?: never;
	defaultValue?: Value;
};
```

## Examples

### Bound ISO value

```svelte
<script lang="ts">
	import { DatePicker } from '@tosic/uikit-svelte/date-picker';

	let booking = $state<string>();
</script>

<div class="column">
	<DatePicker
		aria-label="Booking date"
		name="bookingDate"
		min="2026-01-01"
		max="2026-12-31"
		bind:value={booking}
	/>
	<output>{booking ?? 'No date picked'}</output>
</div>
```

### In a Field

```svelte
<script>
	import { Field } from '@tosic/uikit-svelte/field';
	import { DatePicker } from '@tosic/uikit-svelte/date-picker';
</script>

<div class="column">
	<Field required>
		{#snippet label()}Due date{/snippet}
		{#snippet description()}Payments are booked on this day.{/snippet}
		{#snippet control(props)}
			<DatePicker {...props} name="dueDate" />
		{/snippet}
	</Field>
</div>
```

### Date adapter

```svelte
<script lang="ts">
	import { DatePicker, localDateAdapter } from '@tosic/uikit-svelte/date-picker';

	let legacy = $state<Date>();
</script>

<div class="column">
	<DatePicker aria-label="Settlement date" adapter={localDateAdapter} bind:value={legacy} />
	<output>{legacy?.toDateString() ?? 'No date picked'}</output>
</div>
```

### Read only and disabled

```svelte
<script>
	import { DatePicker } from '@tosic/uikit-svelte/date-picker';
</script>

<div class="column">
	<DatePicker aria-label="Read only" defaultValue="2026-08-31" readonly />
	<DatePicker aria-label="Disabled" defaultValue="2026-08-31" disabled />
</div>
```
