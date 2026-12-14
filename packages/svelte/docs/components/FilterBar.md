# FilterBar

<!-- Generated from this package's TypeScript declarations and Storybook stories. Do not edit by hand. -->

The exports documented here come from `@tosic/uikit-svelte/filter-bar`, `@tosic/uikit-svelte`.

The exports of [`@tosic/uikit-svelte/collection`](../reference/collection.md) are documented on their own reference page.

## API

### FilterBar

A named `<search>` element that edits a collection's criteria and sort through its `query`: a
search field for each search criterion, an inline checkbox for each boolean one (checked is
`true`, unchecked is `null`), a chip that opens a panel for each select, range and custom
criterion, a select for the sort, and a Reset button shown while any criterion is active,
including one the bar does not show; Reset leaves the sort as it is. A polite status announces
the number of results when it changes, and is empty while there are no results and the current
query has not loaded. Pressing Reset moves focus to the search field, or to the bar itself
without one.

`criteria` chooses which criteria show and in which order; the others still apply. A custom
criterion without `options` is drawn by the `criterion` snippet and needs it, and `actions` adds
content after the sort and Reset. `labels` replaces any of the English texts, `debounce` delays
writing typed text and numbers, and `class` and every other attribute go to the `<search>`. No
control of the bar belongs to a surrounding form.

The component ships only structural CSS. A theme styles `[data-ui-filter-bar]`, its `search`,
`toggle`, `criterion` (with `data-kind` and `data-active`), `trigger`, `panel`, `option`, `clear`,
`sort`, `reset` and `summary` parts.

**Example**

```svelte
<FilterBar {collection} aria-label="Filter accounts" criteria={['q', 'city', 'active']} />
```

**Props:** `FilterBarProps`

### FilterBarProps<Id extends string = string>

Props of `FilterBar`. It is a named `<search>` element that renders a collection's criteria
and sort. `class` and every other attribute go to the `<search>`.

| Member       | Type                                                              | Default                                                         | Description                                                                                                                                                                                                                                                                                  |
| ------------ | ----------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collection` | `Collection<any, Record<Id, CriterionDefinition<any, any>>, any>` |                                                                 | The collection whose criteria and sort the bar edits, through its `query`.                                                                                                                                                                                                                   |
| `criteria?`  | `readonly NoInfer<Id>[]`                                          | `every criterion, in the order of the collection's definitions` | The ids of the criteria to show, in order. Criteria not listed are left out of the bar but still apply. An id the collection does not define throws `CollectionError` `unknown-criterion`.                                                                                                   |
| `sort?`      | `boolean`                                                         | `true`                                                          | Shows the sort select when the collection defines at least one sort.                                                                                                                                                                                                                         |
| `summary?`   | `boolean`                                                         | `true`                                                          | Shows the polite result count. It is empty while there are no results and the current query has not loaded.                                                                                                                                                                                  |
| `debounce?`  | `number`                                                          | `0`                                                             | The milliseconds to wait after the last keystroke before a search text or a range bound is written to the query. Enter, leaving the field or closing a range's panel writes at once. Zero writes every keystroke.                                                                            |
| `criterion?` | `Snippet<[FilterBarCriterionContext<NoInfer<Id>>]>`               |                                                                 | Renders a custom criterion that has no `options`. Custom criteria with `options` render as a select, with several choices when their default value is an array. Showing a custom criterion that has neither `options` nor this snippet throws `CollectionError` `missing-criterion-snippet`. |
| `actions?`   | `Snippet`                                                         |                                                                 | Extra content placed after the sort and the reset button, such as a layout toggle.                                                                                                                                                                                                           |
| `labels?`    | `Partial<FilterBarLabels>`                                        |                                                                 | The texts and accessible names of the bar's parts. A partial set is merged over the English defaults.                                                                                                                                                                                        |

Also takes every `HTMLAttributes<HTMLElement>` member except `children`, `aria-label`, `aria-labelledby`.

Takes exactly one alternative of `AccessibleName`.

### AccessibleName

Exactly one way to name an element: a literal label or a reference to visible text. Giving both,
or neither, is a type error.

Exactly one of these alternatives applies.

**Alternative 1**

| Member             | Type     | Default | Description                                |
| ------------------ | -------- | ------- | ------------------------------------------ |
| `aria-label`       | `string` |         | Accessible name announced for the element. |
| `aria-labelledby?` | `never`  |         | Not allowed together with `aria-label`.    |

