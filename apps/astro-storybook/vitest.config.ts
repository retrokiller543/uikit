import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		projects: [
			{
				test: { name: 'node', include: ['stories/**/*.test.ts', '.storybook/*.test.ts'] }
			},
			{
				// Every story runs in chromium with the a11y addon's `test: 'error'` from preview.ts.
				plugins: [
					storybookTest({
						configDir: fileURLToPath(new URL('.storybook', import.meta.url)),
						storybookUrl: 'http://localhost:6007'
					})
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
