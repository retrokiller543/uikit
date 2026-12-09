import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

// Storybook's svelte-vite framework reuses this config and expects it to compile Svelte.
export default defineConfig({
	plugins: [svelte()],
	test: {
		include: ['stories/**/*.test.ts', 'scripts/docs/*.test.ts'],
		testTimeout: 30_000
	}
});
