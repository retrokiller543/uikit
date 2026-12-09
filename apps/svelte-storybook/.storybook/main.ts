import type { StorybookConfig } from '@storybook/svelte-vite';

const config: StorybookConfig = {
	stories: ['../stories/**/*.stories.svelte'],
	// Svelte CSF is built into the Svelte frameworks since Storybook 11; the addon must not be listed.
	addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-vitest'],
	framework: '@storybook/svelte-vite'
};

export default config;
