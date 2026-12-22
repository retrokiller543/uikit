import { defineConfig } from 'vitest/config';

export default defineConfig({
	// The first test run builds the site twice.
	test: { environment: 'node', include: ['test/**/*.test.ts'], hookTimeout: 120_000 }
});