**Alternative 2**

| Member            | Type     | Default | Description                                          |
| ----------------- | -------- | ------- | ---------------------------------------------------- |
| `aria-label?`     | `never`  |         | Not allowed together with `aria-labelledby`.         |
| `aria-labelledby` | `string` |         | ID reference to visible text that names the element. |

### FilterBarCriterionContext<Id extends string = string>

What a FilterBar tells the `criterion` snippet about a custom criterion that has no options.

| Member       | Type                                       | Default | Description                                                         |
| ------------ | ------------------------------------------ | ------- | ------------------------------------------------------------------- |
| `id`         | `Id`                                       |         | The id of the criterion in the collection's definitions.            |
| `definition` | `CriterionDefinition<any, CriterionValue>` |         | The criterion's definition, with its label, kind and default value. |
| `value`      | `CriterionValue`                           |         | The criterion's current value.                                      |
| `set`        | `(value: CriterionValue) => void`          |         | Sets the criterion's value on the collection's query.               |
| `reset`      | `() => void`                               |         | Sets the criterion back to its default value.                       |

### FilterBarLabels

The texts and accessible names of a FilterBar's parts. A partial set is merged over the English
defaults.

| Member        | Type                                                                                       | Default                                                  | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `any`         | `string`                                                                                   | `'Any'`                                                  | The text of the option that sets a single-choice criterion back to its default, and what a chip shows for a criterion that is not active.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `min`         | `string`                                                                                   | `'Min'`                                                  | The accessible name of a range criterion's lower bound input.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `max`         | `string`                                                                                   | `'Max'`                                                  | The accessible name of a range criterion's upper bound input.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `clear`       | `(label: string) => string`                                                                | `'Clear City' for a criterion labelled City`             | The accessible name of a chip's clear button, given the criterion's label.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `reset`       | `string`                                                                                   | `'Reset'`                                                | The text of the reset button, which sets every criterion back to its default.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `sort`        | `string`                                                                                   | `'Sort by'`                                              | The accessible name of the sort select.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `sortDefault` | `string`                                                                                   | `'Default'`                                              | The text of the sort select's placeholder option, which clears the sort.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `sortOption`  | `(label: string, direction: SortDirection) => string`                                      | `'Name (ascending)' for a sort labelled Name`            | The text of a sort option, given the sort's label and its direction.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `results`     | `(total: number) => string`                                                                | `'12 results' for 12 items, and '1 result' for one`      | The polite announcement of the result, given the number of items in the whole collection.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `range`       | `(min: number \| undefined, max: number \| undefined) => string`                           | `'5 to 9', 'from 5' or 'up to 9'`                        | The text of a range criterion's value in a chip's name, given its bounds; a side that is empty or not a finite number is `undefined`.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `value`       | `(label: string, value: string, context: { id: string; value: CriterionValue }) => string` | `'City: Stockholm, Malmo' for a criterion labelled City` | The accessible name of a chip's trigger and of its panel, given the criterion's label, a text for its value, and the criterion's id and raw value. The text is the chosen options' labels joined by commas (a value that no option has shows as itself), `range(min, max)` for a range, `any` when nothing is chosen, and for a custom criterion without options a string, number or boolean as text. Any other value of a custom criterion has an empty text, so the default shows only the criterion's label; an app can name such a value itself from `context.value`. |

## Examples

### Default

```svelte
<script module lang="ts">
	import { FilterBar } from '@tosic/uikit-svelte/filter-bar';
	import {
		createCollection,
		localSource,
		searchCriterion,
		booleanCriterion,
		selectCriterion,
		rangeCriterion,
		sortBy
	} from '@tosic/uikit-svelte/collection';

	type Account = { id: number; name: string; city: string; balance: number; active: boolean };
</script>

<script lang="ts">
	const cities = ['Stockholm', 'Malmo', 'Gothenburg', 'Uppsala'];
	const cityOptions = cities.map((city) => ({ value: city, label: city }));
	const accounts: Account[] = Array.from({ length: 16 }, (_, index) => ({
		id: index + 1,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel'][index % 4] + ` ${index + 1}`,
		city: cities[(index * 3) % cities.length],
		balance: ((index * 7919) % 5000) - 500,
		active: index % 3 !== 0
	}));
	const criteria = {
		q: searchCriterion<Account>({
			label: 'Search',
			value: [(account) => account.name, (account) => account.city]
		}),
		active: booleanCriterion<Account>({ label: 'Active only', value: (account) => account.active }),
		city: selectCriterion<Account, string>({
			label: 'City',
			value: (account) => account.city,
			options: cityOptions
		}),
		cities: selectCriterion<Account, string>({
			label: 'Cities',
			value: (account) => account.city,
			multiple: true,
			options: cityOptions
		}),
		balance: rangeCriterion<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const sorts = {
		name: sortBy<Account>({ label: 'Name', value: (account) => account.name }),
		balance: sortBy<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const keyOf = (account: Account) => account.id;
	const source = localSource(() => accounts);
	const standard = createCollection({ key: keyOf, source, criteria, sort: sorts });
</script>

<div class="frame">
	<FilterBar collection={standard} aria-label="Filter accounts" />
	{@render list(standard.result.entries)}
</div>

{#snippet list(entries: readonly { item: Account }[])}<ul>
		{#each entries as { item: account } (account.id)}
			<li>{account.name}, {account.city}, {account.balance}</li>
		{/each}
	</ul>{/snippet}
```

