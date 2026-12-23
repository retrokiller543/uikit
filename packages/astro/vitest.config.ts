import { getViteConfig } from 'astro/config';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

/**
 * Two projects. `server` renders components in Node through Astro's container, and happy-dom only
 * parses the HTML. `browser` runs the code of component scripts in a real browser.
 */
export default defineConfig({
	test: {
		projects: [
			getViteConfig({
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.test.ts'],
					exclude: ['src/**/*.browser.test.ts']
				}
			}),
			{
				test: {
					name: 'browser',
					include: ['src/**/*.browser.test.ts'],
					browser: {
						enabled: true,
						provider: playwright(),
						headless: true,
						instances: [{ browser: 'chromium' }]
					}
				}
			}
		]
	}
});
