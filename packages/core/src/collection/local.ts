import { matchesCriteria, type CriterionDefinitions } from './criteria.js';
import { createEntries } from './entries.js';
import {
	assertPage,
	assertPageSize,
	clampPage,
	pageCount,
	pageOffset,
	pageResult
} from './page.js';
import { sortEntries, type SortDefinitions } from './sort.js';
import type { CollectionKey, CollectionQuery, CollectionResult } from './types.js';

/** What an in-memory query needs: the items, how to key them, the definitions and the query. */
type LocalQueryInput<Item> = {
	items: readonly Item[];
	key: (item: Item, index: number) => CollectionKey;
	criteria: CriterionDefinitions<Item>;
	sorts: SortDefinitions<Item>;
	query: CollectionQuery;
};

/** Filters, sorts and pages items in memory. */
export function queryLocal<Item>(input: LocalQueryInput<Item>): CollectionResult<Item> {
	assertPage(input.query.page);
	assertPageSize(input.query.pageSize);

	return runLocal(input);
}

/** Runs the pipeline for a query that is already valid. */
function runLocal<Item>(input: LocalQueryInput<Item>): CollectionResult<Item> {
	const { query } = input;
	const entries = createEntries(input.items, input.key);
	const matching = entries.filter((entry) =>
		matchesCriteria(entry.item, input.criteria, query.criteria)
	);
	const sorted = sortEntries(matching, input.sorts, query.sort);
	const pages = pageCount(sorted.length, query.pageSize);
	const page = clampPage(query.page, pages);
	const offset = pageOffset(page, query.pageSize);
	const shown = sorted.slice(offset, offset + query.pageSize);

	return pageResult(shown, sorted.length, page, query.pageSize);
}
