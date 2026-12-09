import { expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ComboboxOpenHost from './ComboboxOpenHost.svelte';

for (const editable of [false, true]) {
	test(`mounts open from a bound open (${editable ? 'editable' : 'select-only'})`, async () => {
		const screen = await render(ComboboxOpenHost, { editable });
		const trigger = screen.getByRole('combobox', { name: 'Currency' });

		await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
		await expect.element(screen.getByRole('listbox')).toBeVisible();
		if (!editable) {
			const id = trigger.element().getAttribute('aria-activedescendant');
			expect(document.getElementById(id ?? '')?.textContent?.trim()).toBe('Euro');
		}
	});
}

test('mounts open from a bound open (multiple)', async () => {
	const screen = await render(ComboboxOpenHost, { multiple: true });
	const trigger = screen.getByRole('combobox', { name: 'Currency' });

	await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
	await expect.element(screen.getByRole('listbox')).toBeVisible();
	await expect
		.element(screen.getByRole('option', { name: 'Euro' }))
		.toHaveAttribute('aria-selected', 'true');
});
