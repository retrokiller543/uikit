import { defineConfig } from 'vitest/config';

import { chromium } from './chromium.ts';

// The theme switcher works on the real document, so its test runs in chromium.
export default defineConfig({
	test: {
		include: ['*.browser.test.ts'],
		browser: chromium()
	}
});
