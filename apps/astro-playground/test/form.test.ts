import type { Page } from 'playwright';
import { expect, test } from 'vitest';
import { useBrowser } from './browser.js';

const open = useBrowser({ javaScriptEnabled: false });

/** Changes every control of the form away from what the server rendered. */
async function fillIn(page: Page): Promise<void> {
	await page.getByRole('textbox', { name: 'Account name' }).fill('Everyday');
	await page.getByRole('textbox', { name: 'Notes' }).fill('Opened in March.');
	await page.getByRole('combobox', { name: 'Currency' }).selectOption('eur');
	await page.getByRole('checkbox', { name: 'Accept the terms' }).check();
	await page.getByRole('switch', { name: 'Email notifications' }).uncheck();
	await page.getByRole('radio', { name: 'Savings' }).check();
	await page.getByRole('checkbox', { name: 'Push' }).check();
}

test('a form can be filled in and submitted without JavaScript', async () => {
	const page = await open('/form');

	await fillIn(page);
	await page.getByRole('button', { name: 'Save account' }).click();
	await page.waitForURL(/\?/);

	expect([...new URL(page.url()).searchParams]).toEqual([
		['name', 'Everyday'],
		['notes', 'Opened in March.'],
		['currency', 'eur'],
		['terms', 'accepted'],
		['type', 'savings'],
		['channels', 'email'],
		['channels', 'push']
	]);
	await page.close();
});
