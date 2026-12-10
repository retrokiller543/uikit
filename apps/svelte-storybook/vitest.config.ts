import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// vitest.config.ts replaces vite.config.ts under Vitest, so the Svelte plugin is repeated here.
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
				// Theme tests and the theme switcher touch the real document, so they run in chromium.
				test: {
					name: 'theme',
					include: ['themes/**/*.test.ts', '.storybook/*.browser.test.ts'],
					browser: {
						enabled: true,
						headless: true,
						provider: playwright(),
						instances: [{ browser: 'chromium' }]
					}
				}
			},
			{
				extends: true,
				// Every story runs in chromium with the a11y addon's `test: 'error'` from preview.ts.
				plugins: [
					storybookTest({ configDir: fileURLToPath(new URL('.storybook', import.meta.url)) })
				],
				test: {
					name: 'storybook',
					browser: {
						enabled: true,
						headless: true,
						provider: playwright(),
						instances: [{ browser: 'chromium' }]
					}
				}
			}
		]
	}
});
