import type {
	ActiveCriterion,
	CollectionKey,
	CollectionQuery,
	CollectionResult,
	CriteriaValues,
	CriterionDefinitions,
	CriterionValue,
	SortDefinitions
} from '@tosic/uikit-core/collection';
import {
	activeCriteria,
	assertKnownSorts,
	assertPage,
	assertPageSize,
	CollectionError,
	queryLocal
} from '@tosic/uikit-core/collection';
import type { ReorderIntent } from '../attachments/sortable/types.js';
import { AsyncRunner, queryKey } from './loader.svelte.js';
import { OrderOverlay } from './order.svelte.js';
import { CollectionQueryState } from './query.svelte.js';
import type {
	Collection,
	CollectionCause,
	CollectionLoader,
	CollectionModelSnapshot,
	CollectionOptions,
	CollectionStatus,
	ExternalPage,
	ExternalSource,
	LocalSource
} from './types.js';

/** Criteria values whose ids are not narrowed, as the model stores them. */
type Values = Record<string, CriterionValue>;
/** A query whose criteria and sort ids are not narrowed, as the model stores it. */
type Query = CollectionQuery<Values, string>;
/** A snapshot whose criteria and sort ids are not narrowed, with every part optional. */
type Snapshot = Partial<CollectionModelSnapshot<Values, string>>;
/** A source whose query type is not narrowed. */
type Source<Item> = LocalSource<Item> | CollectionLoader<Item, Query> | ExternalSource<Item, Query>;
/** The query type a collection exposes. */
type TypedQuery<Criteria, Sorts> = CollectionQuery<CriteriaValues<Criteria>, keyof Sorts & string>;
/** The snapshot type a collection exposes. */
type TypedSnapshot<Criteria, Sorts> = CollectionModelSnapshot<
	CriteriaValues<Criteria>,
	keyof Sorts & string
>;

/**
 * Builds a whole query from the criteria defaults and a fallback page size, laying each snapshot
 * over the result in turn. Values are copied, so later changes to a snapshot do not reach it.
 */
function layQuery(defaults: Values, pageSize: number, snapshots: (Snapshot | undefined)[]): Query {
	return snapshots.reduce<Query>(
		(query, snapshot) => ({
			criteria: { ...query.criteria, ...$state.snapshot(snapshot?.criteria) },
			sort: $state.snapshot(snapshot?.sort) ?? query.sort,
			page: snapshot?.page ?? query.page,
			pageSize: snapshot?.pageSize === 'all' ? Infinity : (snapshot?.pageSize ?? query.pageSize)
		}),
		{ criteria: $state.snapshot(defaults), sort: [], page: 1, pageSize }
	);
}

/** The reactive collection behind {@link createCollection}. */
class CollectionModel<
	Item,
	Criteria extends CriterionDefinitions<Item>,
	Sorts extends SortDefinitions<Item>
