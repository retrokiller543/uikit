import type { Decorator, Preview } from '@storybook/svelte-vite';

import { applyTheme } from '@uikit-apps/storybook-themes';
import { parameters } from '@uikit-apps/storybook-themes/parameters';
import { globalTypes, initialGlobals } from '@uikit-apps/storybook-themes/toolbar';
import '@uikit-apps/storybook-themes/preview.css';

/**
 * Applies the toolbar's theme while the decorator runs, so the stylesheet is in place before the
 * story renders.
 */
const withTheme: Decorator = (Story, context) => {
	applyTheme(context.globals);

	return Story();
};

const preview: Preview = {
	globalTypes,
	initialGlobals,
	decorators: [withTheme],
	parameters
};

export default preview;
