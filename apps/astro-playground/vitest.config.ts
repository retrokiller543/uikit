import { defineConfig } from 'vitest/config';

/**
 * The site is built once before the tests, and once more by the test that compares two builds. Two
 * builds of one site at once break each other.
 */
export default defineConfig({
	test: {
		environment: 'node',
		include: ['test/**/*.test.ts'],
		globalSetup: ['test/build.ts'],
		hookTimeout: 120_000,
		fileParallelism: false
	}
});
