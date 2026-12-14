import { describe, expect, test } from 'vitest';
import { createApi } from './api.ts';
import {
	documentStory,
	referenceNote,
	referencePage,
	REFERENCE_ENTRIES,
	splitOwned
} from './reference.ts';
import { memoryHost } from './test-host.ts';

const ROOT = '@tosic/uikit-svelte';
const homes: Record<string, string> = {
	createCollection: `${ROOT}/collection`,
	Pagination: `${ROOT}/pagination`
};

describe('splitOwned', () => {
	test('moves the exports of an owning entry out of the page', () => {
		const names = ['Pagination', 'createCollection', 'Private'];

		const { kept, owned } = splitOwned(names, (name) => homes[name], [`${ROOT}/collection`]);

		expect(kept).toEqual(['Pagination', 'Private']);
		expect(owned).toEqual(['createCollection']);
	});

	test('owns only the collection entry by default', () => {
		expect(REFERENCE_ENTRIES).toEqual([`${ROOT}/collection`]);
		expect(splitOwned(['createCollection'], (name) => homes[name]).owned).toEqual([
			'createCollection'
		]);
	});
});

describe('referencePage', () => {
	test('names the page after the last path segment, the root entry index', () => {
		expect(referencePage(`${ROOT}/collection`, ROOT)).toBe('reference/collection.md');
		expect(referencePage(ROOT, ROOT)).toBe('reference/index.md');
	});
});

describe('referenceNote', () => {
	test('links to the reference page relative to the story page', () => {
		const note = referenceNote('components/Pagination.md', [`${ROOT}/collection`], ROOT);

		expect(note).toBe(
			`The exports of [\`${ROOT}/collection\`](../reference/collection.md) are documented on their own reference page.`
		);
	});
});

describe('documentStory', () => {
	const files = {
		'/virtual/collection.ts': `/** A collection. */
export type Collection = { size: number };
/** Makes a collection. */
export function createCollection(): Collection {
	return { size: 0 };
}`,
		'/virtual/collection-entry.ts': `export { createCollection } from './collection.ts';
export type { Collection } from './collection.ts';`,
		'/virtual/index.ts': `import type { Collection } from './collection.ts';
/** A widget. */
export type Widget = { size: number };
/** The props of a widget. */
export type WidgetProps = { collection: Collection; widget: Widget };`
	};
	const api = createApi({
		entries: [
			{ specifier: `${ROOT}/collection`, file: '/virtual/collection-entry.ts' },
			{ specifier: ROOT, file: '/virtual/index.ts' }
		],
		host: memoryHost(files),
		isOwn: (name) => name.startsWith('/virtual/')
	});
	const story = (values: string[], types: string[]) =>
		documentStory({
			api,
			imports: {
				values: values.map((name) => ({ specifier: ROOT, name })),
				types: types.map((name) => ({ specifier: ROOT, name }))
			},
			page: 'components/Widget.md',
			root: ROOT
		});
	const note = `The exports of [\`${ROOT}/collection\`](../reference/collection.md) are documented on their own reference page.`;

	test('leaves a function of the reference entry off the page and links to it', () => {
		const { docs, note: linked } = story(['createCollection'], ['Widget']);

		expect(docs.map((doc) => doc.name)).toEqual(['Widget']);
		expect(linked).toBe(note);
	});

	test('links to the reference page when the entry is reached only through a props type', () => {
		const { docs, note: linked } = story([], ['WidgetProps']);

		expect(docs.map((doc) => doc.name)).toEqual(['WidgetProps', 'Widget']);
		expect(linked).toBe(note);
	});

	test('documents everything and adds no note for a story that never reaches the entry', () => {
		const { docs, note: linked } = story([], ['Widget']);

		expect(docs.map((doc) => doc.name)).toEqual(['Widget']);
		expect(linked).toBeUndefined();
	});
});
