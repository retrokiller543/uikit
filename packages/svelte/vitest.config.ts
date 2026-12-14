import { svelte } from '@sveltejs/vite-plugin-svelte';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		projects: [
			{
				plugins: [svelte()],
				// The optional peer is not found up front, and finding it during a run reloads the tests.
				optimizeDeps: { include: ['@tanstack/svelte-virtual'] },
				test: {
					name: 'browser',
					include: ['src/**/*.test.ts'],
					exclude: ['src/**/*.ssr.test.ts'],
					browser: {
						enabled: true,
						provider: playwright(),
						headless: true,
						instances: [{ browser: 'chromium' }]
					}
				}
			},
			{
				// Server rendering: Vite's SSR transform compiles components for the server and runs them in Node.
				plugins: [svelte()],
				test: { name: 'server', environment: 'node', include: ['src/**/*.ssr.test.ts'] }
			}
		]
	}
});
