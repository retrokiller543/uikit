import type {
	CollectionKey,
	CollectionPage,
	CollectionQuery,
	CollectionResult,
	CriterionValue
} from '@tosic/uikit-core/collection';
import {
	clampPage,
	CollectionError,
	createEntries,
	pageCount,
	pageOffset,
	pageResult
} from '@tosic/uikit-core/collection';
import { untrack } from 'svelte';
import type { CollectionQueryState } from './query.svelte.js';
import type {
	CollectionCause,
	CollectionLoader,
	CollectionStatus,
	ExternalPage,
	ExternalSource
} from './types.js';

/** What an {@link AsyncRunner} needs from the collection that owns it. */
export type AsyncRunnerOptions<Item> = {
	/** The loader or the external source to ask for pages. */
	source: CollectionLoader<Item, CollectionQuery> | ExternalSource<Item, CollectionQuery>;
	/** The collection's query state. The runner reads it and puts an out-of-range page back. */
	query: CollectionQueryState<Record<string, CriterionValue>, string>;
	/** Reads the unique key of an item. */
	key: (item: Item, index: number) => CollectionKey;
	/** Makes a reconciled page's query the collection's query. */
	restore: (query: CollectionQuery) => void;
	/** Called whenever a page is shown, so the collection can drop its manual order. */
	onpage: () => void;
};

/** A string that is equal for two queries exactly when they ask for the same page. */
export function queryKey(query: CollectionQuery): string {
	return JSON.stringify([query.criteria, query.sort, query.page, query.pageSize]);
}

/**
 * Checks a page a loader or an owner returned and returns its number of pages. Throws
 * `CollectionError` `invalid-response` when the items are not an array, the total is not a
 * non-negative integer, or there are more items than the page size.
 */
export function checkResponse(page: unknown, pageSize: number): number {
	const candidate = page as Partial<CollectionPage<unknown>> | null | undefined;

	if (!Array.isArray(candidate?.items)) {
		throw new CollectionError('invalid-response', 'A page must have an array of items.');
	}

	if (candidate.items.length > pageSize) {
		throw new CollectionError(
			'invalid-response',
			`A page has ${candidate.items.length} items, more than the page size ${pageSize}.`
		);
	}

	return pageCount(candidate.total as number, pageSize);
}

/** The first difference between two queries as a cause, or `undefined` when they are equal. */
function causeOf(
	previous: CollectionQuery | undefined,
	next: CollectionQuery
): CollectionCause | undefined {
	const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

	if (previous === undefined) {
		return 'initialize';
	}

	if (!same(previous.criteria, next.criteria)) {
		return 'criteria';
	}

	if (!same(previous.sort, next.sort)) {
		return 'sort';
	}

	if (previous.pageSize !== next.pageSize) {
		return 'page-size';
	}

	return previous.page === next.page ? undefined : 'page';
}

/**
 * Runs a loader or an external source for a collection. One pre-effect reads the whole query, so
 * the page reset is read on every change, and asks for a page whenever the query differs from the
 * last one asked for. A newer request aborts the older one, and a result that is aborted or no
 * longer answers the query never changes state. Create it in a component script or `$effect.root`.
 */
export class AsyncRunner<Item> {
	#result = $state.raw<CollectionResult<Item>>() as CollectionResult<Item>;
	#status = $state<CollectionStatus>('idle');
	#error = $state.raw<unknown>(undefined);
	#cause = $state<CollectionCause | undefined>(undefined);
	#settledKey = $state<string | undefined>(undefined);
	#requested: CollectionQuery | undefined;
	#committed: CollectionQuery | undefined;
	#controller: AbortController | undefined;
	#revision = 0;
	#destroyed = false;
	readonly #options: AsyncRunnerOptions<Item>;

