import { palettes, schemes, themeNames } from './themes.ts';

const title = (value: string) => `${value[0].toUpperCase()}${value.slice(1)}`;
const items = (values: readonly string[]) =>
	values.map((value) => ({ value, title: title(value) }));

/** The toolbar menus every Storybook of the kit has, for `globalTypes` in its preview. */
export const globalTypes = {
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
} as const;

/** What the menus start with, for `initialGlobals` in a preview. */
export const initialGlobals = { theme: 'minimal', scheme: 'light', palette: 'deepwater' };
