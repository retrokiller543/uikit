import { dirname, posix } from 'node:path';
import type { Api, Doc } from './api.ts';
import type { StoryImports } from './stories.ts';

/**
 * The public entries that own their reference page: each of their exports is documented there and
 * only there, and a story page that would document one links to that page instead.
 */
export const REFERENCE_ENTRIES: readonly string[] = ['@tosic/uikit-svelte/collection'];

/** The page that documents an entry, such as `reference/collection.md`. */
export function referencePage(specifier: string, root: string): string {
	return `reference/${specifier === root ? 'index' : specifier.split('/').pop()}.md`;
}

/** The items a story page documents itself, and those that belong to a reference page. */
export type OwnedSplit<T> = { kept: T[]; owned: T[] };

/** Splits items by whether their public home is an entry that owns its reference page. */
export function splitOwned<T>(
	items: T[],
	homeOf: (item: T) => string | undefined,
	owners: readonly string[] = REFERENCE_ENTRIES
): OwnedSplit<T> {
	const isOwned = (item: T) => owners.includes(homeOf(item) ?? '');

	return { kept: items.filter((item) => !isOwned(item)), owned: items.filter(isOwned) };
}

/** The one line a story page shows in place of documenting the exports of the entries in `owners`. */
export function referenceNote(page: string, owners: string[], root: string): string {
	const links = owners.map((specifier) => {
		const target = posix.relative(dirname(page), referencePage(specifier, root));

		return `[\`${specifier}\`](${target})`;
	});

	return `The exports of ${links.join(', ')} are documented on their own reference page.`;
}

/** What one story page needs: the docs to render and the note linking to the reference pages. */
export type StoryDocs = { docs: Doc[]; note?: string };

/** Where a story page is and what it may link to, for `documentStory`. */
export type StoryContext = {
	api: Api;
	imports: StoryImports;
	page: string;
	root: string;
	owners?: readonly string[];
};

/**
 * Documents what a story imports, leaving the exports of the owning entries to their reference
 * pages. The note names each owning entry the story reaches, directly or through a type.
 */
export function documentStory({
	api,
	imports,
	page,
	root,
	owners = REFERENCE_ENTRIES
}: StoryContext): StoryDocs {
	const homeOf = (name: string) => api.home.get(name)?.specifier;
	const roots = {
		values: imports.values.map((item) => item.name),
		types: [...imports.types, ...imports.values].map((item) => item.name)
	};
	const reached = splitOwned(api.document(roots), (doc) => homeOf(doc.name), owners).owned;
	const reachedHomes = new Set(reached.map((doc) => homeOf(doc.name)));
	const used = owners.filter((specifier) => reachedHomes.has(specifier));
	const docs = api.document(
		{
			values: splitOwned(roots.values, homeOf, owners).kept,
			types: splitOwned(roots.types, homeOf, owners).kept
		},
		owners
	);

	return { docs, note: used.length > 0 ? referenceNote(page, used, root) : undefined };
}
