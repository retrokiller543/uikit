import type { StorybookConfig } from '@storybook-astro/framework';

import { withComponentFiles } from './indexer.ts';

/**
 * `security` lets the Svelte Storybook show these stories when both are opened from another computer.
 * Storybook 11 otherwise lets only loopback names frame and message a dev server. The cost is that
 * any website open in a browser that can reach this dev server can do both while it runs. It matters
 * to the dev server only, because built Storybooks are not restricted anyway.
 */
const config: StorybookConfig = {
	stories: ['../stories/**/*.stories.ts'],
	addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-vitest'],
	framework: { name: '@storybook-astro/framework' },
	experimental_indexers: (indexers = []) => indexers.map(withComponentFiles),
	security: { insecureRemoteIframeEmbed: true, insecureIframeMessaging: true }
};

export default config;
