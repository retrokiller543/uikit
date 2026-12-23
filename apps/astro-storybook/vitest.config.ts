import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { chromium } from '@uikit-apps/storybook-themes/chromium';
import { defineConfig } from 'vitest/config';

// Every story runs in chromium, with axe set to `error` by the shared preview parameters.
export default defineConfig({
	test: {
		projects: [
			{
				test: { name: 'node', include: ['stories/**/*.test.ts', '.storybook/*.test.ts'] }
			},
			{
				plugins: [
					storybookTest({
						configDir: fileURLToPath(new URL('.storybook', import.meta.url)),
						storybookUrl: 'http://localhost:6007'
					})
				],
				test: {
					name: 'storybook',
					browser: chromium()
				}
			}
		]
	}
});
