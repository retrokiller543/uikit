import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// Storybook's svelte-vite framework reuses this config and expects it to compile Svelte.
// Vitest's projects live in vitest.config.ts.
export default defineConfig({
	plugins: [svelte()]
});
