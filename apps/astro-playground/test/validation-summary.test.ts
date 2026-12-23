import type { Page } from 'playwright';
import { expect, test } from 'vitest';
import { useBrowser } from './browser.js';

const open = useBrowser();

/** Records whether the next click was taken from the browser, and then cancels it. */
async function recordClick(page: Page): Promise<() => Promise<boolean>> {
	await page.evaluate(() => {
		window.addEventListener(
			'click',
			(event) => {
				Object.assign(window, { taken: event.defaultPrevented });
				event.preventDefault();
			},
			{ once: true }
		);
	});

	return () => page.evaluate(() => (window as unknown as { taken: boolean }).taken);
}

test.each([
	[/Name:/, 'name'],
	[/Opening balance:/, 'opening balance']
])('the link %s takes the click and focuses the field %s', async (name, id) => {
	const page = await open('/validation-summary');
	const taken = await recordClick(page);

	await page.getByRole('link', { name }).click();

	expect(await taken()).toBe(true);
	expect(await page.evaluate(() => document.activeElement?.id)).toBe(id);
	await page.close();
});

test('a link to a field in a closed details opens it and focuses the field', async () => {
	const page = await open('/validation-summary');

	await page.getByRole('link', { name: /Nickname:/ }).click();

	await page.locator('details[open]').waitFor({ timeout: 2000 });
	expect(await page.evaluate(() => document.activeElement?.id)).toBe('nickname');
	await page.close();
});

test.each(['Control', 'Meta', 'Shift', 'Alt'] as const)(
	'a click with %s is left to the browser',
	async (modifier) => {
		const page = await open('/validation-summary');
		const taken = await recordClick(page);

		await page.getByRole('link', { name: /Name:/ }).click({ modifiers: [modifier] });

		expect(await taken()).toBe(false);
		await page.close();
	}
);
