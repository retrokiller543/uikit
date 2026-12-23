import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'node',
		include: ['test/**/*.test.ts'],
		// The first test run builds the site twice.
		hookTimeout: 120_000,
		// Two builds of one site at once break each other.
		fileParallelism: false
	}
});
