import { CollectionError } from './errors.js';
import type { CollectionKey } from './types.js';

/** How many of a set of keys are selected: none of them, some of them, or all of them. */
export type SelectionState = 'none' | 'some' | 'all';

/** Returns a new set with the key added when `on` is true, and removed otherwise. The input is left alone. */
export function toggleKey(
	selected: ReadonlySet<CollectionKey>,
	key: CollectionKey,
	on: boolean
): Set<CollectionKey> {
	return setKeys(selected, [key], on);
}

/** Returns a new set with every key added when `on` is true, and removed otherwise. The input is left alone. */
export function setKeys(
	selected: ReadonlySet<CollectionKey>,
	keys: readonly CollectionKey[],
	on: boolean
): Set<CollectionKey> {
	const next = new Set(selected);

	for (const key of keys) {
		if (on) next.add(key);
		else next.delete(key);
	}

	return next;
}

/**
 * The keys from the anchor to the target, inclusive, in `ordered` order. When the anchor is not in
 * `ordered`, only the target is returned. Throws `invalid-key` when the target is not in `ordered`.
 */
export function rangeKeys(
	ordered: readonly CollectionKey[],
	anchor: CollectionKey,
	target: CollectionKey
): CollectionKey[] {
	const targetIndex = ordered.indexOf(target);
	const anchorIndex = ordered.indexOf(anchor);

	if (targetIndex === -1) {
		throw new CollectionError('invalid-key', `Key ${String(target)} is not in the collection.`);
	}

	if (anchorIndex === -1) {
		return [target];
	}

	const from = Math.min(anchorIndex, targetIndex);
	const to = Math.max(anchorIndex, targetIndex);

	return ordered.slice(from, to + 1);
}

/**
 * How many of the eligible keys are selected: `'none'` when none are, `'all'` when every one is, and
 * `'some'` otherwise. With no eligible keys the result is `'none'`.
 */
export function selectionState(
	selected: ReadonlySet<CollectionKey>,
	eligible: readonly CollectionKey[]
): SelectionState {
	let count = 0;

	for (const key of eligible) {
		if (selected.has(key)) count += 1;
	}

	if (count === 0) return 'none';

	return count === eligible.length ? 'all' : 'some';
}