### Subset, order and debounce

```svelte
<script module lang="ts">
	import { FilterBar } from '@tosic/uikit-svelte/filter-bar';
	import {
		createCollection,
		localSource,
		searchCriterion,
		booleanCriterion,
		selectCriterion,
		rangeCriterion,
		sortBy
	} from '@tosic/uikit-svelte/collection';

	type Account = { id: number; name: string; city: string; balance: number; active: boolean };
</script>

<script lang="ts">
	const cities = ['Stockholm', 'Malmo', 'Gothenburg', 'Uppsala'];
	const cityOptions = cities.map((city) => ({ value: city, label: city }));
	const accounts: Account[] = Array.from({ length: 16 }, (_, index) => ({
		id: index + 1,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel'][index % 4] + ` ${index + 1}`,
		city: cities[(index * 3) % cities.length],
		balance: ((index * 7919) % 5000) - 500,
		active: index % 3 !== 0
	}));
	const criteria = {
		q: searchCriterion<Account>({
			label: 'Search',
			value: [(account) => account.name, (account) => account.city]
		}),
		active: booleanCriterion<Account>({ label: 'Active only', value: (account) => account.active }),
		city: selectCriterion<Account, string>({
			label: 'City',
			value: (account) => account.city,
			options: cityOptions
		}),
		cities: selectCriterion<Account, string>({
			label: 'Cities',
			value: (account) => account.city,
			multiple: true,
			options: cityOptions
		}),
		balance: rangeCriterion<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const sorts = {
		name: sortBy<Account>({ label: 'Name', value: (account) => account.name }),
		balance: sortBy<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const keyOf = (account: Account) => account.id;
	const source = localSource(() => accounts);
	const subset = createCollection({ key: keyOf, source, criteria, sort: sorts });
</script>

<div class="frame">
	<FilterBar
		collection={subset}
		criteria={['balance', 'q', 'cities']}
		debounce={300}
		sort={false}
		aria-label="Filter by balance"
	/>
	{@render list(subset.result.entries)}
</div>

{#snippet list(entries: readonly { item: Account }[])}<ul>
		{#each entries as { item: account } (account.id)}
			<li>{account.name}, {account.city}, {account.balance}</li>
		{/each}
	</ul>{/snippet}
```

### Custom criterion

