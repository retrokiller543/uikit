import type {
	CollectionQuery,
	CollectionSnapshot,
	CriterionValue,
	SortKey
} from '@tosic/uikit-core/collection';
import { assertPage, assertPageSize } from '@tosic/uikit-core/collection';

/** What a {@link CollectionQueryState} starts from. */
export type CollectionQueryInit<
	Values extends Record<string, CriterionValue>,
	SortId extends string
> = {
	/** The starting value of every criterion. */
	criteria: Values;
	/** The starting sort keys. */
	sort: SortKey<SortId>[];
	/**
	 * The starting one-based page.
	 * @default 1
	 */
	page?: number;
	/** The starting items per page, or `Infinity` for one page. */
	pageSize: number;
};

/**
 * The reactive query of a collection. `criteria` and `sort` are deep state, so assigning into
 * them is seen by readers. The page remembers the criteria and sort it was set under and reads 1
 * once they differ, so a change never shows the old page, not even for one read.
 */
export class CollectionQueryState<
	Values extends Record<string, CriterionValue>,
	SortId extends string
> implements CollectionQuery<Values, SortId> {
	/** The value of every criterion by id. Mutate it in place or replace it. */
	criteria: Values = $state() as Values;
	/** The sort keys, applied in order. */
	sort: SortKey<SortId>[] = $state() as SortKey<SortId>[];

	#pageSize = $state(1);
	#revision = $state(0);
	#page = 1;
	#key = '';

	/**
	 * Creates the state and validates the starting page and page size.
	 * @param init - The starting query.
	 */
	constructor(init: CollectionQueryInit<Values, SortId>) {
		const page = init.page ?? 1;

		assertPage(page);
		assertPageSize(init.pageSize);
		this.criteria = init.criteria;
		this.sort = init.sort;
		this.#pageSize = init.pageSize;
		this.#page = page;
		this.#key = this.#currentKey();
	}

	/** The one-based page. It reads 1 after the criteria or the sort changed since it was set. */
	get page(): number {
		const key = this.#currentKey();

		void this.#revision;

		if (key !== this.#key) {
			this.#key = key;
			this.#page = 1;
		}

		return this.#page;
	}

	set page(page: number) {
		assertPage(page);
		this.#key = this.#currentKey();
		this.#page = page;
		this.#revision += 1;
	}

	/** The items per page, or `Infinity` for one page. Setting it puts the page back to 1. */
	get pageSize(): number {
		return this.#pageSize;
	}

	set pageSize(pageSize: number) {
		assertPageSize(pageSize);
		this.#pageSize = pageSize;
		this.#key = this.#currentKey();
		this.#page = 1;
		this.#revision += 1;
	}

	/** Returns a plain copy of the query that later changes do not affect. */
	snapshot(): CollectionSnapshot<Values, SortId> {
		return {
			criteria: $state.snapshot(this.criteria) as Values,
			sort: $state.snapshot(this.sort) as SortKey<SortId>[],
			page: this.page,
			pageSize: this.#pageSize
		};
	}

	#currentKey(): string {
		return JSON.stringify([$state.snapshot(this.criteria), $state.snapshot(this.sort)]);
	}
}
