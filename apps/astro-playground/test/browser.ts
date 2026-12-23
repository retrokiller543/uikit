import { extname, join } from 'node:path';
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright';
import { afterAll, beforeAll, inject } from 'vitest';

/** A made-up origin: the browser's requests are answered from the built files, with no server. */
const origin = 'http://playground.test';

/**
 * Starts chromium for the tests of a file, and returns how to open the page at a path of the built
 * site. `options` are those of the browser context each page gets, such as `javaScriptEnabled`.
 */
export function useBrowser(options?: BrowserContextOptions): (path: string) => Promise<Page> {
	const outDir = inject('site');
	let browser: Browser;

	beforeAll(async () => {
		browser = await chromium.launch();
	});

	afterAll(() => browser?.close());

	return async (path) => {
		const page = await browser.newPage(options);

		await page.route(`${origin}/**`, (route) => {
			const { pathname } = new URL(route.request().url());
			const file = extname(pathname) ? pathname : join(pathname, 'index.html');

			return route.fulfill({ path: join(outDir, file) });
		});
		await page.goto(origin + path);

		return page;
	};
}
