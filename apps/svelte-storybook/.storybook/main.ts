import type { StorybookConfig } from '@storybook/svelte-vite';

const astroStorybook = { title: 'Astro', url: 'http://localhost:6007' };

/** Whether a Storybook answers at `url`. */
const isRunning = (url: string): Promise<boolean> =>
	fetch(`${url}/index.json`).then(
		(response) => response.ok,
		() => false
	);

const config: StorybookConfig = {
	stories: ['../stories/**/*.stories.svelte'],
	// Svelte CSF is built into the Svelte frameworks since Storybook 11; the addon must not be listed.
	addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-vitest'],
	framework: '@storybook/svelte-vite',
	// Storybook checks refs only when it starts, and shows one that did not answer then as an error
	// until it is restarted. So the Astro Storybook is listed only if it is already running.
	refs: async (_, { configType }): Promise<Record<string, typeof astroStorybook>> =>
		configType === 'DEVELOPMENT' && (await isRunning(astroStorybook.url))
			? { astro: astroStorybook }
			: {}
};

export default config;
