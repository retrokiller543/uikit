import { playwright } from '@vitest/browser-playwright';
import type { BrowserConfigOptions } from 'vitest/node';

/** Vitest's browser mode in headless chromium, for `test.browser` in an app's config. */
export function chromium(): BrowserConfigOptions {
	return {
		enabled: true,
		headless: true,
		provider: playwright(),
		instances: [{ browser: 'chromium' }]
	};
}
