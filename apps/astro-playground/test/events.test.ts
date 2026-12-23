import type { Page } from 'playwright';
import { expect, test } from 'vitest';
import { useBrowser } from './browser.js';

const open = useBrowser();

/** Clicks the submit button, and keeps the page where it is once the example has seen the submit. */
async function submit(page: Page): Promise<void> {
	await page.evaluate(() => {
		window.addEventListener('submit', (event) => event.preventDefault(), { once: true });
	});
	await page.getByRole('button', { name: 'Search' }).click();
}

/** The loading attributes of the submit button. */
function loadingState(page: Page): Promise<(string | null)[]> {
	return page
		.getByRole('button', { name: 'Search' })
		.evaluate((button) =>
			['data-loading', 'aria-busy', 'aria-disabled'].map((name) => button.getAttribute(name))
		);
}

test('a click on the remove button takes the tag away', async () => {
	const page = await open('/readme/events');

	await page.getByRole('button', { name: 'Remove Groceries' }).click();

	expect(await page.locator('[data-ui-tag]').count()).toBe(0);
	await page.close();
});

test('a submit sets the button to loading', async () => {
	const page = await open('/readme/events');

	await submit(page);

	expect(await loadingState(page)).toEqual(['', 'true', 'true']);
	await page.close();
});

test('a submit that was already prevented leaves the button alone', async () => {
	const page = await open('/readme/events');

	await page.evaluate(() => {
		window.addEventListener('submit', (event) => event.preventDefault(), { capture: true });
	});
	await page.getByRole('button', { name: 'Search' }).click();

	expect(await loadingState(page)).toEqual([null, null, null]);
	await page.close();
});

test('a page restored from the back/forward cache is not loading', async () => {
	const page = await open('/readme/events');

	await submit(page);
	await page.evaluate(() => {
		window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
	});

	expect(await loadingState(page)).toEqual([null, null, null]);
	await page.close();
});

test('a restored page keeps a button loading that the example did not set', async () => {
	const page = await open('/readme/events');

	await page.evaluate(() => {
		document.body.insertAdjacentHTML(
			'beforeend',
			'<button data-ui-button data-loading aria-busy="true">Save</button>'
		);
		window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
	});

	expect(await page.locator('[data-ui-button][data-loading]').count()).toBe(1);
	await page.close();
});