	/**
	 * Shows an external source's initial page, then starts asking for pages as the query changes.
	 * @param options - The source, the query state and the collection's callbacks.
	 */
	constructor(options: AsyncRunnerOptions<Item>) {
		const source = options.source;

		this.#options = options;
		this.#result = pageResult([], 0, 1, options.query.pageSize);

		if (typeof source !== 'function') {
			this.#requested = options.query.snapshot();
			this.reconcile(source.initial);
		}

		$effect.pre(() => {
			const query = options.query.snapshot();

			untrack(() => this.#request(query, causeOf(this.#requested, query)));
		});
		$effect(() => () => this.destroy());
	}

	/** Whether the source is external, so `reconcile` applies. */
	get external(): boolean {
		return typeof this.#options.source !== 'function';
	}

	/** The shown page. */
	get result(): CollectionResult<Item> {
		return this.#result;
	}

	/** Where loading stands. */
	get status(): CollectionStatus {
		return this.#status;
	}

	/** The error of the last failed load while the status is `error`. */
	get error(): unknown {
		return this.#error;
	}

	/** What caused the latest load. */
	get cause(): CollectionCause | undefined {
		return this.#cause;
	}

	/** Whether the shown page answers the current query. */
	get settled(): boolean {
		return this.#settledKey === this.#currentKey();
	}

	/** Asks for the current query again, as `refreshing` when a result has settled. */
	refresh(): void {
		untrack(() => this.#request(this.#options.query.snapshot(), 'refresh'));
	}

	/**
	 * Shows a page an external owner produced, unless its revision is older than the latest intent or
	 * it answers it after the query has changed again. A page without a revision is always taken. A
	 * calling effect depends on the properties of `page` and the rows in `items`, not on fields
	 * inside a row or its `query`, and on nothing the collection reads.
	 */
	reconcile(page: ExternalPage<Item, CollectionQuery>): void {
		const { revision, ...given } = (page ?? {}) as Partial<ExternalPage<Item, CollectionQuery>>;

		if (Array.isArray(given.items)) {
			given.items = [...given.items];
		}

		if (this.#superseded(revision)) {
			return;
		}

		if (!page?.query) {
			this.#fail(new CollectionError('invalid-response', 'A page must be an object with a query.'));

			return;
		}

		this.#revision = revision ?? this.#revision;

		try {
			untrack(() => {
				this.#options.restore(given.query as CollectionQuery);
				this.#requested = this.#options.query.snapshot();
				this.#receive(given as CollectionPage<Item>, this.#requested);
			});
		} catch (error) {
			this.#fail(error);
		}
	}

	/** Aborts the request in flight and ignores later query changes. */
	destroy(): void {
		this.#destroyed = true;
		this.#controller?.abort();
	}

	#currentKey(): string {
		return queryKey(this.#options.query.snapshot());
	}

	#superseded(revision: number | undefined): boolean {
		if (revision === undefined) {
			return false;
		}

		return (
			revision < this.#revision ||
			(revision === this.#revision &&
				!this.#destroyed &&
				untrack(() => this.#currentKey()) !== queryKey(this.#requested as CollectionQuery))
		);
	}

	#request(query: CollectionQuery, cause: CollectionCause | undefined): void {
		const source = this.#options.source;

		if (this.#destroyed || cause === undefined) {
			return;
		}

		this.#status = cause === 'refresh' && this.settled ? 'refreshing' : 'loading';
		this.#cause = cause;
		this.#error = undefined;
		this.#requested = query;

		if (typeof source === 'function') {
			void this.#load(source, query, cause);
		} else {
			void this.#emit(source, query, cause);
		}
	}

	async #load(
		loader: CollectionLoader<Item, CollectionQuery>,
		query: CollectionQuery,
		cause: CollectionCause
	): Promise<void> {
		const controller = new AbortController();
		const current = () => !controller.signal.aborted && queryKey(query) === this.#currentKey();

		const previous = this.#controller;

		this.#controller = controller;
		previous?.abort();

		if (controller.signal.aborted) {
			return;
		}

		try {
			const page = await loader($state.snapshot(query), controller.signal, cause);

			if (current()) {
				this.#receive(page, query);
			}
		} catch (error) {
			if (current()) {
				this.#fail(error);
			}
		}
	}

	async #emit(
		source: ExternalSource<Item, CollectionQuery>,
		query: CollectionQuery,
		cause: CollectionCause
	): Promise<void> {
		const revision = this.#revision + 1;
		const intent = {
			query: $state.snapshot(query),
			previous: $state.snapshot(this.#committed),
			cause,
			revision
		};

		this.#revision = revision;

		try {
			await source.onquery(intent);
		} catch (error) {
			if (revision === this.#revision && !this.#destroyed) {
				this.#fail(error);
			}
		}
	}

	/**
	 * Shows a page, or turns to the last page when the query's page is past it, which makes the
	 * pre-effect ask for that one. Until a page was shown, the result then already has the total, so
	 * a pager on the server is right. After `destroy` nothing asks again, so the page shows as it is.
	 */
	#receive(page: CollectionPage<Item>, query: CollectionQuery): void {
		const pages = checkResponse(page, query.pageSize);

		if (query.page > pages && !this.#destroyed) {
			this.#status = 'loading';
			this.#error = undefined;
			this.#options.query.page = pages;

			if (!this.#committed) {
				this.#result = pageResult([], page.total, pages, query.pageSize);
			}

			return;
		}

		this.#apply(page, query, pages);
	}

	#apply(page: CollectionPage<Item>, query: CollectionQuery, pages: number): void {
		const shown = clampPage(query.page, pages);
		const offset = pageOffset(shown, query.pageSize);
		const entries = createEntries(page.items, this.#options.key, offset);

		this.#result = pageResult(entries, page.total, shown, query.pageSize);
		this.#status = 'ready';
		this.#error = undefined;
		this.#settledKey = queryKey(query);
		this.#committed = query;
		this.#options.onpage();
	}

	#fail(error: unknown): void {
		this.#status = 'error';
		this.#error = error;
	}
}
