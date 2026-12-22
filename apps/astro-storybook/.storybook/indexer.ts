import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { readCsf } from 'storybook/internal/csf-tools';
import type { Indexer } from 'storybook/internal/types';

const PACKAGE = '@tosic/uikit-astro/';

/**
 * Storybook's indexer, naming the `.astro` file of each story's component instead of the package
 * entry the stories import it from. `@storybook-astro/framework` 2.1.0 leaves a story out of
 * `storybook build`, without an error, when its component's path in the index is not `.astro`.
 */
export function withComponentFiles(indexer: Indexer): Indexer {
	return {
		...indexer,
		createIndex: async (fileName, options) => {
			const [inputs, component] = await Promise.all([
				indexer.createIndex(fileName, options),
				componentFile(fileName)
			]);

			return component
				? inputs.map((input) => ({ ...input, rawComponentPath: component }))
				: inputs;
		}
	};
}

/** The file behind `component` when it comes from the kit: `<Name>.astro` next to the entry. */
async function componentFile(fileName: string): Promise<string | undefined> {
	const csf = await readCsf(fileName, { makeTitle: (title) => title ?? fileName });
	const component = csf.parse().componentImport;

	if (!component?.source.startsWith(PACKAGE)) return undefined;

	const entry = createRequire(fileName).resolve(component.source);

	return join(dirname(entry), `${component.imported}.astro`);
}
