import type { Snippet } from 'svelte';
import { expect, test } from 'vitest';
import type { Collection } from '../../collection/types.js';
import type { TableCellContext, TableColumn, TableProps } from './types.js';

type Account = { id: string; name: string; balance: number };
type Id = 'name' | 'balance';
type Props = TableProps<Account, Id>;

const columns: readonly TableColumn<Account, Id>[] = [
	{ id: 'name', header: 'Account', value: (account) => account.name },
	{ id: 'balance', header: 'Balance', value: (account) => account.balance, align: 'end' }
];
const items: readonly Account[] = [{ id: 'everyday', name: 'Everyday', balance: 12480 }];
const key = (account: Account): string => account.id;
const snippet = (() => undefined) as unknown as Snippet;
const cell = (() => undefined) as unknown as Snippet<
	[Account, TableColumn<Account, Id>, TableCellContext]
>;
const collection = {} as Collection<Account, any, any>;

test('selection props belong to items mode and are unavailable with a collection', () => {
	const selected = new Set<string>();
	const owned = {
		items,
		key,
		columns,
		caption: 'A',
		selection: true,
		selected,
		selectable: (account) => (account.balance > 0 ? true : 'Empty'),
		onselectionchange: (next, change) => [next.size, change.reason]
	} satisfies Props;
	const flag = { collection, columns, caption: 'A', selection: true } satisfies Props;
	// @ts-expect-error A collection owns its selection.
	const bad: Props = { collection, columns, caption: 'A', selected };
	// @ts-expect-error A collection owns its selection.
	const badSelectable: Props = { collection, columns, caption: 'A', selectable: () => true };
	// @ts-expect-error A collection owns its selection.
	const badChange: Props = {
		collection,
		columns,
		caption: 'A',
		onselectionchange: () => undefined
	};

	expect([owned, flag, bad, badSelectable, badChange]).toHaveLength(5);
});

test('typed data, templates and the three ways to name a table', () => {
	const named = {
		items,
		key,
		columns,
		caption: 'Accounts',
		density: 'compact',
		cell,
		rowAttributes: (account) => ({ 'data-account': account.id }),
		cellAttributes: (account, column) => ({ 'data-cell': `${account.id}-${column.id}` })
	} satisfies Props;
	const labelled = { collection, columns, 'aria-label': 'Accounts' } satisfies Props;
	const referenced = { items, key, columns, 'aria-labelledby': 'title' } satisfies Props;

	// @ts-expect-error A table needs a name.
	const unnamed: Props = {
		items,
		key,
		columns
	};
	// @ts-expect-error A caption and an aria-label name it twice.
	const twice: Props = {
		items,
		key,
		columns,
		caption: 'A',
		'aria-label': 'A'
	};
	// @ts-expect-error An aria-label and an aria-labelledby name it twice.
	const both: Props = {
		items,
		key,
		columns,
		'aria-label': 'A',
		'aria-labelledby': 'b'
	};
	// @ts-expect-error Items need a key.
	const keyless: Props = { items, columns, caption: 'A' };
	// @ts-expect-error A collection and items are exclusive.
	const exclusive: Props = {
		collection,
		items,
		columns,
		caption: 'A'
	};
	// @ts-expect-error A collection owns the keys.
	const owned: Props = {
		collection,
		key,
		columns,
		caption: 'A'
	};
	const composed: Props = {
		items,
		key,
		columns,
		caption: 'A',
		// @ts-expect-error The data owns the structure, so there are no children.
		children: snippet
	};

	expect([named, labelled, referenced]).toHaveLength(3);
	expect([unnamed, twice, both, keyless, exclusive, owned, composed]).toHaveLength(7);
});
