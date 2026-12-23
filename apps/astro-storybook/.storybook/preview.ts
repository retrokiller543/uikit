import type { AstroRenderer, ProjectAnnotations } from '@storybook-astro/framework';
import { applyTheme } from '@uikit-apps/storybook-themes';
import { globalTypes, initialGlobals } from '@uikit-apps/storybook-themes/toolbar';
import '@uikit-apps/storybook-themes/preview.css';

import { importFromPackage } from './source.ts';

const preview: ProjectAnnotations<AstroRenderer> = {
	globalTypes,
	initialGlobals,
	decorators: [
		// `storybook build` also runs decorators in Node, where there is no document to style.
		(Story, context) => {
			if (typeof document !== 'undefined') applyTheme(context.globals);

			return Story();
		}
	],
	parameters: {
		layout: 'centered',
		backgrounds: { disable: true },
		a11y: { test: 'error' },
		controls: { expanded: true, sort: 'requiredFirst' },
		docs: {
			// The framework's default is 400px for every story.
			story: { height: 'auto' },
			source: {
				transform: (code: string, { component }: { component?: { moduleId?: string } }) =>
					importFromPackage(code, component?.moduleId)
			}
		}
	}
};

export default preview;
