import { defineConfig } from 'vitest/config';

/**
 * The first test run builds the site twice. Two builds of one site at once break each other.
 */
export default defineConfig({
	test: {
		environment: 'node',
		include: ['test/**/*.test.ts'],
		hookTimeout: 120_000,
		fileParallelism: false
	}
});
