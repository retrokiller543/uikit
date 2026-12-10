import minimal from '../themes/minimal/index.css?inline';
import upwell from '../themes/upwell/index.css?inline';

export const themeNames = ['minimal', 'upwell', 'none'] as const;
export const schemes = ['light', 'dark'] as const;
export const palettes = ['deepwater', 'opensea', 'kelp'] as const;

export type ThemeName = (typeof themeNames)[number];
export type Scheme = (typeof schemes)[number];
export type Palette = (typeof palettes)[number];

const css: Record<Exclude<ThemeName, 'none'>, string> = { minimal, upwell };

export interface ThemeChoice {
	theme?: string;
	scheme?: string;
	palette?: string;
}

function pick<T extends string>(values: readonly T[], value: string | undefined): T {
	return values.find((candidate) => candidate === value) ?? values[0];
}

/**
 * Keeps exactly one `<style data-storybook-theme>` in `<head>` holding the active theme's CSS
 * (none for `none`), and sets the color scheme and upwell's palette on the root element.
 */
export function applyTheme(choice: ThemeChoice, doc: Document = document): void {
	const theme = pick(themeNames, choice.theme);
	const scheme = pick(schemes, choice.scheme);
	const palette = pick(palettes, choice.palette);
	const root = doc.documentElement;
	const [first, ...extra] = doc.head.querySelectorAll<HTMLStyleElement>(
		'style[data-storybook-theme]'
	);

	for (const style of extra) style.remove();

	if (theme === 'none') {
		first?.remove();
		delete root.dataset.theme;
	} else {
		const style = first ?? doc.head.appendChild(doc.createElement('style'));
		style.dataset.storybookTheme = theme;

		if (style.textContent !== css[theme]) style.textContent = css[theme];

		if (theme === 'upwell') root.dataset.theme = `${palette}-${scheme}`;
		else delete root.dataset.theme;
	}

	root.style.colorScheme = scheme;
}
