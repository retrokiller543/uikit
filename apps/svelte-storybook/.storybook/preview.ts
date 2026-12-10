import type { Preview } from '@storybook/svelte-vite';

import { applyTheme, palettes, schemes, themeNames } from './themes.ts';
import './preview.css';

const title = (value: string) => `${value[0].toUpperCase()}${value.slice(1)}`;
const items = (values: readonly string[]) =>
	values.map((value) => ({ value, title: title(value) }));

const preview: Preview = {
	globalTypes: {
		theme: {
			description: 'Theme stylesheet: minimal, upwell, or none for structural CSS only',
			toolbar: { title: 'Theme', icon: 'paintbrush', items: items(themeNames), dynamicTitle: true }
		},
		scheme: {
			description: 'Color scheme, set as color-scheme on the document',
			toolbar: { title: 'Scheme', icon: 'mirror', items: items(schemes), dynamicTitle: true }
		},
		palette: {
			description: 'upwell palette; only upwell reads it',
			toolbar: { title: 'Palette', icon: 'cog', items: items(palettes), dynamicTitle: true }
		}
	},
	initialGlobals: { theme: 'minimal', scheme: 'light', palette: 'deepwater' },
	decorators: [
		(Story, context) => {
			// Applied while the decorator runs, so the stylesheet is in place before the story renders.
			applyTheme(context.globals);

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
