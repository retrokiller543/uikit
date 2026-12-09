import type { Preview } from '@storybook/svelte-vite';
import { useEffect } from 'storybook/preview-api';

import '../themes/upwell/index.css';
import './preview.css';

const themes = ['deepwater', 'opensea', 'kelp'].flatMap((palette) =>
	['light', 'dark'].map((mode) => ({
		value: `${palette}-${mode}`,
		title: `${palette[0].toUpperCase()}${palette.slice(1)} ${mode}`
	}))
);

const preview: Preview = {
	globalTypes: {
		theme: {
			description: 'upwell palette, set as data-theme on the document',
			toolbar: { title: 'Theme', icon: 'paintbrush', items: themes, dynamicTitle: true }
		}
	},
	initialGlobals: { theme: 'deepwater-light' },
	decorators: [
		(Story, context) => {
			const theme = String(context.globals.theme ?? 'deepwater-light');

			useEffect(() => {
				document.documentElement.dataset.theme = theme;

				return () => {
					delete document.documentElement.dataset.theme;
				};
			}, [theme]);

			return Story();
		}
	],
	parameters: {
		layout: 'centered',
		backgrounds: { disable: true },
		a11y: { test: 'error' },
		controls: { expanded: true, sort: 'requiredFirst' }
	}
};

export default preview;
