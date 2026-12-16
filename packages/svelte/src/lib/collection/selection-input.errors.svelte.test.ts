import { tick } from 'svelte';
import { afterEach, describe, expect, test } from 'vitest';
import type { CollectionKey } from '@tosic/uikit-core/collection';
import {
	accountCollection,
	cleanupCollections,
	fiveAccounts
} from '../test/collection-fixtures.svelte.js';
import { pageSelectionHandler, rowSelectionHandlers } from './selection-input.js';
import { localSource } from './sources.js';

afterEach(cleanupCollections);

/** A controlled selection that holds the given keys and whose `onchange` throws. */
function throwing(...held: CollectionKey[]) {
	const failure = new Error('rejected by the app');
	const collection = accountCollection(
		localSource(() => fiveAccounts),
		{
			pageSize: 5,
			selection: {
				value: () => new Set(held),
				onchange: () => {
					throw failure;
				}
			}
		}
	);

	return { failure, selection: collection.selection! };
}

/** A checkbox the browser has just flipped to `checked`. */
function flipped(checked: boolean, indeterminate = false): HTMLInputElement {
	const input = document.createElement('input');

	input.type = 'checkbox';
	input.checked = checked;
	input.indeterminate = indeterminate;

	return input;
}

const eventOn = (input: HTMLInputElement) => ({ currentTarget: input }) as unknown as Event;

describe('an app whose onchange throws', () => {
	test('a row checkbox shows the selection again and the error reaches the app', async () => {
		const { failure, selection } = throwing();
		const input = flipped(true);
		const { onchange } = rowSelectionHandlers(selection, 2);

		expect(() => onchange(eventOn(input))).toThrow(failure);
		await tick();

		expect(input.checked).toBe(false);
	});

	test.each([
		['none', [], false, false],
		['some', [1], false, true]
	] as const)(
		'select-all shows the page state again from %s and the error reaches the app',
		async (_state, held, checked, indeterminate) => {
			const { failure, selection } = throwing(...held);
			const input = flipped(true);

			expect(() => pageSelectionHandler(selection)(eventOn(input))).toThrow(failure);
			await tick();

			expect(input.checked).toBe(checked);
			expect(input.indeterminate).toBe(indeterminate);
		}
	);
});
