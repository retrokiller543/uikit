import type { Snippet } from 'svelte';
import { expect, test } from 'vitest';
import type { Collection } from '../../collection/types.js';
import type { DataViewItemContext, DataViewProps } from './types.js';

type Account = { id: string; name: string; balance: number };
type Props = DataViewProps<Account>;

const items: readonly Account[] = [{ id: 'everyday', name: 'Everyday', balance: 12480 }];
const key = (account: Account): string => account.id;
const item = (() => undefined) as unknown as Snippet<[Account, DataViewItemContext]>;
const listProps = { 'aria-label': 'Accounts' };
const collection = {} as Collection<Account, any, any>;

test('selection props belong to items mode and are unavailable with a collection', () => {
	const selected = new Set<string>();
	const owned = {
		items,
		key,
		item,
		listProps,
		selection: true,
		selected,
		selectable: (account) => (account.balance > 0 ? true : 'Empty'),
		onselectionchange: (next, change) => [next.size, change.reason]
	} satisfies Props;
	const flag = { collection, item, listProps, selection: true } satisfies Props;
	// @ts-expect-error A collection owns its selection.
	const bad: Props = { collection, item, listProps, selected };
	// @ts-expect-error A collection owns its selection.
	const badSelectable: Props = { collection, item, listProps, selectable: () => true };
	// @ts-expect-error A collection owns its selection.
	const badChange: Props = { collection, item, listProps, onselectionchange: () => undefined };

	expect([owned, flag, bad, badSelectable, badChange]).toHaveLength(5);
});
