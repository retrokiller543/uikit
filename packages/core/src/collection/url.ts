import { activeCriteria, type CriterionDefinitions } from './criteria.js';
import { CollectionError } from './errors.js';
import { assertPage, assertPageSize } from './page.js';
import { assertKnownSorts, hasSort, type SortDefinitions } from './sort.js';
import type { CollectionQuery, CollectionSnapshot, CriterionValue, SortKey } from './types.js';

/** What the URL codec needs to know about a collection. */
export type SearchParamsOptions = {
	/** The criterion definitions by id. */
	criteria: CriterionDefinitions<any>;
	/** The sort definitions by id, used to drop unknown sort ids when reading. */
	sorts: SortDefinitions<any>;
	/** The default page size, which is left out of the URL. */
	pageSize?: number;
	/** A prefix for every parameter name, so several collections can share one URL. */
	prefix?: string;
};

/** Parameter names the codec writes itself, so no criterion may use them. */
const reservedIds = ['sort', 'page', 'size'];

/** Writes a query as URL search parameters, leaving out defaults. */
export function toSearchParams(
	query: CollectionQuery,
	options: SearchParamsOptions
): URLSearchParams {
	const prefix = options.prefix ?? '';
	const params = new URLSearchParams();

	assertNoReservedIds(options.criteria);
	assertPage(query.page);
	assertPageSize(query.pageSize);
	assertKnownSorts(query.sort, options.sorts);

	for (const active of activeCriteria(options.criteria, query.criteria)) {
		const encoded = options.criteria[active.id].encode?.(active.value) ?? [];

		for (const value of encoded) {
			params.append(prefix + active.id, value);
		}
	}

	if (query.sort.length > 0) {
		params.set(prefix + 'sort', query.sort.map(formatSortKey).join(','));
	}

	if (query.page !== 1) {
		params.set(prefix + 'page', String(query.page));
	}

	if (query.pageSize !== options.pageSize) {
		params.set(prefix + 'size', query.pageSize === Infinity ? 'all' : String(query.pageSize));
	}

	return params;
}

/** Reads URL search parameters into a partial snapshot, ignoring malformed values. */
export function fromSearchParams(
	params: URLSearchParams,
	options: SearchParamsOptions
): Partial<CollectionSnapshot> {
	const prefix = options.prefix ?? '';
	const snapshot: Partial<CollectionSnapshot> = {};
	const criteria = readCriteria(params, options.criteria, prefix);
	const sort = readSort(params.get(prefix + 'sort'), options.sorts);
	const page = readPositiveInteger(params.get(prefix + 'page'));
	const pageSize = readPageSize(params.get(prefix + 'size'));

	assertNoReservedIds(options.criteria);

	if (Object.keys(criteria).length > 0) {
		snapshot.criteria = criteria;
	}

	if (sort.length > 0) {
		snapshot.sort = sort;
	}

	if (page !== undefined) {
		snapshot.page = page;
	}

	if (pageSize !== undefined) {
		snapshot.pageSize = pageSize;
	}

	return snapshot;
}

/** Throws `CollectionError` `reserved-criterion` when a criterion id is one the codec writes itself. */
function assertNoReservedIds(definitions: CriterionDefinitions<any>): void {
	for (const id of Object.keys(definitions)) {
		if (reservedIds.includes(id)) {
			throw new CollectionError('reserved-criterion', `Criterion "${id}" is reserved for the URL.`);
		}
	}
}

/** Formats one sort key as `id`, or `-id` when descending, escaping `%` and `,` in the id and a leading `-`. */
function formatSortKey(key: SortKey): string {
	const id = key.id.replace(/[%,]/g, encodeURIComponent).replace(/^-/, '%2D');

	return key.direction === 'descending' ? '-' + id : id;
}

/** Decodes every criterion that has a decoder, leaving out the ones whose values are invalid. */
function readCriteria(
	params: URLSearchParams,
	definitions: CriterionDefinitions<any>,
	prefix: string
): Record<string, CriterionValue> {
	const criteria: Record<string, CriterionValue> = {};

	for (const id of Object.keys(definitions)) {
		const value = definitions[id].decode?.(params.getAll(prefix + id));

		if (value !== undefined) {
			Object.defineProperty(criteria, id, {
				value,
				enumerable: true,
				writable: true,
				configurable: true
			});
		}
	}

	return criteria;
}

/** Parses `id,-id` into sort keys, dropping ids that no sort definition has. */
function readSort(text: string | null, sorts: SortDefinitions<any>): SortKey[] {
	if (text === null) {
		return [];
	}

	return text.split(',').flatMap((part): SortKey[] => {
		const descending = part.startsWith('-');
		const id = unescapeSortId(descending ? part.slice(1) : part);

		if (id === undefined || !hasSort(sorts, id)) {
			return [];
		}

		return [{ id, direction: descending ? 'descending' : 'ascending' }];
	});
}

/** Reverses the escaping of a sort id, or returns `undefined` when it is malformed. */
function unescapeSortId(text: string): string | undefined {
	try {
		return decodeURIComponent(text);
	} catch {
		return undefined;
	}
}

/** Parses a page size: `all` is one page of every item, anything else must be a positive safe integer. */
function readPageSize(text: string | null): number | undefined {
	if (text === 'all') {
		return Infinity;
	}

	return readPositiveInteger(text);
}

/** Parses a positive integer, or returns `undefined` for anything else. */
function readPositiveInteger(text: string | null): number | undefined {
	const value = Number(text);

	if (text === null || !/^[1-9]\d*$/.test(text)) {
		return undefined;
	}

	return Number.isSafeInteger(value) ? value : undefined;
}