```svelte
<script module lang="ts">
	import { FilterBar } from '@tosic/uikit-svelte/filter-bar';
	import {
		createCollection,
		localSource,
		searchCriterion,
		booleanCriterion,
		selectCriterion,
		rangeCriterion,
		customCriterion
	} from '@tosic/uikit-svelte/collection';

	type Account = { id: number; name: string; city: string; balance: number; active: boolean };
</script>

<script lang="ts">
	const cities = ['Stockholm', 'Malmo', 'Gothenburg', 'Uppsala'];
	const cityOptions = cities.map((city) => ({ value: city, label: city }));
	const accounts: Account[] = Array.from({ length: 16 }, (_, index) => ({
		id: index + 1,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel'][index % 4] + ` ${index + 1}`,
		city: cities[(index * 3) % cities.length],
		balance: ((index * 7919) % 5000) - 500,
		active: index % 3 !== 0
	}));
	const criteria = {
		q: searchCriterion<Account>({
			label: 'Search',
			value: [(account) => account.name, (account) => account.city]
		}),
		active: booleanCriterion<Account>({ label: 'Active only', value: (account) => account.active }),
		city: selectCriterion<Account, string>({
			label: 'City',
			value: (account) => account.city,
			options: cityOptions
		}),
		cities: selectCriterion<Account, string>({
			label: 'Cities',
			value: (account) => account.city,
			multiple: true,
			options: cityOptions
		}),
		balance: rangeCriterion<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const keyOf = (account: Account) => account.id;
	const source = localSource(() => accounts);
	const custom = createCollection({
		key: keyOf,
		source,
		criteria: {
			...criteria,
			floor: customCriterion<Account, number>({
				label: 'Balance floor',
				defaultValue: -500,
				match: (account, floor) => account.balance >= floor
			})
		}
	});
</script>

<div class="frame">
	<FilterBar
		collection={custom}
		criteria={['q', 'floor']}
		labels={{ value: (label, _text, { value }) => `${label}: at least ${value}` }}
		aria-label="Filter with a floor"
	>
		{#snippet criterion({ definition, value, set })}
			<label>
				{definition.label}
				<input
					type="range"
					min="-500"
					max="4500"
					step="500"
					value={value as number}
					oninput={(event) => set(Number(event.currentTarget.value))}
				/>
			</label>
		{/snippet}
	</FilterBar>
	{@render list(custom.result.entries)}
</div>

{#snippet list(entries: readonly { item: Account }[])}<ul>
		{#each entries as { item: account } (account.id)}
			<li>{account.name}, {account.city}, {account.balance}</li>
		{/each}
	</ul>{/snippet}
```

### Actions and labels

```svelte
<script module lang="ts">
	import { FilterBar } from '@tosic/uikit-svelte/filter-bar';
	import {
		createCollection,
		localSource,
		searchCriterion,
		booleanCriterion,
		selectCriterion,
		rangeCriterion,
		sortBy
	} from '@tosic/uikit-svelte/collection';

	type Account = { id: number; name: string; city: string; balance: number; active: boolean };
</script>

<script lang="ts">
	const cities = ['Stockholm', 'Malmo', 'Gothenburg', 'Uppsala'];
	const cityOptions = cities.map((city) => ({ value: city, label: city }));
	const accounts: Account[] = Array.from({ length: 16 }, (_, index) => ({
		id: index + 1,
		name: ['Operating', 'Payroll', 'Reserve', 'Travel'][index % 4] + ` ${index + 1}`,
		city: cities[(index * 3) % cities.length],
		balance: ((index * 7919) % 5000) - 500,
		active: index % 3 !== 0
	}));
	const criteria = {
		q: searchCriterion<Account>({
			label: 'Search',
			value: [(account) => account.name, (account) => account.city]
		}),
		active: booleanCriterion<Account>({ label: 'Active only', value: (account) => account.active }),
		city: selectCriterion<Account, string>({
			label: 'City',
			value: (account) => account.city,
			options: cityOptions
		}),
		cities: selectCriterion<Account, string>({
			label: 'Cities',
			value: (account) => account.city,
			multiple: true,
			options: cityOptions
		}),
		balance: rangeCriterion<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const sorts = {
		name: sortBy<Account>({ label: 'Name', value: (account) => account.name }),
		balance: sortBy<Account>({ label: 'Balance', value: (account) => account.balance })
	};
	const keyOf = (account: Account) => account.id;
	const source = localSource(() => accounts);
	const relabelled = createCollection({ key: keyOf, source, criteria, sort: sorts });
</script>

<div class="frame">
	<FilterBar
		collection={relabelled}
		criteria={['q', 'city', 'balance']}
		aria-label="Filter accounts by city"
		labels={{
			any: 'All',
			clear: (label) => `Remove ${label} filter`,
			reset: 'Clear filters',
			sort: 'Order by',
			sortDefault: 'Original order',
			sortOption: (label, direction) => `${label}, ${direction === 'ascending' ? 'up' : 'down'}`,
			results: (total) => `${total} accounts`
		}}
	>
		{#snippet actions()}
			<button type="button" onclick={() => (relabelled.query.criteria.balance = { max: 0 })}>
				Overdrawn
			</button>
		{/snippet}
	</FilterBar>
	{@render list(relabelled.result.entries)}
</div>

{#snippet list(entries: readonly { item: Account }[])}<ul>
		{#each entries as { item: account } (account.id)}
			<li>{account.name}, {account.city}, {account.balance}</li>
		{/each}
	</ul>{/snippet}
```
