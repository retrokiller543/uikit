// Test-only: shared accounts, definitions and harness for the collection model's tests and hosts.
// Excluded from the published files in package.json.
import type {
	CollectionErrorCode,
	CollectionKey,
	CollectionPage,
	CollectionQuery,
	CollectionResult,
	CriteriaValues
} from '@tosic/uikit-core/collection';
import {
	booleanCriterion,
	rangeCriterion,
	searchCriterion,
	selectCriterion,
	sortBy
} from '@tosic/uikit-core/collection';
import { flushSync } from 'svelte';
import type { ReorderIntent } from '../attachments/sortable/types.js';
import { createCollection } from '../collection/collection.svelte.js';
import { externalSource } from '../collection/sources.js';
import { deferred, type Deferred } from './deferred.js';
import type {
	Collection,
	CollectionCause,
	CollectionIntent,
	CollectionOptions,
	CollectionSource,
	ExternalPage
} from '../collection/types.js';

/** A sample item with optional nested data. */
export type Account = {
	id: number;
	name: string;
	owner?: { city: string };
	balance: number;
	active: boolean;
};

/** Three accounts; the last has no owner. */
export const accounts: readonly Account[] = [
	{ id: 1, name: 'Household', owner: { city: 'Stockholm' }, balance: 800, active: true },
	{ id: 2, name: 'Travel', owner: { city: 'Malmo' }, balance: 300, active: false },
	{ id: 3, name: 'Savings', balance: 1200, active: true }
];

/** The first page of two accounts of the three, as a loader or an owner answers it. */
export const firstPage = { items: accounts.slice(0, 2), total: 3 };

/** The only page the search 'save' answers: the third account. */
export const savedPage = { items: [accounts[2]], total: 1 };

/** Turns the order 1, 2, 3 into 2, 3, 1. */
export const moveFirstToEnd: ReorderIntent<CollectionKey> = {
	activeId: 1,
	fromIndex: 0,
	toIndex: 2,
	afterId: 3
};

/** Moves the item with the id 2, from index 0, to the end of three. */
export const moveSecondToEnd: ReorderIntent<CollectionKey> = {
	activeId: 2,
	fromIndex: 0,
	toIndex: 2
};

/** Swaps the first two items. */
export const moveFirstDown: ReorderIntent<CollectionKey> = {
	activeId: 1,
	fromIndex: 0,
	toIndex: 1
};

/** Five accounts with ids 1 to 5, over three pages of two. */
export const fiveAccounts: readonly Account[] = [1, 2, 3, 4, 5].map((id) => ({
	id,
	name: `Account ${id}`,
	balance: id,
	active: true
}));

/** Accounts with the ids `first` and up, in order. */
export function manyAccounts(count: number, first = 0): Account[] {
	return Array.from({ length: count }, (_, index) => ({
		id: first + index,
		name: `Account ${first + index}`,
		balance: index,
		active: true
	}));
}

/** Search, single select, boolean and range criteria over the accounts. */
export const accountCriteria = {
	q: searchCriterion<Account>({
		label: 'Search',
		value: [(account) => account.name, (account) => account.owner?.city]
	}),
	city: selectCriterion<Account, string>({
		label: 'City',
		value: (account) => account.owner?.city,
		options: [
			{ value: 'Stockholm', label: 'Stockholm' },
			{ value: 'Malmo', label: 'Malmo' }
		]
	}),
	active: booleanCriterion<Account>({ label: 'Active', value: (account) => account.active }),
	balance: rangeCriterion<Account>({ label: 'Balance', value: (account) => account.balance })
};

/** Sorts by balance and by name. */
export const accountSorts = {
	balance: sortBy<Account>({ label: 'Balance', value: (account) => account.balance }),
	name: sortBy<Account>({ label: 'Name', value: (account) => account.name })
};

/** The criterion definitions of an account collection. */
type Criteria = typeof accountCriteria;
/** The sort definitions of an account collection. */
type Sorts = typeof accountSorts;
/** The query of an account collection. */
export type AccountQuery = CollectionQuery<CriteriaValues<Criteria>, keyof Sorts & string>;
/** A collection of accounts with the shared definitions. */
export type AccountCollection = Collection<Account, Criteria, Sorts>;

