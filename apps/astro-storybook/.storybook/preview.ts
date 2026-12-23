import type { AstroRenderer, ProjectAnnotations } from '@storybook-astro/framework';
import { applyTheme } from '@uikit-apps/storybook-themes';
import { parameters } from '@uikit-apps/storybook-themes/parameters';
import { globalTypes, initialGlobals } from '@uikit-apps/storybook-themes/toolbar';
import '@uikit-apps/storybook-themes/preview.css';
import type { DecoratorFunction } from 'storybook/internal/types';

import DocsPage from './DocsPage.mdx';
import { importFromPackage } from './source.ts';

/**
 * Applies the toolbar's theme before the story renders. `storybook build` also runs decorators in
 * Node, where there is no document to style.
 */
const withTheme: DecoratorFunction<AstroRenderer> = (Story, context) => {
	if (typeof document !== 'undefined') applyTheme(context.globals);

	return Story();
};

/**
 * The Docs pages: every story as high as its content (the framework's default is 400px for every
 * story), and source that imports from the package. `DocsPage.mdx` is Storybook's own page, but
 * without the first story in the list below it: the page already shows that story on top, and a
 * second copy repeats its ids and form control names.
 */
const docs = {
	page: DocsPage,
	story: { height: 'auto' },
	source: {
		transform: (code: string, { component }: { component?: { moduleId?: string } }) =>
			importFromPackage(code, component?.moduleId)
	}
};

const preview: ProjectAnnotations<AstroRenderer> = {
	globalTypes,
	initialGlobals,
	decorators: [withTheme],
	parameters: { ...parameters, docs }
};

export default preview;
