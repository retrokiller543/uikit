import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { chromium } from '@uikit-apps/storybook-themes/chromium';
import { defineConfig } from 'vitest/config';

// vitest.config.ts replaces vite.config.ts under Vitest, so the Svelte plugin is repeated here.
// Theme tests hover real components, so they run in chromium. So does every story, with axe set to
// `error` by the shared preview parameters.
export default defineConfig({
	plugins: [svelte()],
	test: {
		projects: [
			{
				extends: true,
				test: {
					name: 'node',
					include: ['stories/**/*.test.ts', 'scripts/docs/*.test.ts'],
					testTimeout: 30_000
				}
			},
			{
				extends: true,
				test: {
					name: 'theme',
					include: ['themes/**/*.test.ts'],
					browser: chromium()
				}
			},
			{
				extends: true,
				plugins: [
					storybookTest({ configDir: fileURLToPath(new URL('.storybook', import.meta.url)) })
				],
				test: {
					name: 'storybook',
					browser: chromium()
				}
			}
		]
	}
});
