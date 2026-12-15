import { svelte } from '@sveltejs/vite-plugin-svelte';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import type { BrowserCommand } from 'vitest/node';

/** Renders a component of this package on the server, so a browser test can hydrate the markup. */
const renderOnServer: BrowserCommand<[file: string, props: Record<string, unknown>]> = async (
	{ project },
	file,
	props
) => {
	const { render } = await project.vite.ssrLoadModule('svelte/server');
	const { default: component } = await project.vite.ssrLoadModule(file);

	return render(component, { props }).body;
};

/** The optional peer is not found up front, and finding it during a run reloads the tests. */
const optimizeDeps = { include: ['@tanstack/svelte-virtual'] };

export default defineConfig({
	test: {
		projects: [
			{
				plugins: [svelte()],
				optimizeDeps,
				test: {
					name: 'browser',
					include: ['src/**/*.test.ts'],
					exclude: ['src/**/*.ssr.test.ts'],
					browser: {
						enabled: true,
						provider: playwright(),
						headless: true,
						commands: { renderOnServer },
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
