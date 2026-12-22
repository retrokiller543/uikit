import type { StorybookConfig } from '@storybook-astro/framework';

import { withComponentFiles } from './indexer.ts';

const config: StorybookConfig = {
	stories: ['../stories/**/*.stories.ts'],
	addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-vitest'],
	framework: { name: '@storybook-astro/framework' },
	experimental_indexers: (indexers = []) => indexers.map(withComponentFiles)
};

export default config;
