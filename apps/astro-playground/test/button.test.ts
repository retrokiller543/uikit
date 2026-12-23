import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { buildInto } from './site.js';

/** A made-up origin: the browser's requests are answered from the built files, with no server. */
const origin = 'http://playground.test';
let outDir: string;
let browser: Browser;

/** What activating the buttons of the page led to. */
type Activations = { clicks: number; submissions: number };

/** Opens the page at `path` of the built site. */
async function open(path: string): Promise<Page> {
	const page = await browser.newPage();

	await page.route(`${origin}/**`, (route) => {
		const { pathname } = new URL(route.request().url());
		const file = extname(pathname) ? pathname : join(pathname, 'index.html');

		return route.fulfill({ path: join(outDir, file) });
	});
	await page.goto(origin + path);

	return page;
}

/** Listens like an app does, on each button and its form, and cancels the submission. */
async function record(page: Page): Promise<() => Promise<Activations>> {
	await page.evaluate(() => {
		const seen = { clicks: 0, submissions: 0 };

		Object.assign(window, { seen });

		for (const button of document.querySelectorAll('button')) {
			button.addEventListener('click', () => seen.clicks++);
			button.form!.addEventListener('submit', (event) => {
				event.preventDefault();
				seen.submissions++;
			});
		}
	});

	return () => page.evaluate(() => (window as unknown as { seen: Activations }).seen);
}

/** Clicks the loading button, and presses Enter in the field of its form. */
async function activateLoading(page: Page): Promise<void> {
	await page.getByRole('button', { name: 'Saving' }).click({ force: true });
	await page.getByRole('textbox', { name: 'Note' }).press('Enter');
}

/** Follows the link to the other page, and checks that `<ClientRouter />` changed pages. */
async function changePage(page: Page): Promise<void> {
	await page.evaluate(() => Object.assign(window, { sameDocument: true }));
	await page.getByRole('link', { name: 'Other page' }).click();
	await page.getByRole('heading', { name: 'Button loading, next page' }).waitFor();

	expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true);
}

beforeAll(async () => {
	outDir = await mkdtemp(join(tmpdir(), 'astro-playground-button-'));
	await buildInto(outDir);
	browser = await chromium.launch();
});

afterAll(async () => {
	await browser?.close();
	await rm(outDir, { recursive: true, force: true });
});

test.each(['on the first page', 'after a page change'])(
	'a loading button ignores clicks and submits nothing %s',
	async (when) => {
		const page = await open('/button-loading');

		if (when === 'after a page change') await changePage(page);

		const activations = await record(page);

		await activateLoading(page);

		expect(await activations()).toEqual({ clicks: 0, submissions: 0 });
		await page.close();
	}
);

test('a button acts again once data-loading is gone, and stops when it is set', async () => {
	const page = await open('/button-loading');
	const activations = await record(page);
	const send = page.getByRole('button', { name: 'Send' });

	await send.click();
	expect(await activations()).toEqual({ clicks: 1, submissions: 1 });

	await send.evaluate((button) => button.setAttribute('data-loading', ''));
	await send.click();
	expect(await activations()).toEqual({ clicks: 1, submissions: 1 });

	await send.evaluate((button) => button.removeAttribute('data-loading'));
	await send.click();
	expect(await activations()).toEqual({ clicks: 2, submissions: 2 });
	await page.close();
});

test('a button added later ignores clicks while loading too', async () => {
	const page = await open('/button-loading');

	await page.evaluate(() => {
		const button = document.querySelector('button[data-loading]')!;

		button.replaceWith(button.cloneNode(true));
	});

	const activations = await record(page);

	await activateLoading(page);

	expect(await activations()).toEqual({ clicks: 0, submissions: 0 });
	await page.close();
});
