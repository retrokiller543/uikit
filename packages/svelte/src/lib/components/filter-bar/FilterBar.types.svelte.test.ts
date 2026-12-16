import { expect, test } from 'vitest';
import {
	booleanCriterion,
	customCriterion,
	rangeCriterion,
	searchCriterion,
	selectCriterion
} from '@tosic/uikit-core/collection';
import { createCollection } from '../../collection/collection.svelte.js';
import type { Snippet } from 'svelte';
import type { FilterBarCriterionContext, FilterBarProps } from './types.js';

type Account = { id: string; name: string; city: string; balance: number; open: boolean };

const collection = createCollection({
	key: (account: Account) => account.id,
	source: { kind: 'local', items: () => [] },
	criteria: {
		q: searchCriterion<Account>({ label: 'Search', value: (a) => a.name }),
		city: selectCriterion<Account, string>({
			label: 'City',
			value: (a) => a.city,
			options: [{ value: 'a', label: 'A' }],
			multiple: true
		}),
		open: booleanCriterion<Account>({ label: 'Open', value: (a) => a.open }),
		balance: rangeCriterion<Account>({ label: 'Balance', value: (a) => a.balance }),
		tag: customCriterion<Account, string[]>({
			label: 'Tag',
			defaultValue: [],
			active: (v) => v.length > 0,
			match: () => true
		})
	}
});

const criterion = (() => undefined) as unknown;

/** Stands in for the component: infers the ids from the collection alone. */
function props<Id extends string>(value: FilterBarProps<Id>): FilterBarProps<Id> {
	return value;
}

test('criteria ids come from the collection and an accessible name is required', () => {
	const ok = props({ collection, 'aria-label': 'Filters', criteria: ['q', 'city'] });
	const labelled = props({ collection, 'aria-labelledby': 'heading' });
	const snippet = props({
		collection,
		'aria-label': 'Filters',
		criterion: criterion as Snippet<
			[FilterBarCriterionContext<'q' | 'city' | 'open' | 'balance' | 'tag'>]
		>
	});
	// @ts-expect-error A misspelled criterion id is an error.
	const unknown = props({ collection, 'aria-label': 'Filters', criteria: ['q', 'citty'] });
	// @ts-expect-error A bar needs an accessible name.
	const unnamed = props({ collection });
	// @ts-expect-error Not both names.
	const both = props({ collection, 'aria-label': 'A', 'aria-labelledby': 'b' });

	expect([ok, labelled, snippet, unknown, unnamed, both]).toHaveLength(6);
});