> implements Collection<Item, Criteria, Sorts> {
	/** The criterion and sort definitions the collection was created with. */
	readonly definitions: { criteria: Criteria; sort: Sorts };

	readonly #key: (item: Item, index: number) => CollectionKey;
	readonly #defaults: Values;
	readonly #query: CollectionQueryState<Values, string>;
	readonly #overlay = new OrderOverlay();
	readonly #items: () => readonly Item[];
	readonly #runner: AsyncRunner<Item> | undefined;
	#orderKey: string | undefined;

	readonly #base = $derived.by(() =>
		this.#runner
			? this.#runner.result
			: queryLocal({
					items: this.#items(),
					key: this.#key,
					criteria: this.definitions.criteria,
					sorts: this.definitions.sort,
					query: this.#query
				})
	);
	readonly #result = $derived.by(() => this.#ordered(this.#base));
	readonly #active = $derived.by(() =>
		activeCriteria(this.definitions.criteria, $state.snapshot(this.#query.criteria))
	);
	readonly #canReorder = $derived.by(
		() => this.#query.sort.length === 0 && this.status !== 'loading' && this.status !== 'refreshing'
	);

	/**
	 * Sets up the query from the defaults, `initial` and an external source's initial page, and
	 * starts the runner for a loader or an external source.
	 * @param options - The options of {@link createCollection}.
	 */
	constructor(options: CollectionOptions<Item, Criteria, Sorts>) {
		const source = options.source as unknown as Source<Item>;
		const local = typeof source === 'object' && source.kind === 'local' ? source : undefined;
		const external = typeof source === 'object' && source.kind === 'external' ? source : undefined;
		const criteria = options.criteria ?? ({} as Criteria);

		this.definitions = { criteria, sort: options.sort ?? ({} as Sorts) };
		this.#key = options.key;
		this.#defaults = Object.fromEntries(
			Object.entries(criteria).map(([id, definition]) => [id, definition.defaultValue])
		);
		this.#query = new CollectionQueryState(
			layQuery(this.#defaults, options.pageSize ?? Infinity, [
				options.initial as Snapshot | undefined
			])
		);
		this.#items = local ? local.items : () => [];
		this.#runner = local
			? undefined
			: new AsyncRunner<Item>({
					source: source as Exclude<Source<Item>, LocalSource<Item>>,
					query: this.#query,
					key: this.#key,
					restore: (query) => this.#restore(query),
					onpage: () => this.#overlay.clear()
				});
	}

	/** The query. Assign to its `criteria`, `sort`, `page` and `pageSize` to change what is shown. */
	get query(): TypedQuery<Criteria, Sorts> {
		return this.#query as unknown as TypedQuery<Criteria, Sorts>;
	}

	/** The shown page, in the manual order while one applies. */
	get result(): CollectionResult<Item> {
		return this.#result;
	}

	/** Where loading stands. */
	get status(): CollectionStatus {
		return this.#runner?.status ?? 'ready';
	}

	/** The error of the last failed load. */
	get error(): unknown {
		return this.#runner?.error;
	}

	/** Whether the shown result answers the current query. */
	get settled(): boolean {
		return this.#runner?.settled ?? true;
	}

	/** What caused the latest load. */
	get cause(): CollectionCause | undefined {
		return this.#runner?.cause;
	}

	/** The criteria that currently narrow the collection, as plain values. */
	get active(): ActiveCriterion[] {
		return this.#active;
	}

	/** Whether a manual reorder may run: no sort applies and nothing is loading. */
	get canReorder(): boolean {
		return this.#canReorder;
	}

	/** Loads the current query again. A local source has nothing to load. */
	refresh(): void {
		this.#runner?.refresh();
	}

	/** Sets the given criteria, or all of them, back to their defaults. */
	reset(ids: (keyof Criteria & string)[] = Object.keys(this.definitions.criteria)): void {
		for (const id of ids) {
			this.#query.criteria[id] = $state.snapshot(this.#defaults[id]);
		}
	}

	/** Returns a plain, JSON-safe copy of the query. */
	snapshot(): TypedSnapshot<Criteria, Sorts> {
		const query = this.#query.snapshot();

		return {
			...query,
			pageSize: query.pageSize === Infinity ? 'all' : query.pageSize
		} as TypedSnapshot<Criteria, Sorts>;
	}

	/** Sets the query from a copy of the snapshot. Throws `invalid-page`, `invalid-page-size` or `unknown-sort` before changing anything. */
	restore(snapshot: TypedSnapshot<Criteria, Sorts>): void {
		this.#restore(snapshot as Snapshot);
	}

	/** Shows a page an external owner produced. Throws `unsupported-source` for other sources. */
	reconcile(page: ExternalPage<Item, TypedQuery<Criteria, Sorts>>): void {
		if (!this.#runner?.external) {
			throw new CollectionError(
				'unsupported-source',
				'Only a collection with an external source can reconcile a page.'
			);
		}

		this.#runner.reconcile(page as ExternalPage<Item, Query>);
	}

	/**
	 * Moves an item within the shown page at once and undoes the move when `apply` fails. Rejects
	 * with `reorder-unavailable` while `canReorder` is false.
	 */
	reorder(
		intent: ReorderIntent<CollectionKey>,
		apply: (intent: ReorderIntent<CollectionKey>) => void | Promise<void>
	): Promise<void> {
		const key = queryKey(this.#query.snapshot());

		if (!this.canReorder) {
			return Promise.reject(
				new CollectionError(
					'reorder-unavailable',
					'A collection can only be reordered while no sort applies and nothing is loading.'
				)
			);
		}

		if (key !== this.#orderKey) {
			this.#overlay.clear();
		}

		this.#overlay.apply(this.#base.entries);
		this.#orderKey = key;

		return this.#overlay.reorder(intent, apply);
	}

	/** Aborts the load in flight and stops reacting to query changes. */
	destroy(): void {
		this.#runner?.destroy();
	}

	#restore(snapshot: Snapshot): void {
		const next = layQuery(this.#defaults, this.#query.pageSize, [snapshot]);

		assertPage(next.page);
		assertPageSize(next.pageSize);
		assertKnownSorts(next.sort, this.definitions.sort);
		this.#query.criteria = next.criteria;
		this.#query.sort = next.sort;
		this.#query.pageSize = next.pageSize;
		this.#query.page = next.page;
	}

	#ordered(result: CollectionResult<Item>): CollectionResult<Item> {
		const entries = this.#overlay.apply(result.entries);

		if (queryKey(this.#query.snapshot()) !== this.#orderKey) {
			this.#orderKey = undefined;

			return result;
		}

		return { ...result, entries };
	}
}

/**
 * Creates a reactive model of a filtered, sorted and paged collection. Its `query` is plain state,
 * so controls can `bind:` to it, and `result` always shows the page for the current query.
 *
 * A local source (`localSource`) filters, sorts and pages in memory with no effects, so it works
 * anywhere, including module scope and the server. A loader or an external source starts one
 * effect, so create such a collection in a component script or inside `$effect.root`; on the
 * server a loader stays `idle` and an external source shows its initial page.
 *
 * @example
 * ```ts
 * const accounts = createCollection({
 * 	key: (account) => account.id,
 * 	source: localSource(() => data.accounts),
 * 	criteria: { q: searchCriterion({ label: 'Search', value: (account) => account.name }) },
 * 	sort: { balance: sortBy({ label: 'Balance', value: (account) => account.balance }) },
 * 	pageSize: 20
 * });
 * ```
 */
export function createCollection<
	Item,
	Criteria extends CriterionDefinitions<Item> = {},
	Sorts extends SortDefinitions<Item> = {}
>(options: CollectionOptions<Item, Criteria, Sorts>): Collection<Item, Criteria, Sorts> {
	return new CollectionModel(options);
}