/** A whole account query, page 1 of 2 items with no sort, with the given parts replaced. */
export function accountQuery(overrides: Partial<AccountQuery> = {}): AccountQuery {
	return {
		criteria: { q: '', city: null, active: null, balance: {} },
		sort: [],
		page: 1,
		pageSize: 2,
		...overrides
	};
}

/** An account query that searches for the text, with the given parts replaced. */
export function searchQuery(text: string, overrides: Partial<AccountQuery> = {}): AccountQuery {
	return accountQuery({
		criteria: { ...accountQuery().criteria, q: text },
		...overrides
	});
}

let cleanups: (() => void)[] = [];

/**
 * Creates an account collection with the shared key and definitions and a page size of 2, inside
 * an effect root so a loader or external source starts, then flushes its first effects.
 */
export function accountCollection(
	source: CollectionSource<Account, AccountQuery>,
	options: Partial<CollectionOptions<Account, Criteria, Sorts>> = {}
): AccountCollection {
	let collection!: AccountCollection;

	cleanups.push(
		$effect.root(() => {
			collection = createCollection({
				key: (account) => account.id,
				source,
				criteria: accountCriteria,
				sort: accountSorts,
				pageSize: 2,
				...options
			});
		})
	);
	flushSync();

	return collection;
}

/** Creates an account collection over an external source with the given initial page. */
export function externalCollection(
	initial: ExternalPage<Account, AccountQuery>,
	onquery: (intent: CollectionIntent<AccountQuery>) => Promise<void> = intentLog().onquery
): AccountCollection {
	return accountCollection(externalSource({ initial, onquery }));
}

/** Destroys every effect root {@link accountCollection} created. Call it after each test. */
export function cleanupCollections(): void {
	cleanups.forEach((cleanup) => cleanup());
	cleanups = [];
}

/** The keys of the shown entries, in order. */
export function keysOf(collection: { result: CollectionResult<unknown> }): CollectionKey[] {
	return collection.result.entries.map((entry) => entry.key);
}

/** Runs a function and returns the code of the `CollectionError` it throws, if any. */
export function errorCodeOf(run: () => unknown): CollectionErrorCode | undefined {
	try {
		run();
	} catch (error) {
		return (error as { code?: CollectionErrorCode }).code;
	}

	return undefined;
}

/** A promise with its settle functions, so a test decides when it settles. */
export type Gate<Value> = Deferred<Value>;

/** Creates a {@link Gate}. */
export const gate = deferred;

/** Rejects a gate and returns once its handlers have run and effects have flushed. */
async function rejectGate<Value>(target: Gate<Value>, reason: unknown): Promise<void> {
	target.reject(reason);
	await target.promise.catch(() => undefined);
	flushSync();
}

/** One call a {@link gatedLoader} received. */
export type LoaderCall = {
	/** The query the loader was given. */
	query: AccountQuery;
	/** The signal the loader was given. */
	signal: AbortSignal;
	/** The cause the loader was given. */
	cause: CollectionCause;
	/** Settles the call's promise. */
	gate: Gate<CollectionPage<unknown>>;
};

/**
 * A loader whose calls wait until the test answers them. `answer` and `fail` settle a call and
 * return once the collection has handled the outcome and its effects have flushed.
 */
export function gatedLoader() {
	const calls: LoaderCall[] = [];

	return {
		calls,
		loader(query: AccountQuery, signal: AbortSignal, cause: CollectionCause) {
			const call = { query, signal, cause, gate: gate<CollectionPage<unknown>>() };

			calls.push(call);

			return call.gate.promise as Promise<CollectionPage<Account>>;
		},
		async answer(index: number, page: CollectionPage<unknown>): Promise<void> {
			calls[index].gate.resolve(page);
			await calls[index].gate.promise;
			flushSync();
		},
		fail(index: number, reason: unknown): Promise<void> {
			return rejectGate(calls[index].gate, reason);
		}
	};
}

/**
 * The intents an external source received, and the gate each `onquery` call waits on. `fail`
 * rejects a call and returns once the collection has handled it.
 */
export function intentLog() {
	const intents: CollectionIntent<AccountQuery>[] = [];
	const gates: Gate<void>[] = [];

	return {
		intents,
		gates,
		onquery(intent: CollectionIntent<AccountQuery>) {
			const call = gate<void>();

			intents.push(intent);
			gates.push(call);

			return call.promise;
		},
		fail(index: number, reason: unknown): Promise<void> {
			return rejectGate(gates[index], reason);
		}
	};
}
